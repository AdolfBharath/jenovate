import React, { useState } from "react";
import { ArrowRight, BookOpen, Eye, EyeOff, Sparkles, Trophy, Users } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import JenovateLogo from "../../../components/JenovateLogo.jsx";
import { LmsAlert } from "../../components/LmsSharedUI.jsx";
import { useLmsAuth } from "../../context/LmsAuthContext.jsx";

export default function LmsRegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signUp } = useLmsAuth();
  const referralCode = searchParams.get("ref") || searchParams.get("referral") || "";

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [showPwd, setShowPwd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setBusy(true);
    try {
      await signUp({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        referralSource: referralCode,
      });
      navigate("/lms/student", { replace: true });
    } catch (err) {
      setError(err?.message || "Unable to create student account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="lms-auth-page">
      <aside className="lms-auth-aside">
        <div>
          <Link to="/" aria-label="Jenovate Home">
            <JenovateLogo variant="badge" style={{ height: "38px" }} />
          </Link>
        </div>
        <div className="lms-auth-aside-copy">
          <span className="lms-auth-pill">
            <Sparkles size={13} /> STUDENT ONBOARDING
          </span>
          <h2>Start building skills that move you forward.</h2>
          <p>
            Create your student account to explore courses, join live mentor-led batches, track streaks, and earn rewards.
          </p>
          <div className="lms-auth-features">
            <div className="lms-auth-feature-item">
              <span><BookOpen size={16} /></span>
              <div>Guided Courses &amp; Real-World Projects</div>
            </div>
            <div className="lms-auth-feature-item">
              <span><Users size={16} /></span>
              <div>Direct Mentor Support &amp; Cohort Discussions</div>
            </div>
            <div className="lms-auth-feature-item">
              <span><Trophy size={16} /></span>
              <div>Earn Coins, Streaks &amp; Referral Rewards</div>
            </div>
          </div>
        </div>
        <small style={{ color: "rgba(255,255,255,0.68)" }}>
          Jenosphere Digital Learning LLP · Bengaluru, India
        </small>
      </aside>

      <main className="lms-auth-main">
        <div className="lms-auth-box">
          <div className="lms-auth-header">
            <Link to="/" aria-label="Jenovate Home">
              <JenovateLogo style={{ height: "34px" }} />
            </Link>
            <div className="lms-auth-role-tags">
              <span>Student Signup</span>
            </div>
          </div>
          <h1>Create Student Account</h1>
          <p>Register to access the Jenovate Student LMS.</p>

          <form onSubmit={handleSubmit} className="lms-form-grid">
            {referralCode && <LmsAlert tone="info" message={`Referral code applied: ${referralCode}`} />}
            {error && <LmsAlert tone="error" message={error} />}

            <label className="lms-field">
              <span>Full Name *</span>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Enter your full name"
              />
            </label>

            <label className="lms-field">
              <span>Email *</span>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
              />
            </label>

            <label className="lms-field">
              <span>Phone Number *</span>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
              />
            </label>

            <label className="lms-field">
              <span>Password *</span>
              <div className="lms-password-input">
                <input
                  required
                  minLength={8}
                  type={showPwd ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="At least 8 characters"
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
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Repeat password"
              />
            </label>

            <button type="submit" className="lms-btn-primary" disabled={busy}>
              {busy ? "Creating Account..." : "Create Account"}
              <ArrowRight size={16} />
            </button>

            <p style={{ margin: "6px 0 0", fontSize: "13px", textAlign: "center", color: "#647892" }}>
              Already registered?{" "}
              <Link to="/lms/login" style={{ color: "#086bd8", fontWeight: 700 }}>
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}
