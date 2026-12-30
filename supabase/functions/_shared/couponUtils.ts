import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const ALLOWED_ORIGINS = new Set([
  "https://jenovate.in",
  "https://www.jenovate.in",
  "https://jenovate.vercel.app",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:4173",
]);

export function getCorsHeaders(req?: Request) {
  const origin = req?.headers?.get("Origin") || "";
  const allowOrigin = ALLOWED_ORIGINS.has(origin) ? origin : "https://jenovate.in";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Vary": "Origin",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-webhook-signature, x-webhook-timestamp",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  };
}

// Default CORS headers kept for backwards compatibility where req is omitted
export const corsHeaders = getCorsHeaders();

export function jsonResponse(body: unknown, status = 200, req?: Request) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
  });
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG_RE = /^[a-z0-9][a-z0-9_-]{1,100}$/i;

export function isValidUuid(value: string) {
  return UUID_RE.test(String(value || "").trim());
}

export function isValidSlug(value: string) {
  return SLUG_RE.test(String(value || "").trim());
}

export function getServiceClient() {
  const url = Deno.env.get("SUPABASE_URL") || "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!url || !serviceKey) throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  return createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function requireAuthenticatedUser(req: Request, serviceClient = getServiceClient()) {
  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!token) throw Object.assign(new Error("Missing authorization token."), { status: 401 });

  const { data, error } = await serviceClient.auth.getUser(token);
  if (error || !data?.user) throw Object.assign(new Error("Invalid or expired session."), { status: 401 });

  const { data: profile } = await serviceClient
    .from("users")
    .select("id, auth_user_id, email, name, phone, role, status")
    .or(`id.eq.${data.user.id},auth_user_id.eq.${data.user.id}`)
    .maybeSingle();

  if (!profile) throw Object.assign(new Error("User profile not found."), { status: 403 });
  if (String(profile.status || "active").toLowerCase() !== "active") {
    throw Object.assign(new Error("Account is inactive or archived."), { status: 403 });
  }
  return { authUser: data.user, profile, serviceClient };
}

export async function requireAdmin(req: Request) {
  const ctx = await requireAuthenticatedUser(req);
  if (String(ctx.profile.role || "").toLowerCase() !== "admin") {
    throw Object.assign(new Error("Admin privileges required."), { status: 403 });
  }
  return ctx;
}

export function normalizeCode(code: unknown) {
  return String(code || "").trim().toUpperCase().replace(/\s+/g, "");
}

export const COUPON_CODE_RE = /^[A-Z0-9_-]{3,32}$/;

/**
 * Authoritative server-side Launchpad plan prices (INR).
 * Never trust prices submitted by the browser.
 */
export const LAUNCHPAD_PRICES_INR: Record<string, { title: string; amount: number }> = {
  basics: { title: "Jenovate Launchpad Basics", amount: 7499 },
  pro: { title: "Jenovate Launchpad Pro", amount: 9499 },
  advanced: { title: "Jenovate Launchpad Advanced", amount: 13499 },
};

/**
 * Resolves authoritative product price server-side using strictly validated
 * UUID / slug checks and typed `.eq()` queries (NO raw `.or()` interpolation).
 */
export async function resolveProductPriceServerSide(
  serviceClient: ReturnType<typeof getServiceClient>,
  productType: string,
  rawProductId: string,
) {
  const productId = String(rawProductId || "").trim();
  if (!productId) throw Object.assign(new Error("Missing product identifier."), { status: 400 });

  if (productType === "launchpad") {
    if (!isValidSlug(productId)) {
      throw Object.assign(new Error("Invalid Launchpad plan identifier."), { status: 400 });
    }
    const plan = LAUNCHPAD_PRICES_INR[productId.toLowerCase()];
    if (!plan) throw Object.assign(new Error("Invalid Launchpad plan selected."), { status: 400 });
    return { id: productId.toLowerCase(), title: plan.title, amount: plan.amount, courseId: null };
  }

  // Strictly validate before issuing typed single-column .eq() query
  let query = serviceClient
    .from("courses")
    .select("id, slug, title, price, status, deleted_at");

  if (isValidUuid(productId)) {
    query = query.eq("id", productId);
  } else if (isValidSlug(productId)) {
    query = query.eq("slug", productId);
  } else {
    throw Object.assign(new Error("Malformed course identifier."), { status: 400 });
  }

  const { data: course, error } = await query.maybeSingle();

  if (error || !course || course.deleted_at || String(course.status).toLowerCase() !== "active") {
    throw Object.assign(new Error("Selected course is unavailable."), { status: 404 });
  }
  const amount = Number(course.price || 0);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw Object.assign(new Error("Course price is not configured."), { status: 400 });
  }
  return { id: String(course.id), title: course.title, amount, courseId: String(course.id) };
}

/**
 * Verify Cashfree HMAC-SHA256 webhook signature using constant-time comparison
 * and optional timestamp freshness check (default 5-minute replay window).
 */
export async function verifyCashfreeSignature(
  rawBody: string,
  timestamp: string,
  signature: string,
  secret: string,
  maxSkewSeconds = 300,
) {
  if (!timestamp || !signature || !secret) return false;

  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum) || tsNum <= 0) {
    return false;
  }
  const tsMs = tsNum > 1e12 ? tsNum : tsNum * 1000;
  if (Math.abs(Date.now() - tsMs) > maxSkewSeconds * 1000) {
    return false;
  }

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signed = await crypto.subtle.sign("HMAC", key, encoder.encode(`${timestamp}${rawBody}`));
  const expectedB64 = btoa(String.fromCharCode(...new Uint8Array(signed)));

  if (expectedB64.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < expectedB64.length; i += 1) {
    diff |= expectedB64.charCodeAt(i) ^ signature.charCodeAt(i);
  }
  return diff === 0;
}
