import { corsHeaders, jsonResponse, requireAdmin } from "../_shared/couponUtils.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405);

  try {
    const { profile: adminProfile, serviceClient } = await requireAdmin(req);
    const body = await req.json();

    const orderId = String(body.order_id || "").trim();
    const reason = String(body.reason || "Admin initiated refund").trim();
    if (!orderId) return jsonResponse({ error: "order_id is required." }, 400);

    const { data: order, error: orderErr } = await serviceClient
      .from("lms_course_orders")
      .select("*")
      .eq("id", orderId)
      .single();
    if (orderErr || !order) return jsonResponse({ error: "Order not found." }, 404);

    if (!["paid", "success", "completed", "partially_refunded"].includes(String(order.status || "").toLowerCase())) {
      return jsonResponse({ error: "Only paid or partially refunded orders are eligible for refund." }, 400, req);
    }

    const { data: existingPending } = await serviceClient
      .from("lms_refunds")
      .select("id, status")
      .eq("order_id", orderId)
      .eq("status", "pending")
      .maybeSingle();
    if (existingPending) {
      return jsonResponse({ error: "A refund is already pending for this order." }, 409, req);
    }

    const alreadyRefunded = Number(order.refunded_amount || 0);
    const remainingRefundable = Math.max(0, Math.round((Number(order.amount) - alreadyRefunded) * 100) / 100);
    const refundAmount = Number(body.amount ?? remainingRefundable);
    if (!Number.isFinite(refundAmount) || refundAmount <= 0 || refundAmount > remainingRefundable) {
      return jsonResponse({ error: `Invalid refund amount. Remaining refundable balance is ₹${remainingRefundable}.` }, 400, req);
    }

    const appId = Deno.env.get("CASHFREE_APP_ID") || "";
    const secretKey = Deno.env.get("CASHFREE_SECRET_KEY") || "";
    const env = Deno.env.get("CASHFREE_ENV") === "production" ? "production" : "sandbox";
    if (!appId || !secretKey || !order.provider_order_id) {
      return jsonResponse({ error: "Cashfree refund credentials or provider_order_id not configured." }, 400);
    }

    const providerRefundId = `REF_${Date.now()}_${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
    const cfBase = env === "production" ? "https://api.cashfree.com/pg" : "https://sandbox.cashfree.com/pg";

    const cfRes = await fetch(`${cfBase}/orders/${encodeURIComponent(order.provider_order_id)}/refunds`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-version": "2023-08-01",
        "x-client-id": appId,
        "x-client-secret": secretKey,
      },
      body: JSON.stringify({
        refund_id: providerRefundId,
        refund_amount: refundAmount,
        refund_note: reason,
      }),
    });
    const cfData = await cfRes.json();

    const refundStatus = cfRes.ok
      ? String(cfData?.refund_status || "PENDING").toUpperCase() === "SUCCESS"
        ? "success"
        : "pending"
      : "failed";

    const { data: refundRow } = await serviceClient
      .from("lms_refunds")
      .insert({
        order_id: order.id,
        provider_refund_id: providerRefundId,
        amount: refundAmount,
        currency: order.currency || "INR",
        reason,
        status: refundStatus,
        provider_response: cfData,
        requested_by: adminProfile.id,
      })
      .select()
      .single();

    if (!cfRes.ok) {
      return jsonResponse({ error: cfData?.message || "Cashfree refund request failed.", refund: refundRow }, 502);
    }

    if (refundStatus === "success") {
      const nextRefundedTotal = Math.round((alreadyRefunded + refundAmount) * 100) / 100;
      const isFullRefund = nextRefundedTotal >= Number(order.amount) - 0.01;
      await serviceClient
        .from("lms_course_orders")
        .update({
          refunded_amount: nextRefundedTotal,
          status: isFullRefund ? "refunded" : "partially_refunded",
          updated_at: new Date().toISOString(),
        })
        .eq("id", order.id);
      if (isFullRefund) {
        await serviceClient.rpc("coupon_reverse_redemption", {
          p_order_id: order.id,
          p_reason: reason,
          p_actor_user_id: adminProfile.id,
        });
      }
    }

    await serviceClient.from("lms_admin_audit_logs").insert({
      actor_user_id: adminProfile.id,
      action: "admin_refund_requested",
      target_table: "lms_course_orders",
      target_id: order.id,
      metadata: { refund_id: providerRefundId, amount: refundAmount, status: refundStatus },
    });

    return jsonResponse({ refund: refundRow }, 201);
  } catch (err) {
    const status = (err as { status?: number })?.status || 500;
    return jsonResponse({ error: (err as Error)?.message || "Internal server error" }, status);
  }
});
