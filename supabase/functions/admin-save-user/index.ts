import { getCorsHeaders, jsonResponse, requireAdmin } from "../_shared/couponUtils.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405, req);

  try {
    const { profile: adminProfile, serviceClient } = await requireAdmin(req);
    const body = await req.json();

    const targetUserId = body.target_user_id ? String(body.target_user_id).trim() : null;
    const payload = body.user_payload || {};
    const name = String(payload.name || "").trim();
    const email = String(payload.email || "").trim().toLowerCase();
    const phone = payload.phone ? String(payload.phone).trim() : null;
    const role = String(payload.role || "student").trim().toLowerCase();
    const status = String(payload.status || "active").trim().toLowerCase();
    const password = payload.password ? String(payload.password) : "";
    const assignCourseId = body.assign_course_id ? String(body.assign_course_id).trim() : null;
    const assignBatchId = body.assign_batch_id ? String(body.assign_batch_id).trim() : null;

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse({ error: "Valid name and email address are required." }, 400);
    }
    if (!["student", "mentor", "admin"].includes(role)) {
      return jsonResponse({ error: "Role must be student, mentor, or admin." }, 400);
    }
    if (!["active", "inactive", "archived"].includes(status)) {
      return jsonResponse({ error: "Invalid account status." }, 400);
    }
    if (password && password.length < 8) {
      return jsonResponse({ error: "Password must be at least 8 characters." }, 400);
    }

    let userRecord;

    if (targetUserId) {
      // Edit existing user
      const { data: existing, error: exErr } = await serviceClient
        .from("users")
        .select("id, auth_user_id, email, role")
        .eq("id", targetUserId)
        .single();
      if (exErr || !existing) return jsonResponse({ error: "User not found." }, 404);

      if (email !== existing.email) {
        const { data: emailConflict } = await serviceClient
          .from("users")
          .select("id")
          .eq("email", email)
          .neq("id", targetUserId)
          .maybeSingle();
        if (emailConflict) {
          return jsonResponse({ error: "Another account already uses this email address." }, 409, req);
        }
      }

      if ((password || email !== existing.email) && existing.auth_user_id) {
        const authPatch: Record<string, unknown> = {};
        if (password) authPatch.password = password;
        if (email !== existing.email) {
          authPatch.email = email;
          authPatch.email_confirm = true;
        }
        const { error: authUpdErr } = await serviceClient.auth.admin.updateUserById(existing.auth_user_id, authPatch);
        if (authUpdErr) return jsonResponse({ error: authUpdErr.message }, 400, req);
      }

      const { data: updated, error: updErr } = await serviceClient
        .from("users")
        .update({
          name,
          email,
          phone,
          role,
          status,
          ...(assignBatchId ? { batch_id: assignBatchId } : {}),
          updated_at: new Date().toISOString(),
        })
        .eq("id", targetUserId)
        .select("id, auth_user_id, name, email, phone, role, status, batch_id")
        .single();
      if (updErr) return jsonResponse({ error: updErr.message }, 400);
      userRecord = updated;
    } else {
      // Create new user via Supabase Admin API (no public signup shortcut)
      const { data: duplicate } = await serviceClient
        .from("users")
        .select("id")
        .eq("email", email)
        .maybeSingle();
      if (duplicate) return jsonResponse({ error: "An account with this email already exists." }, 409);

      const initialPassword = password || crypto.randomUUID() + "Aa1!";
      const { data: authCreated, error: authErr } = await serviceClient.auth.admin.createUser({
        email,
        password: initialPassword,
        email_confirm: true,
        user_metadata: { name, phone },
      });
      if (authErr || !authCreated?.user) {
        return jsonResponse({ error: authErr?.message || "Failed to create Auth user." }, 400);
      }

      const { data: upserted, error: upsertErr } = await serviceClient
        .from("users")
        .upsert(
          {
            id: authCreated.user.id,
            auth_user_id: authCreated.user.id,
            name,
            email,
            phone,
            role,
            status,
            batch_id: assignBatchId || null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "email" },
        )
        .select("id, auth_user_id, name, email, phone, role, status, batch_id")
        .single();
      if (upsertErr) {
        // Roll back orphaned Auth user if DB profile upsert fails
        await serviceClient.auth.admin.deleteUser(authCreated.user.id);
        return jsonResponse({ error: upsertErr.message }, 400, req);
      }
      userRecord = upserted;
    }

    if (assignCourseId && userRecord?.id) {
      const { error: enrollErr } = await serviceClient.rpc("lms_safe_enroll_student", {
        p_user_id: userRecord.id,
        p_course_id: assignCourseId,
        p_batch_id: assignBatchId || null,
      });
      if (enrollErr) {
        return jsonResponse({ error: `User saved but course enrollment failed: ${enrollErr.message}`, user: userRecord }, 500, req);
      }
    }

    // Audit log without logging password or tokens
    await serviceClient.from("lms_admin_audit_logs").insert({
      actor_user_id: adminProfile.id,
      action: targetUserId ? "admin_update_user" : "admin_create_user",
      target_table: "users",
      target_id: String(userRecord?.id || ""),
      metadata: {
        email,
        role,
        status,
        password_changed: Boolean(password),
        assigned_course_id: assignCourseId,
        assigned_batch_id: assignBatchId,
      },
    });

    return jsonResponse({ user: userRecord }, targetUserId ? 200 : 201);
  } catch (err) {
    const status = (err as { status?: number })?.status || 500;
    return jsonResponse({ error: (err as Error)?.message || "Internal server error" }, status);
  }
});
