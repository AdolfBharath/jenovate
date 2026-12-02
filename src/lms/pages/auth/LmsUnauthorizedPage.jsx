import React from "react";
import { ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";
import JenovateLogo from "../../../components/JenovateLogo.jsx";
import { useLmsAuth } from "../../context/LmsAuthContext.jsx";
import { routeForRole } from "../../services/authService.js";

export default function LmsUnauthorizedPage() {
  const { user, signOut } = useLmsAuth();

  return (
    <div className="lms-auth-main" style={{ minHeight: "100vh", background: "#f8fafd" }}>
      <div className="lms-auth-box" style={{ textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "18px" }}>
          <JenovateLogo style={{ height: "36px" }} />
        </div>
        <div className="lms-empty-icon" style={{ margin: "0 auto 12px", background: "#fef2f2", color: "#dc2626" }}>
          <ShieldAlert size={24} />
        </div>
        <h1>Access Restricted</h1>
        <p>You do not have permission to view this portal with your current account role.</p>

        <div style={{ display: "grid", gap: "10px" }}>
          {user ? (
            <Link to={routeForRole(user)} className="lms-btn-primary">
              Go to My Portal
            </Link>
          ) : (
            <Link to="/lms/login" className="lms-btn-primary">
              Sign In
            </Link>
          )}
          {user && (
            <button type="button" className="lms-btn-secondary" onClick={signOut}>
              Sign Out &amp; Switch Account
            </button>
          )}
          <Link to="/" className="lms-btn-link">
            Return to Jenovate Home
          </Link>
        </div>
      </div>
    </div>
  );
}
