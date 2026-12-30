/**
 * Pure coupon calculation, validation & CSV-safety helpers.
 * Reused in frontend previews and unit tests. Never trusted as payment authority;
 * authoritative validation & math always executes server-side in Supabase Edge Functions + RPCs.
 */

export function normalizeCouponCode(code) {
  return String(code || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");
}

export function calculatePercentageDiscount(originalAmount, discountPercent, maxDiscountAmount = null) {
  const original = Math.max(0, Number(originalAmount) || 0);
  const pct = Number(discountPercent) || 0;
  if (pct <= 0 || pct > 100 || original <= 0) {
    return { originalAmount: original, discountPercent: pct, discountAmount: 0, finalAmount: original };
  }

  let discount = Math.round(((original * pct) / 100) * 100) / 100;
  const maxCap = maxDiscountAmount !== null && maxDiscountAmount !== "" && maxDiscountAmount !== undefined
    ? Number(maxDiscountAmount)
    : null;
  if (maxCap !== null && Number.isFinite(maxCap) && maxCap > 0) {
    discount = Math.min(discount, maxCap);
  }
  discount = Math.min(discount, original);
  const finalAmount = Math.max(0, Math.round((original - discount) * 100) / 100);

  return {
    originalAmount: original,
    discountPercent: pct,
    discountAmount: discount,
    finalAmount,
  };
}

export function validateCouponRules(coupon, context = {}) {
  const {
    now = new Date(),
    originalAmount = 0,
    productType = "course",
    productId = "",
    eligibleProducts = [],
    userUsedCount = 0,
    isFirstPurchase = true,
  } = context;

  if (!coupon) return { valid: false, error: "Invalid coupon code." };
  if (!coupon.is_active) return { valid: false, error: "This coupon is currently disabled." };
  if (coupon.discount_type && coupon.discount_type !== "percentage") {
    return { valid: false, error: "Only percentage-based coupons are supported." };
  }
  const pct = Number(coupon.discount_percent || 0);
  if (pct <= 0 || pct > 100) {
    return { valid: false, error: "Coupon discount percentage must be between 1 and 100." };
  }

  const nowMs = now instanceof Date ? now.getTime() : new Date(now).getTime();
  if (coupon.starts_at && nowMs < new Date(coupon.starts_at).getTime()) {
    return { valid: false, error: "This coupon is not active yet." };
  }
  if (coupon.expires_at && nowMs > new Date(coupon.expires_at).getTime()) {
    return { valid: false, error: "This coupon has expired." };
  }

  const amount = Math.max(0, Number(originalAmount) || 0);
  const minPurchase = Math.max(0, Number(coupon.min_purchase_amount || 0));
  if (amount < minPurchase) {
    return { valid: false, error: `Minimum purchase amount of ₹${minPurchase.toLocaleString("en-IN")} is required.` };
  }

  if (coupon.applies_to === "courses" && productType !== "course") {
    return { valid: false, error: "This coupon is valid only for courses." };
  }
  if (coupon.applies_to === "launchpad" && productType !== "launchpad") {
    return { valid: false, error: "This coupon is valid only for Launchpad plans." };
  }
  if (coupon.applies_to === "specific") {
    const matched = (eligibleProducts || []).some(
      (p) => p.product_type === productType && String(p.product_id) === String(productId),
    );
    if (!matched) {
      return { valid: false, error: "This coupon is not eligible for the selected product." };
    }
  }

  if (coupon.first_time_only && !isFirstPurchase) {
    return { valid: false, error: "This coupon is valid only for first-time purchases." };
  }

  const globalLimit = coupon.global_usage_limit !== null && coupon.global_usage_limit !== undefined
    ? Number(coupon.global_usage_limit)
    : null;
  const activeCount = Number(coupon.used_count || 0) + Number(coupon.reserved_count || 0);
  if (globalLimit !== null && Number.isFinite(globalLimit) && activeCount >= globalLimit) {
    return { valid: false, error: "This coupon has reached its maximum usage limit." };
  }

  const perUserLimit = Math.max(1, Number(coupon.per_user_usage_limit || 1));
  if (Number(userUsedCount || 0) >= perUserLimit) {
    return { valid: false, error: "You have already reached the usage limit for this coupon." };
  }

  const calc = calculatePercentageDiscount(amount, pct, coupon.max_discount_amount);
  return {
    valid: true,
    code: normalizeCouponCode(coupon.code),
    ...calc,
  };
}

/**
 * Neutralize spreadsheet formula injection when exporting CSV reports.
 */
export function escapeCsvCell(value) {
  let text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
}
