import {
  getCorsHeaders,
  jsonResponse,
  normalizeCode,
  requireAuthenticatedUser,
  resolveProductPriceServerSide,
} from "../_shared/couponUtils.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405, req);

  try {
    const { profile, serviceClient } = await requireAuthenticatedUser(req);
    const body = await req.json();

    const productType = body.product_type === "launchpad" ? "launchpad" : "course";
    const productId = String(body.product_id || "").trim();
    const couponCode = body.coupon_code ? normalizeCode(body.coupon_code) : "";
    if (!productId) return jsonResponse({ error: "product_id is required." }, 400);

    // 1. Always compute authoritative original price server-side (never trust frontend amounts!)
    const product = await resolveProductPriceServerSide(serviceClient, productType, productId);
    const originalAmount = product.amount;
    const providerOrderId = `JNV_${Date.now()}_${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

    // 2. Create pending order row first (reuses existing lms_course_orders table)
    const { data: order, error: orderErr } = await serviceClient
      .from("lms_course_orders")
      .insert({
        user_id: profile.id,
        course_id: product.courseId,
        product_type: productType,
        product_ref: product.id,
        original_amount: originalAmount,
        discount_amount: 0,
        amount: originalAmount,
        currency: "INR",
        status: "pending",
        provider: "cashfree",
        provider_order_id: providerOrderId,
      })
      .select()
      .single();

    if (orderErr || !order) return jsonResponse({ error: orderErr?.message || "Failed to create order." }, 500);

    let finalAmount = originalAmount;
    let discountAmount = 0;
    let couponInfo: Record<string, unknown> | null = null;

    // 3. Atomically revalidate & reserve coupon if provided
    if (couponCode) {
      const { data: reserved, error: reserveErr } = await serviceClient.rpc("coupon_reserve_for_order", {
        p_coupon_code: couponCode,
        p_user_id: profile.id,
        p_order_id: order.id,
        p_product_type: productType,
        p_product_id: product.id,
        p_original_amount: originalAmount,
      });

      if (reserveErr) {
        await serviceClient.from("lms_course_orders").update({ status: "failed" }).eq("id", order.id);
        return jsonResponse({ error: reserveErr.message }, 400);
      }

      couponInfo = reserved;
      discountAmount = Number(reserved.discount_amount || 0);
      finalAmount = Number(reserved.final_amount ?? originalAmount);

      await serviceClient
        .from("lms_course_orders")
        .update({
          coupon_id: reserved.coupon_id,
          coupon_code: reserved.code,
          discount_amount: discountAmount,
          amount: finalAmount,
          updated_at: new Date().toISOString(),
        })
        .eq("id", order.id);
    }

    // 4. Create Cashfree order if credentials are configured (never leaks secrets)
    const appId = Deno.env.get("CASHFREE_APP_ID") || "";
    const secretKey = Deno.env.get("CASHFREE_SECRET_KEY") || "";
    const env = Deno.env.get("CASHFREE_ENV") === "production" ? "production" : "sandbox";
    let paymentSessionId = "";

    if (appId && secretKey && finalAmount > 0) {
      const cfBase = env === "production" ? "https://api.cashfree.com/pg" : "https://sandbox.cashfree.com/pg";
      const cfRes = await fetch(`${cfBase}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-version": "2023-08-01",
          "x-client-id": appId,
          "x-client-secret": secretKey,
        },
        body: JSON.stringify({
          order_id: providerOrderId,
          order_amount: finalAmount,
          order_currency: "INR",
          customer_details: {
            customer_id: profile.id,
            customer_email: profile.email,
            customer_phone: String(profile.phone || "9999999999").replace(/\D/g, "").slice(-10) || "9999999999",
            customer_name: profile.name || "Jenovate Learner",
          },
          order_meta: {
            return_url: `${Deno.env.get("PUBLIC_SITE_URL") || "https://jenovate.in"}/lms/student/courses?order_id=${providerOrderId}`,
          },
        }),
      });
      const cfJson = await cfRes.json();
      if (!cfRes.ok) {
        await serviceClient.rpc("coupon_reverse_redemption", { p_order_id: order.id, p_reason: "cashfree_order_failed" });
        await serviceClient.from("lms_course_orders").update({ status: "failed" }).eq("id", order.id);
        return jsonResponse({ error: cfJson?.message || "Payment gateway order creation failed." }, 502);
      }
      paymentSessionId = cfJson.payment_session_id || "";
      await serviceClient
        .from("lms_course_orders")
        .update({ payment_session_id: paymentSessionId })
        .eq("id", order.id);
    }

    return jsonResponse({
      order: {
        ...order,
        original_amount: originalAmount,
        discount_amount: discountAmount,
        amount: finalAmount,
        provider_payment_session_id: paymentSessionId,
        provider_mode: env,
      },
      coupon: couponInfo,
    }, 201);
  } catch (err) {
    const status = (err as { status?: number })?.status || 500;
    return jsonResponse({ error: (err as Error)?.message || "Order creation failed." }, status);
  }
});
