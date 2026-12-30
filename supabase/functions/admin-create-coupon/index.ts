import { getCorsHeaders, jsonResponse, normalizeCode, requireAdmin } from "../_shared/couponUtils.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405, req);

  try {
    const { profile, serviceClient } = await requireAdmin(req);
    const body = await req.json();

    const code = normalizeCode(body.code);
    if (!/^[A-Z0-9_-]{3,32}$/.test(code)) {
      return jsonResponse({ error: "Coupon code must be 3-32 characters (A-Z, 0-9, -, _)." }, 400);
    }

    const discountPercent = Number(body.discount_percent);
    if (!Number.isFinite(discountPercent) || discountPercent <= 0 || discountPercent > 100) {
      return jsonResponse({ error: "Discount percentage must be between 1 and 100." }, 400);
    }

    const maxDiscountAmount = body.max_discount_amount ? Number(body.max_discount_amount) : null;
    if (maxDiscountAmount !== null && (!Number.isFinite(maxDiscountAmount) || maxDiscountAmount <= 0)) {
      return jsonResponse({ error: "Maximum discount amount must be greater than 0." }, 400);
    }

    const minPurchaseAmount = Math.max(0, Number(body.min_purchase_amount || 0));
    const perUserLimit = Math.max(1, parseInt(String(body.per_user_usage_limit || 1), 10));
    const globalLimit = body.global_usage_limit ? Math.max(1, parseInt(String(body.global_usage_limit), 10)) : null;
    const appliesTo = ["all", "courses", "launchpad", "specific"].includes(body.applies_to)
      ? body.applies_to
      : "all";

    const startsAt = body.starts_at || new Date().toISOString();
    const expiresAt = body.expires_at || null;
    if (expiresAt && new Date(expiresAt).getTime() <= new Date(startsAt).getTime()) {
      return jsonResponse({ error: "Expiry date must be after start date." }, 400, req);
    }

    const { data: coupon, error } = await serviceClient
      .from("coupons")
      .insert({
        code,
        title: String(body.title || code).trim(),
        description: body.description ? String(body.description).trim() : null,
        discount_type: "percentage",
        discount_percent: discountPercent,
        max_discount_amount: maxDiscountAmount,
        min_purchase_amount: minPurchaseAmount,
        starts_at: startsAt,
        expires_at: expiresAt,
        global_usage_limit: globalLimit,
        per_user_usage_limit: perUserLimit,
        applies_to: appliesTo,
        first_time_only: Boolean(body.first_time_only),
        is_active: body.is_active !== false,
        created_by: profile.id,
        updated_by: profile.id,
      })
      .select()
      .single();

    if (error) return jsonResponse({ error: error.message }, 400);

    if (appliesTo === "specific" && Array.isArray(body.products) && body.products.length > 0) {
      const rows = body.products
        .filter((p: { product_type?: string; product_id?: string }) => p.product_type && p.product_id)
        .map((p: { product_type: string; product_id: string }) => ({
          coupon_id: coupon.id,
          product_type: p.product_type,
          product_id: String(p.product_id),
        }));
      if (rows.length > 0) {
        const { error: prodErr } = await serviceClient.from("coupon_products").insert(rows);
        if (prodErr) return jsonResponse({ error: prodErr.message, coupon }, 400, req);
      }
    }

    await serviceClient.from("coupon_audit_logs").insert({
      coupon_id: coupon.id,
      actor_user_id: profile.id,
      action: "created",
      previous_state: null,
      new_state: coupon,
    });

    return jsonResponse({ coupon }, 201);
  } catch (err) {
    const status = (err as { status?: number })?.status || 500;
    return jsonResponse({ error: (err as Error)?.message || "Internal server error" }, status);
  }
});
