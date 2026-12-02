import React, { useState } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import JenovateLogo from "../../../components/JenovateLogo.jsx";
import { LmsAlert } from "../../components/LmsSharedUI.jsx";
import { resetPasswordForEmail, signOut, updatePassword } from "../../services/authService.js";

export default function LmsResetPasswordPage() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const isRecoveryFlow = pathname.includes("reset-password") || hash.includes("type=recovery");

  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleRequestReset(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      await resetPasswordForEmail(email);
      setSuccess("Password reset link sent! Please check your email inbox.");
    } catch (err) {
      setError(err?.message || "Unable to send reset email.");
    } finally {
      setBusy(false);
    }
  }

  async function handleUpdatePassword(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setBusy(true);
    try {
      await updatePassword(newPassword);
      setSuccess("Password updated! Redirecting to login...");
      await signOut();
      window.setTimeout(() => navigate("/lms/login?reset=success", { replace: true }), 900);
    } catch (err) {
      setError(err?.message || "Unable to update password. Please open the reset link again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="lms-auth-page">
      <aside className="lms-auth-aside">
        <div>
          <Link to="/">
            <JenovateLogo variant="badge" style={{ height: "38px" }} />
          </Link>
        </div>
        <div className="lms-auth-aside-copy">
          <span className="lms-auth-pill">
            <ShieldCheck size={13} /> ACCOUNT RECOVERY
          </span>
          <h2>Account Security &amp; Recovery.</h2>
          <p>Reset your password securely using Supabase Auth verification and return to your Jenovate LMS portal.</p>
        </div>
        <small style={{ color: "rgba(255,255,255,0.68)" }}>Jenosphere Digital Learning LLP</small>
      </aside>

      <main className="lms-auth-main">
        <div className="lms-auth-box">
          <div className="lms-auth-header">
            <Link to="/">
              <JenovateLogo style={{ height: "34px" }} />
            </Link>
            <div className="lms-auth-role-tags">
              <span>Security</span>
            </div>
          </div>
          <h1>{isRecoveryFlow ? "Set New Password" : "Forgot Password"}</h1>
          <p>
            {isRecoveryFlow
              ? "Create a secure new password (at least 8 characters)."
              : "Enter your registered email to receive a password reset link."}
          </p>

          {error && <LmsAlert tone="error" message={error} />}
          {success && <LmsAlert tone="success" message={success} />}

          {isRecoveryFlow ? (
            <form onSubmit={handleUpdatePassword} className="lms-form-grid" style={{ marginTop: "14px" }}>
              <label className="lms-field">
                <span>New Password *</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                />
              </label>
              <label className="lms-field">
                <span>Confirm Password *</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                />
              </label>
              <button type="submit" className="lms-btn-primary" disabled={busy}>
                {busy ? "Updating..." : "Update Password"}
                <ArrowRight size={16} />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRequestReset} className="lms-form-grid" style={{ marginTop: "14px" }}>
              <label className="lms-field">
                <span>Registered Email *</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </label>
              <button type="submit" className="lms-btn-primary" disabled={busy}>
                {busy ? "Sending Link..." : "Send Reset Link"}
                <ArrowRight size={16} />
              </button>
            </form>
          )}

          <p style={{ margin: "18px 0 0", fontSize: "13px", textAlign: "center" }}>
            <Link to="/lms/login" style={{ color: "#086bd8", fontWeight: 700 }}>
              Back to Login
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
