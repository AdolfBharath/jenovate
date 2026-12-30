import React, { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, ShieldCheck, X, XCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLmsAuth } from "../context/LmsAuthContext.jsx";
import {
  createCourseOrder,
  fetchCourseForPurchase,
  isCancelledGatewayResult,
  openCashfreeCheckout,
  verifyCoursePayment,
} from "../services/purchaseService.js";
import { formatMoney } from "../services/portalUtils.js";
import { getWhatsAppUrl } from "../../data/jenovateData.js";
import ApplyCouponBox from "./ApplyCouponBox.jsx";

export default function CoursePurchaseModal({
  isOpen,
  courseSlugOrId,
  initialCourseSnapshot = null,
  referralCode = "",
  onClose,
  onEnrolled,
}) {
  const navigate = useNavigate();
  const { user, signIn, signUp } = useLmsAuth();

  const [course, setCourse] = useState(initialCourseSnapshot);
  const [panel, setPanel] = useState("loading"); // loading | account | login | checkout | status
  const [busy, setBusy] = useState(false);
  const [statusInfo, setStatusInfo] = useState({
    tone: "processing",
    title: "Preparing Checkout",
    message: "Please wait while we prepare your secure enrollment.",
    order: null,
    payment: null,
  });

  // Account & Login forms
  const [accountForm, setAccountForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [showPwd, setShowPwd] = useState(false);
  const [formError, setFormError] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setFormError("");
    setPanel("loading");

    async function init() {
      try {
        let resolvedCourse = initialCourseSnapshot;
        if (courseSlugOrId) {
          const backendCourse = await fetchCourseForPurchase(courseSlugOrId).catch(() => null);
          // Preserve the exact selected plan price & currency from the page snapshot when present
          if (backendCourse) {
            resolvedCourse = {
              ...backendCourse,
              ...initialCourseSnapshot,
              id: backendCourse.id || initialCourseSnapshot?.id,
              slug: backendCourse.slug || initialCourseSnapshot?.slug,
            };
          }
        }
        if (!active) return;
        setCourse(resolvedCourse);

        if (user) {
          if (String(user.role || "").toLowerCase() !== "student") {
            setStatusInfo({
              tone: "failed",
              title: "Student Account Required",
              message: "Only student accounts can purchase courses. Sign out or use a student account.",
              order: null,
              payment: null,
            });
            setPanel("status");
            return;
          }
          await startCheckoutOrder(resolvedCourse);
        } else {
          setPanel("account");
        }
      } catch (err) {
        if (!active) return;
        const msg = String(err?.message || "");
        const isEdgeUnavailable = /edge function|failed to fetch|failed to send|404|not found/i.test(msg);
        if (isEdgeUnavailable) {
          setStatusInfo({
            tone: "reserve",
            title: "Complete Enrollment & Reserve Your Seat",
            message:
              "Instant online gateway activation is completing setup. Reserve your seat at the exact locked-in offer price below — our advisor will share your UPI / Card / Net Banking payment link right away.",
            order: null,
            payment: null,
          });
        } else {
          setStatusInfo({
            tone: "failed",
            title: "Checkout Unavailable",
            message: msg || "Unable to prepare checkout right now.",
            order: null,
            payment: null,
          });
        }
        setPanel("status");
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [isOpen, courseSlugOrId, user?.id]);

  async function startCheckoutOrder(targetCourse = course) {
    const selector = targetCourse?.id || targetCourse?.slug || courseSlugOrId;
    setPanel("status");
    setStatusInfo({
      tone: "processing",
      title: "Secure Checkout",
      message: "Creating a pending order for the selected course...",
      order: null,
      payment: null,
    });
    const res = await createCourseOrder(selector);
    if (res?.course) setCourse((prev) => ({ ...prev, ...res.course }));

    if (res?.already_owned) {
      setStatusInfo({
        tone: "owned",
        title: "Already Enrolled",
        message: "You already own this course. Opening your learning player...",
        order: res.order || null,
        payment: null,
      });
      if (onEnrolled) onEnrolled(res.enrollment?.course_id || targetCourse?.id);
      return;
    }

    if (res?.payment_status === "success") {
      handleVerificationResult(res);
      return;
    }

    if (res?.provider?.payment_session_id) {
      const orderWithSession = {
        ...(res.order || {}),
        provider_payment_session_id: res.provider.payment_session_id,
        provider_mode: res.provider.mode || "sandbox",
      };
      await triggerCashfree(orderWithSession, res.course || targetCourse);
    } else {
      setStatusInfo({
        tone: "processing",
        title: "Payment Provider Not Configured",
        message: "Payment session is unavailable. No enrollment has been granted.",
        order: res?.order || null,
        payment: null,
      });
    }
  }

  async function triggerCashfree(orderObj, targetCourse) {
    setBusy(true);
    setStatusInfo({
      tone: "processing",
      title: "Opening Secure Checkout",
      message: "Complete payment using UPI, cards, net banking, or wallets.",
      order: orderObj,
      payment: null,
    });
    try {
      const gatewayResult = await openCashfreeCheckout(
        orderObj.provider_payment_session_id,
        orderObj.provider_mode || "sandbox"
      );
      if (isCancelledGatewayResult(gatewayResult)) {
        await pollVerifyOrder(orderObj.id, targetCourse);
        return;
      }
      await pollVerifyOrder(orderObj.id, targetCourse);
    } catch (err) {
      setStatusInfo({
        tone: "failed",
        title: "Payment Failed",
        message: err?.message || "Payment could not be completed.",
        order: orderObj,
        payment: null,
      });
    } finally {
      setBusy(false);
    }
  }

  async function pollVerifyOrder(orderId) {
    if (!orderId) return;
    setPanel("status");
    setStatusInfo((prev) => ({
      ...prev,
      tone: "processing",
      title: "Verifying Payment",
      message: "Verifying your payment securely. Course access opens only after backend verification.",
    }));

    try {
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const result = await verifyCoursePayment(orderId);
        if (["success", "failed", "cancelled"].includes(result?.payment_status) || attempt === 4) {
          handleVerificationResult(result);
          return;
        }
        await new Promise((r) => window.setTimeout(r, 1500));
      }
    } catch (err) {
      setStatusInfo((prev) => ({
        ...prev,
        tone: "processing",
        title: "Payment Processing",
        message: err?.message || "Could not confirm payment yet. Click Check Payment Status in a moment.",
      }));
    }
  }

  function handleVerificationResult(result) {
    if (
      result?.payment_status === "success" &&
      result?.enrollment?.course_id &&
      result.enrollment.course_id === result.order?.course_id
    ) {
      setStatusInfo({
        tone: "success",
        title: "Payment Successful",
        message: "You are enrolled! Your course is ready to launch.",
        order: result.order || null,
        payment: result.payment || result.provider || null,
      });
      if (onEnrolled) onEnrolled(result.enrollment.course_id);
      return;
    }

    if (result?.payment_status === "cancelled") {
      setStatusInfo({
        tone: "cancelled",
        title: "Payment Cancelled",
        message: "No enrollment was created. You can retry checkout anytime.",
        order: result.order || null,
        payment: result.payment || null,
      });
      return;
    }

    if (result?.payment_status === "failed") {
      setStatusInfo({
        tone: "failed",
        title: "Payment Failed",
        message: "No enrollment was created. Please try again.",
        order: result.order || null,
        payment: result.payment || null,
      });
      return;
    }

    setStatusInfo({
      tone: "processing",
      title: "Payment Processing",
      message: "Payment is not confirmed yet. Access unlocks only after backend verification.",
      order: result?.order || null,
      payment: result?.payment || null,
    });
  }

  async function handleCreateAccount(e) {
    e.preventDefault();
    setFormError("");
    if (accountForm.password !== accountForm.confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }
    if (accountForm.password.length < 8) {
      setFormError("Password must be at least 8 characters.");
      return;
    }
    setBusy(true);
    try {
      await signUp({
        name: accountForm.name,
        email: accountForm.email,
        phone: accountForm.phone,
        password: accountForm.password,
        referralSource: referralCode,
      });
      await startCheckoutOrder(course);
    } catch (err) {
      const msg = String(err?.message || "");
      if (/already registered|already exists|duplicate/i.test(msg)) {
        setLoginForm((prev) => ({ ...prev, email: accountForm.email }));
        setPanel("login");
        setFormError("This email already has an account. Log in to continue checkout.");
      } else {
        setFormError(msg || "Unable to create student account.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    setFormError("");
    setBusy(true);
    try {
      const profile = await signIn(loginForm.email, loginForm.password);
      if (String(profile?.role || "").toLowerCase() !== "student") {
        throw new Error("Only student accounts can purchase courses.");
      }
      await startCheckoutOrder(course);
    } catch (err) {
      setFormError(err?.message || "Login failed.");
    } finally {
      setBusy(false);
    }
  }

  if (!isOpen) return null;

  const baseAmount = Number(course?.final_amount ?? course?.amount ?? course?.price ?? 0);
  const amount = appliedCoupon ? Number(appliedCoupon.final_amount) : baseAmount;
  const originalAmount = Number(course?.original_amount ?? 0);
  const discountAmount = appliedCoupon
    ? Number(appliedCoupon.discount_amount || 0)
    : Number(course?.discount_amount ?? Math.max(0, originalAmount - baseAmount));
  const activeCurrency = course?.currency === "USD" ? "USD" : "INR";
  const displayTotal = appliedCoupon
    ? activeCurrency === "USD"
      ? `$${Math.round(amount / 83)}`
      : formatMoney(amount)
    : course?.display_price || (activeCurrency === "USD" ? `$${Math.round(amount / 83)}` : formatMoney(amount));
  const displayOriginal =
    course?.display_original_price ||
    (originalAmount > amount ? (activeCurrency === "USD" ? `$${Math.round(originalAmount / 83)}` : formatMoney(originalAmount)) : "");
  const displayDiscount =
    discountAmount > 0 ? (activeCurrency === "USD" ? `-$${Math.round(discountAmount / 83)}` : `-${formatMoney(discountAmount)}`) : "";
  const reserveWhatsappUrl = getWhatsAppUrl(
    [
      `Hi Jenovate team, I want to reserve my seat and complete payment.`,
      `Course: ${course?.title || "Selected Course"}`,
      course?.planName ? `Plan: ${course.planName}` : "",
      `Total Payable: ${displayTotal} (${activeCurrency})`,
      user?.name ? `Name: ${user.name}` : accountForm.name ? `Name: ${accountForm.name}` : "",
      user?.email ? `Email: ${user.email}` : accountForm.email ? `Email: ${accountForm.email}` : "",
      user?.phone ? `Phone: ${user.phone}` : accountForm.phone ? `Phone: ${accountForm.phone}` : "",
    ]
      .filter(Boolean)
      .join("\n")
  );

  return (
    <div className="lms-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <section className="lms-purchase-dialog" role="dialog" aria-modal="true" aria-labelledby="lms-purchase-title">
        <button type="button" className="lms-modal-close" onClick={onClose} aria-label="Close checkout">
          <X size={18} />
        </button>

        <div className="lms-purchase-summary">
          <span className="lms-eyebrow">
            <ShieldCheck size={14} /> Secure Online Checkout
          </span>
          <h2 id="lms-purchase-title">{course?.title || "Selected Course"}</h2>
          <p className="lms-muted">
            {[course?.planName, course?.category, course?.difficulty || course?.level, course?.duration].filter(Boolean).join(" · ") ||
              "Guided Jenovate Program"}
          </p>
          <div className="lms-purchase-price-box" style={{ flexDirection: "column", alignItems: "stretch", gap: 8 }}>
            {displayOriginal && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, opacity: 0.78 }}>
                <span>Program Fee</span>
                <span style={{ textDecoration: "line-through" }}>{displayOriginal}</span>
              </div>
            )}
            {displayDiscount && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, color: "#16a34a", fontWeight: 700 }}>
                <span>Festive Offer Discount</span>
                <span>{displayDiscount}</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingTop: displayOriginal ? 8 : 0, borderTop: displayOriginal ? "1px solid #e2e8f0" : "none" }}>
              <span>Total Payable</span>
              <strong>{displayTotal}</strong>
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <ApplyCouponBox
              productType="course"
              productId={course?.id || course?.slug || courseSlugOrId}
              originalAmount={baseAmount}
              currency={activeCurrency}
              appliedCoupon={appliedCoupon}
              onApply={setAppliedCoupon}
              onRemove={() => setAppliedCoupon(null)}
              compact
            />
          </div>
        </div>

        <div className="lms-purchase-body">
          {panel === "loading" && (
            <div className="lms-center-state">
              <div className="lms-spinner" />
              <p>Preparing secure checkout...</p>
            </div>
          )}

          {panel === "account" && (
            <form onSubmit={handleCreateAccount} className="lms-form-grid">
              <div>
                <h3>Create your student account</h3>
                <p className="lms-muted">Join Jenovate and continue directly to course payment.</p>
              </div>
              {referralCode && <div className="lms-alert info">Referral applied: {referralCode}</div>}
              {formError && <div className="lms-alert error">{formError}</div>}

              <label className="lms-field">
                <span>Full Name *</span>
                <input
                  required
                  value={accountForm.name}
                  onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })}
                  placeholder="Enter your full name"
                />
              </label>
              <label className="lms-field">
                <span>Email *</span>
                <input
                  required
                  type="email"
                  value={accountForm.email}
                  onChange={(e) => setAccountForm({ ...accountForm, email: e.target.value })}
                  placeholder="you@example.com"
                />
              </label>
              <label className="lms-field">
                <span>Phone Number *</span>
                <input
                  required
                  value={accountForm.phone}
                  onChange={(e) => setAccountForm({ ...accountForm, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                />
              </label>
              <label className="lms-field">
                <span>Password * (min 8 chars)</span>
                <div className="lms-password-input">
                  <input
                    required
                    minLength={8}
                    type={showPwd ? "text" : "password"}
                    value={accountForm.password}
                    onChange={(e) => setAccountForm({ ...accountForm, password: e.target.value })}
                    placeholder="Create a password"
                  />
                  <button type="button" onClick={() => setShowPwd((v) => !v)} aria-label="Toggle password">
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>
              <label className="lms-field">
                <span>Confirm Password *</span>
                <input
                  required
                  minLength={8}
                  type={showPwd ? "text" : "password"}
                  value={accountForm.confirmPassword}
                  onChange={(e) => setAccountForm({ ...accountForm, confirmPassword: e.target.value })}
                  placeholder="Repeat password"
                />
              </label>

              <button type="submit" className="lms-btn-primary" disabled={busy}>
                {busy ? "Creating account..." : "Create Account & Continue"}
                <ArrowRight size={16} />
              </button>
              <button type="button" className="lms-btn-link" onClick={() => { setFormError(""); setPanel("login"); }}>
                Already have an account? Login
              </button>
            </form>
          )}

          {panel === "login" && (
            <form onSubmit={handleLoginSubmit} className="lms-form-grid">
              <div>
                <h3>Login to continue checkout</h3>
                <p className="lms-muted">Your selected course stays ready after login.</p>
              </div>
              {formError && <div className="lms-alert error">{formError}</div>}

              <label className="lms-field">
                <span>Email *</span>
                <input
                  required
                  type="email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  placeholder="you@example.com"
                />
              </label>
              <label className="lms-field">
                <span>Password *</span>
                <div className="lms-password-input">
                  <input
                    required
                    type={showPwd ? "text" : "password"}
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    placeholder="Enter password"
                  />
                  <button type="button" onClick={() => setShowPwd((v) => !v)} aria-label="Toggle password">
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>

              <button type="submit" className="lms-btn-primary" disabled={busy}>
                {busy ? "Signing in..." : "Login & Pay"}
                <Lock size={15} />
              </button>
              <button type="button" className="lms-btn-link" onClick={() => { setFormError(""); setPanel("account"); }}>
                Create a new student account
              </button>
            </form>
          )}

          {panel === "status" && (
            <div className={`lms-purchase-status tone-${statusInfo.tone}`}>
              <div className="lms-status-icon">
                {statusInfo.tone === "success" || statusInfo.tone === "owned" ? (
                  <CheckCircle2 size={34} />
                ) : statusInfo.tone === "reserve" ? (
                  <ShieldCheck size={34} />
                ) : statusInfo.tone === "failed" || statusInfo.tone === "cancelled" ? (
                  <XCircle size={34} />
                ) : (
                  <div className="lms-spinner" />
                )}
              </div>
              <h3>{statusInfo.title}</h3>
              <p>{statusInfo.message}</p>

              {statusInfo.tone === "reserve" && (
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, margin: "10px 0 6px" }}>
                  {["UPI", "Credit / Debit Cards", "Net Banking", "Wallets"].map((method) => (
                    <span
                      key={method}
                      style={{
                        fontSize: 11.5,
                        fontWeight: 700,
                        padding: "5px 10px",
                        borderRadius: 999,
                        background: "#eef4ff",
                        color: "#1e3a8a",
                        border: "1px solid #d4e2f7",
                      }}
                    >
                      {method}
                    </span>
                  ))}
                </div>
              )}

              {statusInfo.order && (
                <dl className="lms-status-dl">
                  <div>
                    <dt>Order ID</dt>
                    <dd>{statusInfo.order.provider_order_id || statusInfo.order.id || "-"}</dd>
                  </div>
                  <div>
                    <dt>Amount</dt>
                    <dd>{formatMoney(statusInfo.order.amount ?? amount)}</dd>
                  </div>
                  <div>
                    <dt>Status</dt>
                    <dd>{statusInfo.order.status || statusInfo.tone}</dd>
                  </div>
                </dl>
              )}

              <div className="lms-status-actions">
                {(statusInfo.tone === "success" || statusInfo.tone === "owned") && (
                  <button
                    type="button"
                    className="lms-btn-primary"
                    onClick={() => {
                      onClose?.();
                      const cid = course?.id || statusInfo.order?.course_id;
                      navigate(cid ? `/lms/student/learn?course=${encodeURIComponent(cid)}` : "/lms/student/courses");
                    }}
                  >
                    Start Learning <ArrowRight size={16} />
                  </button>
                )}
                {statusInfo.tone === "reserve" && (
                  <a
                    href={reserveWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lms-btn-primary"
                    style={{ background: "#1fa855", borderColor: "#1fa855", textDecoration: "none" }}
                  >
                    Reserve Seat &amp; Pay ({displayTotal}) <ArrowRight size={16} />
                  </a>
                )}
                {(statusInfo.tone === "failed" || statusInfo.tone === "cancelled" || statusInfo.tone === "reserve") && (
                  <button type="button" className={statusInfo.tone === "reserve" ? "lms-btn-secondary" : "lms-btn-primary"} onClick={() => startCheckoutOrder(course)} disabled={busy}>
                    Try Again
                  </button>
                )}
                {statusInfo.tone === "processing" && statusInfo.order?.id && (
                  <button
                    type="button"
                    className="lms-btn-secondary"
                    onClick={() => pollVerifyOrder(statusInfo.order.id)}
                  >
                    Check Payment Status
                  </button>
                )}
                <button type="button" className="lms-btn-link" onClick={onClose}>
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
