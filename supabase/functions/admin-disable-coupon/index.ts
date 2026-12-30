import { getCorsHeaders, jsonResponse, requireAdmin } from "../_shared/couponUtils.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405, req);

  try {
    const { profile, serviceClient } = await requireAdmin(req);
    const body = await req.json();
    const couponId = String(body.id || "").trim();
    const nextActive = typeof body.is_active === "boolean" ? body.is_active : false;
    if (!couponId) return jsonResponse({ error: "Coupon id is required." }, 400);

    const { data: existing } = await serviceClient.from("coupons").select("*").eq("id", couponId).single();
    if (!existing) return jsonResponse({ error: "Coupon not found." }, 404);

    const { data: updated, error } = await serviceClient
      .from("coupons")
      .update({ is_active: nextActive, updated_by: profile.id, updated_at: new Date().toISOString() })
      .eq("id", couponId)
      .select()
      .single();
    if (error) return jsonResponse({ error: error.message }, 400);

    await serviceClient.from("coupon_audit_logs").insert({
      coupon_id: couponId,
      actor_user_id: profile.id,
      action: nextActive ? "enabled" : "disabled",
      previous_state: existing,
      new_state: updated,
    });

    return jsonResponse({ coupon: updated });
  } catch (err) {
    const status = (err as { status?: number })?.status || 500;
    return jsonResponse({ error: (err as Error)?.message || "Internal server error" }, status);
  }
});
