import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import JenovateLogo from "../../../components/JenovateLogo.jsx";
import { LmsAlert } from "../../components/LmsSharedUI.jsx";
import { useLmsAuth } from "../../context/LmsAuthContext.jsx";
import { resetPasswordForEmail, routeForRole } from "../../services/authService.js";
import "./LmsLoginPage.css";

const REMEMBER_EMAIL_KEY = "jenovate_remember_email";

export default function LmsLoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, loading, signIn } = useLmsAuth();

  const [email, setEmail] = useState(() => {
    try {
      return window.localStorage.getItem(REMEMBER_EMAIL_KEY) || "";
    } catch {
      return "";
    }
  });
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return Boolean(window.localStorage.getItem(REMEMBER_EMAIL_KEY));
    } catch {
      return false;
    }
  });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState(
    searchParams.get("reset") === "success" ? "Password updated. Please log in with your new password." : ""
  );

  useEffect(() => {
    if (!loading && user) {
      const next = searchParams.get("next");
      const roleRoute = routeForRole(user);
      const requestedRoute = next ? `/lms/${next}` : "";
      navigate(requestedRoute && requestedRoute === roleRoute ? requestedRoute : roleRoute, { replace: true });
    }
  }, [loading, user, navigate, searchParams]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setInfo("");
    setBusy(true);
    try {
      try {
        if (rememberMe && email.trim()) {
          window.localStorage.setItem(REMEMBER_EMAIL_KEY, email.trim());
        } else {
          window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
      } catch {
        // Ignore storage errors in restricted browsing modes.
      }

      const profile = await signIn(email, password);
      const next = searchParams.get("next");
      const roleRoute = routeForRole(profile);
      const requestedRoute = next ? `/lms/${next}` : "";
      navigate(requestedRoute && requestedRoute === roleRoute ? requestedRoute : roleRoute, { replace: true });
    } catch (err) {
      setError(err?.message || "Login failed. Please check your credentials.");
    } finally {
      setBusy(false);
    }
  }

  async function handleForgotPassword(e) {
    e.preventDefault();
    setError("");
    setInfo("");
    if (!email.trim()) {
      setError("Enter your email address first, then click Forgot password.");
      return;
    }
    setBusy(true);
    try {
      await resetPasswordForEmail(email.trim());
      setInfo("Password reset link sent. Please check your email inbox.");
    } catch (err) {
      setError(err?.message || "Unable to send password reset email.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="prism-login-shell">
      {/* Kinetic Aurora & Glass Spheres */}
      <div className="prism-backdrop-objects" aria-hidden="true">
        <span className="prism-aurora-blob prism-aurora-1" />
        <span className="prism-aurora-blob prism-aurora-2" />
        <span className="prism-aurora-blob prism-aurora-3" />
        <span className="prism-sphere prism-sphere-tr" />
        <span className="prism-sphere prism-sphere-bl" />
        <span className="prism-sphere prism-sphere-br" />
      </div>

      <div className="prism-login-wrap">
        <header className="prism-topbar">
          <Link to="/" className="prism-brand-link" aria-label="Jenovate Home">
            <JenovateLogo style={{ height: "38px" }} />
          </Link>
          <Link to="/" className="prism-back-pill">
            <ArrowLeft size={14} />
            <span>Back to website</span>
          </Link>
        </header>

        <div className="prism-login-grid">
          {/* Left Editorial Section */}
          <section className="prism-editorial" aria-label="Jenovate LMS introduction">
            <span className="prism-kicker">
              <Sparkles size={13} /> Built for Gen Z · Designed for Growth
            </span>

            <h2 className="prism-editorial-title">
              Your Future
              <span>Starts Here.</span>
            </h2>

            <p className="prism-editorial-sub">
              Learn. Build. Grow. Let&apos;s land your dream job together.
            </p>

            <div className="prism-stats-glass">
              <div>
                <strong>780+</strong>
                <span>Learners</span>
              </div>
              <i aria-hidden="true" />
              <div>
                <strong>24+</strong>
                <span>Programs</span>
              </div>
              <i aria-hidden="true" />
              <div>
                <strong>120+</strong>
                <span>Mentors</span>
              </div>
            </div>
          </section>

          {/* Right Frosted Glass Login Card */}
          <main className="prism-card">
            <div className="prism-card-head">
              <h1>Welcome Back</h1>
              <p>Sign in to your Student, Mentor, or Admin workspace.</p>
            </div>

            <form onSubmit={handleSubmit} className="prism-form">
              {error && <LmsAlert tone="error" message={error} />}
              {info && <LmsAlert tone="success" message={info} />}

              <div className="prism-field">
                <label htmlFor="prism-email">Email</label>
                <div className="prism-input-wrap">
                  <span className="prism-input-icon" aria-hidden="true">
                    <Mail size={16} />
                  </span>
                  <input
                    id="prism-email"
                    type="email"
                    required
                    autoComplete="email"
                    className="prism-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@jenovate.com"
                  />
                </div>
              </div>

              <div className="prism-field">
                <label htmlFor="prism-password">Password</label>
                <div className="prism-input-wrap">
                  <span className="prism-input-icon" aria-hidden="true">
                    <Lock size={16} />
                  </span>
                  <input
                    id="prism-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    className="prism-input has-toggle"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    className="prism-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div className="prism-row-options">
                <label className="prism-remember" htmlFor="prism-remember-me">
                  <input
                    id="prism-remember-me"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>

                <button type="button" className="prism-forgot-btn" onClick={handleForgotPassword}>
                  Forgot password?
                </button>
              </div>

              <button type="submit" className="prism-submit-btn" disabled={busy}>
                <span>{busy ? "Signing in..." : "Sign In"}</span>
                <ArrowRight size={17} />
              </button>

              <p className="prism-register-note">
                Don&apos;t have an account?{" "}
                <Link to="/lms/register">Register now</Link>
              </p>
            </form>
          </main>
        </div>
      </div>
    </div>
  );
}
