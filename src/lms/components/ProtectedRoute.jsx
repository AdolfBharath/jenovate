import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useLmsAuth } from "../context/LmsAuthContext.jsx";
import { normalizeRole } from "../services/authService.js";
import { LmsLoadingState } from "./LmsSharedUI.jsx";

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useLmsAuth();
  const location = useLocation();

  if (loading) {
    return <LmsLoadingState fullScreen label="Verifying your Jenovate LMS session..." />;
  }

  if (!user) {
    const requested = allowedRoles?.[0] || "student";
    return <Navigate to={`/lms/login?next=${requested}`} state={{ from: location }} replace />;
  }

  const currentRole = normalizeRole(user.role);
  if (allowedRoles && !allowedRoles.includes(currentRole)) {
    return <Navigate to="/lms/unauthorized" replace />;
  }

  return children;
}
