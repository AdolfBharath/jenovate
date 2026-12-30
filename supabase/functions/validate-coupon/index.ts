import {
  getCorsHeaders,
  getServiceClient,
  jsonResponse,
  normalizeCode,
  resolveProductPriceServerSide,
} from "../_shared/couponUtils.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405, req);

  try {
    const serviceClient = getServiceClient();
    const body = await req.json();

    const code = normalizeCode(body.code);
    const productType = body.product_type === "launchpad" ? "launchpad" : "course";
    const productId = String(body.product_id || "").trim();
    if (!code) return jsonResponse({ valid: false, error: "Please enter a coupon code." }, 400);
    if (!productId) return jsonResponse({ valid: false, error: "Missing product identifier." }, 400);

    // Optional authenticated user context for per-user & first-time checks
    let userId: string | null = null;
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (token) {
      const { data } = await serviceClient.auth.getUser(token);
      if (data?.user?.id) {
        const { data: profile } = await serviceClient
          .from("users")
          .select("id")
          .or(`id.eq.${data.user.id},auth_user_id.eq.${data.user.id}`)
          .maybeSingle();
        userId = profile?.id || null;
      }
    }

    // Server-side authoritative pricing lookup
    const product = await resolveProductPriceServerSide(serviceClient, productType, productId);
    const originalAmount = product.amount;

    const { data: coupon } = await serviceClient
      .from("coupons")
      .select("*")
      .eq("code", code)
      .maybeSingle();

    if (!coupon) return jsonResponse({ valid: false, error: "Invalid coupon code." }, 404);
    if (!coupon.is_active) return jsonResponse({ valid: false, error: "This coupon is currently disabled." }, 400);

    const now = Date.now();
    if (new Date(coupon.starts_at).getTime() > now) {
      return jsonResponse({ valid: false, error: "This coupon is not active yet." }, 400);
    }
    if (coupon.expires_at && new Date(coupon.expires_at).getTime() < now) {
      return jsonResponse({ valid: false, error: "This coupon has expired." }, 400);
    }
    if (originalAmount < Number(coupon.min_purchase_amount || 0)) {
      return jsonResponse({
        valid: false,
        error: `Minimum purchase of ₹${Number(coupon.min_purchase_amount).toLocaleString("en-IN")} required.`,
      }, 400);
    }

    if (coupon.applies_to === "courses" && productType !== "course") {
      return jsonResponse({ valid: false, error: "This coupon is valid only for courses." }, 400);
    }
    if (coupon.applies_to === "launchpad" && productType !== "launchpad") {
      return jsonResponse({ valid: false, error: "This coupon is valid only for Launchpad plans." }, 400);
    }
    if (coupon.applies_to === "specific") {
      const { data: prodMatch } = await serviceClient
        .from("coupon_products")
        .select("id")
        .eq("coupon_id", coupon.id)
        .eq("product_type", productType)
        .eq("product_id", product.id)
        .maybeSingle();
      if (!prodMatch) {
        return jsonResponse({ valid: false, error: "This coupon is not eligible for the selected product." }, 400);
      }
    }

    // Release expired holds before evaluating limits
    await serviceClient.rpc("coupon_release_expired_reservations");

    if (
      coupon.global_usage_limit !== null &&
      Number(coupon.used_count || 0) + Number(coupon.reserved_count || 0) >= Number(coupon.global_usage_limit)
    ) {
      return jsonResponse({ valid: false, error: "This coupon has reached its maximum usage limit." }, 400);
    }

    if (userId) {
      if (coupon.first_time_only) {
        const { count } = await serviceClient
          .from("lms_course_orders")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId)
          .in("status", ["paid", "success", "completed"]);
        if ((count || 0) > 0) {
          return jsonResponse({ valid: false, error: "This coupon is valid only for first-time purchases." }, 400);
        }
      }

      const [{ count: redeemedCount }, { count: reservedCount }] = await Promise.all([
        serviceClient
          .from("coupon_redemptions")
          .select("id", { count: "exact", head: true })
          .eq("coupon_id", coupon.id)
          .eq("user_id", userId)
          .eq("status", "redeemed"),
        serviceClient
          .from("coupon_reservations")
          .select("id", { count: "exact", head: true })
          .eq("coupon_id", coupon.id)
          .eq("user_id", userId)
          .eq("status", "reserved")
          .gte("expires_at", new Date().toISOString()),
      ]);
      if ((redeemedCount || 0) + (reservedCount || 0) >= Number(coupon.per_user_usage_limit || 1)) {
        return jsonResponse({ valid: false, error: "You have already reached the usage limit for this coupon." }, 400, req);
      }
    }

    const pct = Number(coupon.discount_percent);
    let discountAmount = Math.round(((originalAmount * pct) / 100) * 100) / 100;
    if (coupon.max_discount_amount !== null) {
      discountAmount = Math.min(discountAmount, Number(coupon.max_discount_amount));
    }
    discountAmount = Math.min(discountAmount, originalAmount);
    const finalAmount = Math.max(0, Math.round((originalAmount - discountAmount) * 100) / 100);

    return jsonResponse({
      valid: true,
      coupon_id: coupon.id,
      code: coupon.code,
      title: coupon.title,
      discount_type: "percentage",
      discount_percent: pct,
      max_discount_amount: coupon.max_discount_amount,
      original_amount: originalAmount,
      discount_amount: discountAmount,
      final_amount: finalAmount,
      product_type: productType,
      product_id: product.id,
    });
  } catch (err) {
    const status = (err as { status?: number })?.status || 500;
    return jsonResponse({ valid: false, error: (err as Error)?.message || "Validation failed." }, status);
  }
});
