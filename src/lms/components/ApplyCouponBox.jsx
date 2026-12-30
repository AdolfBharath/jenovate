import React, { useState } from "react";
import { CheckCircle2, Tag, X } from "lucide-react";
import { normalizeCouponCode } from "../services/couponMath.js";
import { validateCoupon } from "../services/couponService.js";
import { formatMoney } from "../services/portalUtils.js";

/**
 * Reusable Apply Coupon widget for both Course and Launchpad checkouts.
 * Authoritative validation & discount calculation always runs server-side
 * in the `validate-coupon` Edge Function and is revalidated in `create-coupon-order`.
 */
export default function ApplyCouponBox({
  productType = "course",
  productId,
  originalAmount,
  currency = "INR",
  appliedCoupon = null,
  onApply,
  onRemove,
  compact = false,
}) {
  const [codeInput, setCodeInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleApply(e) {
    e?.preventDefault?.();
    setError("");
    const code = normalizeCouponCode(codeInput);
    if (!code) {
      setError("Enter a coupon code.");
      return;
    }
    setBusy(true);
    try {
      const res = await validateCoupon({ code, productType, productId });
      if (!res?.valid) {
        setError(res?.error || "Coupon is not valid for this purchase.");
        return;
      }
      onApply?.(res);
      setCodeInput("");
    } catch (err) {
      setError(err?.message || "Coupon validation service is unavailable right now.");
    } finally {
      setBusy(false);
    }
  }

  const fmt = (val) => {
    const n = Number(val || 0);
    return currency === "USD" ? `$${Math.round(n / 83)}` : formatMoney(n);
  };

  return (
    <div
      className="rounded-xl border border-[#d6e4f5] bg-[#f8fbff] text-[#10254a]"
      style={{ padding: compact ? "10px 12px" : "14px 16px" }}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-[#086bd8]">
          <Tag size={13} /> Have a coupon code?
        </span>
      </div>

      {appliedCoupon ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <CheckCircle2 size={14} className="text-emerald-600" />
              {appliedCoupon.code} ({appliedCoupon.discount_percent}% OFF)
            </span>
            <button
              type="button"
              onClick={() => {
                setError("");
                onRemove?.();
              }}
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold text-rose-600 hover:bg-rose-50"
              aria-label="Remove applied coupon"
            >
              <X size={13} /> Remove
            </button>
          </div>
          <div className="space-y-1 text-xs text-[#425571]">
            <div className="flex justify-between">
              <span>Original Price</span>
              <span>{fmt(appliedCoupon.original_amount ?? originalAmount)}</span>
            </div>
            <div className="flex justify-between font-semibold text-emerald-700">
              <span>Discount ({appliedCoupon.discount_percent}%)</span>
              <span>-{fmt(appliedCoupon.discount_amount)}</span>
            </div>
            <div className="flex justify-between border-t border-[#d6e4f5] pt-1.5 text-sm font-extrabold text-[#10254a]">
              <span>Final Payable</span>
              <span>{fmt(appliedCoupon.final_amount)}</span>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleApply} className="flex gap-2">
          <input
            type="text"
            value={codeInput}
            onChange={(e) => {
              setCodeInput(e.target.value.toUpperCase());
              if (error) setError("");
            }}
            placeholder="ENTER CODE"
            aria-label="Coupon code"
            className="min-w-0 flex-1 rounded-lg border border-[#c7d8ee] bg-white px-3 py-2 text-xs font-semibold uppercase tracking-wide text-[#10254a] outline-none placeholder:text-slate-400 focus:border-[#086bd8]"
          />
          <button
            type="submit"
            disabled={busy}
            className="shrink-0 rounded-lg bg-[#086bd8] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#0557b5] disabled:opacity-60"
          >
            {busy ? "Checking..." : "Apply"}
          </button>
        </form>
      )}

      {error && (
        <p role="alert" className="mt-2 text-[11.5px] font-semibold text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}
