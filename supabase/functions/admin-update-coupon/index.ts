import { getCorsHeaders, jsonResponse, normalizeCode, requireAdmin } from "../_shared/couponUtils.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405, req);

  try {
    const { profile, serviceClient } = await requireAdmin(req);
    const body = await req.json();
    const couponId = String(body.id || "").trim();
    if (!couponId) return jsonResponse({ error: "Coupon id is required." }, 400);

    const { data: existing, error: fetchErr } = await serviceClient
      .from("coupons")
      .select("*")
      .eq("id", couponId)
      .single();
    if (fetchErr || !existing) return jsonResponse({ error: "Coupon not found." }, 404);

    const patch: Record<string, unknown> = { updated_by: profile.id, updated_at: new Date().toISOString() };
    if (body.code !== undefined) {
      const normalized = normalizeCode(body.code);
      if (!/^[A-Z0-9_-]{3,32}$/.test(normalized)) {
        return jsonResponse({ error: "Coupon code must be 3-32 characters (A-Z, 0-9, -, _)." }, 400, req);
      }
      patch.code = normalized;
    }
    if (body.title !== undefined) patch.title = String(body.title).trim();
    if (body.description !== undefined) patch.description = body.description ? String(body.description).trim() : null;
    if (body.discount_percent !== undefined) {
      const pct = Number(body.discount_percent);
      if (!Number.isFinite(pct) || pct <= 0 || pct > 100) {
        return jsonResponse({ error: "Discount percentage must be between 1 and 100." }, 400);
      }
      patch.discount_percent = pct;
    }
    if (body.max_discount_amount !== undefined) {
      patch.max_discount_amount = body.max_discount_amount ? Number(body.max_discount_amount) : null;
    }
    if (body.min_purchase_amount !== undefined) {
      patch.min_purchase_amount = Math.max(0, Number(body.min_purchase_amount || 0));
    }
    if (body.starts_at !== undefined) patch.starts_at = body.starts_at;
    if (body.expires_at !== undefined) patch.expires_at = body.expires_at || null;
    if (body.global_usage_limit !== undefined) {
      patch.global_usage_limit = body.global_usage_limit ? Math.max(1, parseInt(String(body.global_usage_limit), 10)) : null;
    }
    if (body.per_user_usage_limit !== undefined) {
      patch.per_user_usage_limit = Math.max(1, parseInt(String(body.per_user_usage_limit), 10));
    }
    if (body.applies_to !== undefined && ["all", "courses", "launchpad", "specific"].includes(body.applies_to)) {
      patch.applies_to = body.applies_to;
    }
    if (body.first_time_only !== undefined) patch.first_time_only = Boolean(body.first_time_only);
    if (body.is_active !== undefined) patch.is_active = Boolean(body.is_active);

    const effectiveStart = String(patch.starts_at ?? existing.starts_at);
    const effectiveEnd = patch.expires_at !== undefined ? patch.expires_at : existing.expires_at;
    if (effectiveEnd && new Date(String(effectiveEnd)).getTime() <= new Date(effectiveStart).getTime()) {
      return jsonResponse({ error: "Expiry date must be after start date." }, 400, req);
    }

    const { data: updated, error } = await serviceClient
      .from("coupons")
      .update(patch)
      .eq("id", couponId)
      .select()
      .single();

    if (error) return jsonResponse({ error: error.message }, 400);

    if (Array.isArray(body.products)) {
      await serviceClient.from("coupon_products").delete().eq("coupon_id", couponId);
      const rows = body.products
        .filter((p: { product_type?: string; product_id?: string }) => p.product_type && p.product_id)
        .map((p: { product_type: string; product_id: string }) => ({
          coupon_id: couponId,
          product_type: p.product_type,
          product_id: String(p.product_id),
        }));
      if (rows.length > 0) {
        const { error: prodErr } = await serviceClient.from("coupon_products").insert(rows);
        if (prodErr) return jsonResponse({ error: prodErr.message, coupon: updated }, 400, req);
      }
    }

    await serviceClient.from("coupon_audit_logs").insert({
      coupon_id: couponId,
      actor_user_id: profile.id,
      action: "updated",
      previous_state: existing,
      new_state: updated,
    });

    return jsonResponse({ coupon: updated });
  } catch (err) {
    const status = (err as { status?: number })?.status || 500;
    return jsonResponse({ error: (err as Error)?.message || "Internal server error" }, status);
  }
});
