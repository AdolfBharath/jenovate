import { getLmsPlatformClient } from "./supabaseClient.js";
import { normalizeCouponCode } from "./couponMath.js";

async function invokeCouponFn(name, body = {}, requireAuth = true) {
  const client = getLmsPlatformClient();
  if (requireAuth) {
    const { data } = await client.auth.getSession();
    if (!data?.session?.access_token) {
      throw new Error("Please sign in to continue.");
    }
  }
  const { data, error } = await client.functions.invoke(name, { body });
  if (error) {
    const response = error?.context;
    if (response?.json) {
      try {
        const parsed = await response.json();
        if (parsed?.error) throw new Error(parsed.error);
      } catch (inner) {
        if (inner?.message && inner.message !== error.message) throw inner;
      }
    }
    throw new Error(error.message || `Unable to reach ${name}.`);
  }
  return data;
}

export async function validateCoupon({ code, productType = "course", productId }) {
  return invokeCouponFn(
    "validate-coupon",
    {
      code: normalizeCouponCode(code),
      product_type: productType,
      product_id: String(productId || ""),
    },
    false,
  );
}

export async function createCouponOrder({ productType = "course", productId, couponCode = "" }) {
  return invokeCouponFn(
    "create-coupon-order",
    {
      product_type: productType,
      product_id: String(productId || ""),
      ...(couponCode ? { coupon_code: normalizeCouponCode(couponCode) } : {}),
    },
    true,
  );
}

export async function fetchAdminCouponAnalytics() {
  return invokeCouponFn("admin-coupon-analytics", {}, true);
}

export async function adminCreateCoupon(payload) {
  return invokeCouponFn("admin-create-coupon", payload, true);
}

export async function adminUpdateCoupon(payload) {
  return invokeCouponFn("admin-update-coupon", payload, true);
}

export async function adminToggleCoupon(id, isActive) {
  return invokeCouponFn("admin-disable-coupon", { id, is_active: Boolean(isActive) }, true);
}
