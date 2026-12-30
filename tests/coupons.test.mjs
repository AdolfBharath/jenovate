import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  calculatePercentageDiscount,
  escapeCsvCell,
  normalizeCouponCode,
  validateCouponRules,
} from "../src/lms/services/couponMath.js";

test("couponMath normalizes codes and calculates percentage discounts with max cap", () => {
  assert.equal(normalizeCouponCode("  festive 20 "), "FESTIVE20");

  // 20% off 10,000 = 2,000 (no cap)
  assert.deepEqual(calculatePercentageDiscount(10000, 20), {
    originalAmount: 10000,
    discountPercent: 20,
    discountAmount: 2000,
    finalAmount: 8000,
  });

  // 50% off 10,000 capped at 1,500
  assert.deepEqual(calculatePercentageDiscount(10000, 50, 1500), {
    originalAmount: 10000,
    discountPercent: 50,
    discountAmount: 1500,
    finalAmount: 8500,
  });

  // 100% off cannot go below zero
  assert.equal(calculatePercentageDiscount(5000, 100).finalAmount, 0);
});

test("validateCouponRules enforces dates, min purchase, eligibility, limits, and first-time buyers", () => {
  const baseCoupon = {
    code: "LAUNCH25",
    discount_type: "percentage",
    discount_percent: 25,
    max_discount_amount: 2000,
    min_purchase_amount: 5000,
    starts_at: "2026-01-01T00:00:00Z",
    expires_at: "2026-12-31T23:59:59Z",
    global_usage_limit: 10,
    per_user_usage_limit: 1,
    applies_to: "launchpad",
    first_time_only: true,
    is_active: true,
    used_count: 5,
    reserved_count: 2,
  };

  // Valid
  const ok = validateCouponRules(baseCoupon, {
    now: "2026-06-01T00:00:00Z",
    originalAmount: 9499,
    productType: "launchpad",
    productId: "pro",
    userUsedCount: 0,
    isFirstPurchase: true,
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.discountAmount, 2000); // capped
  assert.equal(ok.finalAmount, 7499);

  // Disabled
  assert.equal(validateCouponRules({ ...baseCoupon, is_active: false }, { now: "2026-06-01T00:00:00Z", originalAmount: 9499, productType: "launchpad" }).valid, false);
  // Expired
  assert.equal(validateCouponRules(baseCoupon, { now: "2027-01-05T00:00:00Z", originalAmount: 9499, productType: "launchpad" }).valid, false);
  // Not started
  assert.equal(validateCouponRules(baseCoupon, { now: "2025-12-01T00:00:00Z", originalAmount: 9499, productType: "launchpad" }).valid, false);
  // Below min purchase
  assert.equal(validateCouponRules(baseCoupon, { now: "2026-06-01T00:00:00Z", originalAmount: 2000, productType: "launchpad" }).valid, false);
  // Wrong product type
  assert.equal(validateCouponRules(baseCoupon, { now: "2026-06-01T00:00:00Z", originalAmount: 9499, productType: "course" }).valid, false);
  // First-time buyer blocked
  assert.equal(validateCouponRules(baseCoupon, { now: "2026-06-01T00:00:00Z", originalAmount: 9499, productType: "launchpad", isFirstPurchase: false }).valid, false);
  // Per-user limit reached
  assert.equal(validateCouponRules(baseCoupon, { now: "2026-06-01T00:00:00Z", originalAmount: 9499, productType: "launchpad", userUsedCount: 1 }).valid, false);
  // Global limit reached (used + reserved >= global_usage_limit)
  assert.equal(validateCouponRules({ ...baseCoupon, used_count: 8, reserved_count: 2 }, { now: "2026-06-01T00:00:00Z", originalAmount: 9499, productType: "launchpad" }).valid, false);
  // Specific product restriction
  assert.equal(
    validateCouponRules(
      { ...baseCoupon, applies_to: "specific" },
      { now: "2026-06-01T00:00:00Z", originalAmount: 9499, productType: "course", productId: "ai", eligibleProducts: [{ product_type: "course", product_id: "web-dev" }] },
    ).valid,
    false,
  );
  // CSV formula injection neutralized
  assert.equal(escapeCsvCell("=SUM(A1:A2)"), `"'=SUM(A1:A2)"`);
});

test("coupon security invariants: server-side pricing, webhook HMAC, idempotency, row locking", () => {
  const migration = fs.readFileSync("supabase/migrations/20261226_coupon_management.sql", "utf8");
  assert.match(migration, /FOR UPDATE/);
  assert.match(migration, /ENABLE ROW LEVEL SECURITY/);
  assert.match(migration, /REVOKE EXECUTE ON FUNCTION public\.coupon_reserve_for_order/);
  assert.match(migration, /webhook_events/);
  assert.match(migration, /coupon_audit_logs/);

  const webhook = fs.readFileSync("supabase/functions/cashfree-webhook/index.ts", "utf8");
  assert.match(webhook, /verifyCashfreeSignature/);
  assert.match(webhook, /duplicate: true/);
  assert.match(webhook, /amount_mismatch/);
  assert.match(webhook, /coupon_finalize_redemption/);
  assert.match(webhook, /coupon_reverse_redemption/);

  const orderFn = fs.readFileSync("supabase/functions/create-coupon-order/index.ts", "utf8");
  assert.match(orderFn, /resolveProductPriceServerSide/);
  assert.match(orderFn, /coupon_reserve_for_order/);
});
