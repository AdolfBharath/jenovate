import {
  getCorsHeaders,
  getServiceClient,
  jsonResponse,
  verifyCashfreeSignature,
} from "../_shared/couponUtils.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405, req);

  const serviceClient = getServiceClient();
  const webhookSecret = Deno.env.get("CASHFREE_WEBHOOK_SECRET") || "";
  if (!webhookSecret) return jsonResponse({ error: "Webhook secret not configured." }, 500, req);

  const rawBody = await req.text();
  const signature = req.headers.get("x-webhook-signature") || "";
  const timestamp = req.headers.get("x-webhook-timestamp") || "";

  // 1. Verify HMAC-SHA256 Cashfree signature
  const isValid = await verifyCashfreeSignature(rawBody, timestamp, signature, webhookSecret);
  if (!isValid) return jsonResponse({ error: "Invalid webhook signature." }, 401, req);

  const event = JSON.parse(rawBody);
  const eventType = String(event?.type || "");
  const providerOrderId = String(event?.data?.order?.order_id || "");
  const payment = event?.data?.payment || {};
  const paymentId = String(payment?.cf_payment_id || "");
  const paymentStatus = String(payment?.payment_status || "").toUpperCase();
  const paidAmount = Number(payment?.payment_amount ?? event?.data?.order?.order_amount ?? 0);
  const eventId = String(event?.event_id || `${eventType}_${providerOrderId}_${paymentId || timestamp}`);

  // 2. Idempotency guard (prevent double-processing duplicate webhook retries)
  const { error: dedupeErr } = await serviceClient.from("webhook_events").insert({
    provider: "cashfree",
    event_id: eventId,
    event_type: eventType,
    provider_order_id: providerOrderId,
    payload: event,
  });
  if (dedupeErr) {
    return jsonResponse({ received: true, duplicate: true }, 200, req);
  }

  try {
    // 3. Look up order
    const { data: order, error: orderFetchErr } = await serviceClient
      .from("lms_course_orders")
      .select("*")
      .eq("provider_order_id", providerOrderId)
      .maybeSingle();

    if (orderFetchErr) throw orderFetchErr;
    if (!order) return jsonResponse({ received: true, ignored: "order_not_found" }, 200, req);

    // 4. Verify exact amount & status before finalizing coupon redemption & enrollment
    if (paymentStatus === "SUCCESS" || eventType === "PAYMENT_SUCCESS_WEBHOOK") {
      if (Math.abs(paidAmount - Number(order.amount)) > 0.01) {
        const { error: mmErr } = await serviceClient
          .from("lms_course_orders")
          .update({ status: "amount_mismatch", updated_at: new Date().toISOString() })
          .eq("id", order.id);
        if (mmErr) throw mmErr;
        return jsonResponse({ error: "Payment amount mismatch." }, 400, req);
      }

      const { error: payErr } = await serviceClient.from("lms_course_payments").insert({
        order_id: order.id,
        user_id: order.user_id,
        course_id: order.course_id,
        amount: paidAmount,
        currency: order.currency || "INR",
        status: "success",
        provider: "cashfree",
        provider_payment_id: paymentId,
        verified_at: new Date().toISOString(),
      });
      if (payErr) throw payErr;

      const { error: ordErr } = await serviceClient
        .from("lms_course_orders")
        .update({ status: "paid", updated_at: new Date().toISOString() })
        .eq("id", order.id);
      if (ordErr) throw ordErr;

      // Finalize coupon redemption atomically
      const { error: couponErr } = await serviceClient.rpc("coupon_finalize_redemption", {
        p_order_id: order.id,
        p_provider_payment_id: paymentId,
      });
      if (couponErr) throw couponErr;

      // Enroll student automatically using concurrency-safe RPC (preserves removed history)
      if (order.course_id) {
        const { error: enrollErr } = await serviceClient.rpc("lms_safe_enroll_student", {
          p_user_id: order.user_id,
          p_course_id: order.course_id,
          p_batch_id: null,
        });
        if (enrollErr) throw enrollErr;
      }
    } else if (
      paymentStatus === "FAILED" ||
      paymentStatus === "USER_DROPPED" ||
      eventType === "PAYMENT_FAILED_WEBHOOK" ||
      eventType === "PAYMENT_USER_DROPPED_WEBHOOK"
    ) {
      const { error: failOrdErr } = await serviceClient
        .from("lms_course_orders")
        .update({ status: "failed", updated_at: new Date().toISOString() })
        .eq("id", order.id);
      if (failOrdErr) throw failOrdErr;
      const { error: revErr } = await serviceClient.rpc("coupon_reverse_redemption", {
        p_order_id: order.id,
        p_reason: paymentStatus || eventType,
      });
      if (revErr) throw revErr;
    } else if (eventType === "REFUND_STATUS_WEBHOOK" && String(event?.data?.refund?.refund_status).toUpperCase() === "SUCCESS") {
      await serviceClient
        .from("lms_course_orders")
        .update({ status: "refunded", updated_at: new Date().toISOString() })
        .eq("id", order.id);
      await serviceClient.rpc("coupon_reverse_redemption", {
        p_order_id: order.id,
        p_reason: "refund_processed",
      });
    }

    return jsonResponse({ received: true }, 200, req);
  } catch (err) {
    // Release webhook_events claim on transient DB failure so Cashfree can retry cleanly
    await serviceClient
      .from("webhook_events")
      .delete()
      .eq("provider", "cashfree")
      .eq("event_id", eventId);
    return jsonResponse({ error: (err as Error)?.message || "Webhook processing failed." }, 500, req);
  }
});
