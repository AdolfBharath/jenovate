import { getCorsHeaders, jsonResponse, requireAdmin } from "../_shared/couponUtils.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: getCorsHeaders(req) });
  if (req.method !== "POST" && req.method !== "GET") return jsonResponse({ error: "Method not allowed" }, 405, req);

  try {
    const { serviceClient } = await requireAdmin(req);

    // Release stale holds before reporting
    await serviceClient.rpc("coupon_release_expired_reservations");

    const [couponsRes, redemptionsRes, productsRes, auditRes] = await Promise.all([
      serviceClient.from("coupons").select("*").order("created_at", { ascending: false }),
      serviceClient
        .from("coupon_redemptions")
        .select("*")
        .order("redeemed_at", { ascending: false })
        .limit(200),
      serviceClient.from("coupon_products").select("*"),
      serviceClient
        .from("coupon_audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
    ]);

    const coupons = couponsRes.data || [];
    const redemptions = redemptionsRes.data || [];
    const products = productsRes.data || [];

    const activeRedemptions = redemptions.filter((r) => r.status === "redeemed");
    const totalDiscountGiven = activeRedemptions.reduce((sum, r) => sum + Number(r.discount_amount || 0), 0);
    const totalRevenueGenerated = activeRedemptions.reduce((sum, r) => sum + Number(r.final_amount || 0), 0);

    const byCoupon = coupons.map((c) => {
      const cReds = activeRedemptions.filter((r) => r.coupon_id === c.id);
      return {
        ...c,
        products: products.filter((p) => p.coupon_id === c.id),
        redemption_count: cReds.length,
        discount_total: cReds.reduce((s, r) => s + Number(r.discount_amount || 0), 0),
        revenue_total: cReds.reduce((s, r) => s + Number(r.final_amount || 0), 0),
      };
    });

    return jsonResponse({
      summary: {
        total_coupons: coupons.length,
        active_coupons: coupons.filter((c) => c.is_active).length,
        total_redemptions: activeRedemptions.length,
        total_discount_given: Math.round(totalDiscountGiven * 100) / 100,
        total_revenue_generated: Math.round(totalRevenueGenerated * 100) / 100,
      },
      coupons: byCoupon,
      redemptions,
      audit_logs: auditRes.data || [],
    });
  } catch (err) {
    const status = (err as { status?: number })?.status || 500;
    return jsonResponse({ error: (err as Error)?.message || "Internal server error" }, status);
  }
});
