import React, { useEffect, useRef, useState } from "react";
import {
  Bell,
  ChevronDown,
  Coins,
  Flame,
  Lock,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Search,
  Settings,
  X,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import JenovateLogo from "../../components/JenovateLogo.jsx";
import "../styles/role-portal.css";
import { useLmsAuth } from "../context/LmsAuthContext.jsx";
import { DEFAULT_PASSWORDS, MUST_CHANGE_PWD_KEY, updatePassword } from "../services/authService.js";
import { initialsFor } from "../services/portalUtils.js";

export default function LmsPortalLayout({
  portalLabel,
  navItems,
  activeView,
  onSelectView,
  pageTitle,
  onRefresh,
  refreshing = false,
  searchQuery,
  onSearchChange,
  searchPlaceholder = "Quick search...",
  notifications = [],
  headerActions,
  children,
}) {
  const { user, signOut } = useLmsAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mustChangePwd, setMustChangePwd] = useState(() => {
    try {
      return sessionStorage.getItem(MUST_CHANGE_PWD_KEY) === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      if (sessionStorage.getItem(MUST_CHANGE_PWD_KEY) === "1") {
        setMustChangePwd(true);
      }
    } catch {
      // Ignore storage access errors.
    }
  }, [user?.id, user?.email]);
  const [pwdChange, setPwdChange] = useState({ next: "", confirm: "" });
  const [pwdError, setPwdError] = useState("");
  const [pwdBusy, setPwdBusy] = useState(false);
  const dropdownRef = useRef(null);

  async function handleForcePasswordSubmit(e) {
    e.preventDefault();
    setPwdError("");
    const next = pwdChange.next.trim();
    if (next.length < 8) {
      setPwdError("New password must be at least 8 characters long.");
      return;
    }
    if (DEFAULT_PASSWORDS.has(next.toLowerCase())) {
      setPwdError("Please choose a stronger password — you cannot reuse the default password.");
      return;
    }
    if (next !== pwdChange.confirm.trim()) {
      setPwdError("Passwords do not match.");
      return;
    }
    setPwdBusy(true);
    try {
      await updatePassword(next);
      setMustChangePwd(false);
      setPwdChange({ next: "", confirm: "" });
    } catch (err) {
      setPwdError(err?.message || "Unable to update password. Please try again.");
    } finally {
      setPwdBusy(false);
    }
  }

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 1024px)");
    function resetCollapsed(event) {
      if (event.matches) setCollapsed(false);
    }
    resetCollapsed(mobile);
    mobile.addEventListener("change", resetCollapsed);
    return () => mobile.removeEventListener("change", resetCollapsed);
  }, []);

  useEffect(() => {
    function handleOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpen(false);
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  async function handleLogout() {
    await signOut();
    navigate("/lms/login", { replace: true });
  }

  function handleNavClick(id) {
    onSelectView(id);
    setSidebarOpen(false);
  }

  return (
    <div className={`lms-shell lms-shell-${portalLabel.toLowerCase()} lms-view-${activeView} ${collapsed ? "is-collapsed" : ""}`}>
      {sidebarOpen && (
        <button
          type="button"
          className="lms-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      <aside className={`lms-sidebar ${sidebarOpen ? "is-open" : ""}`} aria-label={`${portalLabel} navigation`}>
        <div className="lms-sidebar-brand">
          <Link to="/" className="lms-brand-link" aria-label="Jenovate public site">
            <JenovateLogo style={{ height: collapsed ? "26px" : "32px" }} />
          </Link>
          <span className={`lms-role-pill role-${portalLabel.toLowerCase()}`}>{portalLabel}</span>
          <button
            type="button"
            className="lms-collapse-btn"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>
          <button
            type="button"
            className="lms-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        {portalLabel !== "Admin" && <div className="lms-sidebar-section-label">Menu</div>}
        <nav className="lms-sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <React.Fragment key={item.id}>
              {item.section && <div className="lms-sidebar-section-label">{item.section}</div>}
              <button
                type="button"
                className={`lms-nav-item ${active ? "is-active" : ""}`}
                aria-current={active ? "page" : undefined}
                onClick={() => handleNavClick(item.id)}
                title={collapsed ? item.label : undefined}
              >
                {Icon && (
                  <span className="lms-nav-icon">
                    <Icon size={17} />
                  </span>
                )}
                <span className="lms-nav-label">{item.label}</span>
                {item.badge ? <em className="lms-nav-badge">{item.badge}</em> : null}
              </button>
              </React.Fragment>
            );
          })}
        </nav>

        <div className="lms-sidebar-footer">
          <div className="lms-user-mini">
            <span className="lms-avatar">{initialsFor(user?.name || user?.email)}</span>
            <div className="lms-user-mini-copy">
              <strong>{user?.name || "Jenovate User"}</strong>
              <small>{user?.email}</small>
            </div>
          </div>
          <button type="button" className="lms-logout-btn" onClick={handleLogout} title="Sign out">
            <LogOut size={15} />
            <span className="lms-logout-label">Sign out</span>
          </button>
        </div>
      </aside>

      <div className="lms-main">
        <header className="lms-topbar">
          <div className="lms-topbar-left">
            <button
              type="button"
              className="lms-mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={19} />
            </button>
            <div>
              <div className="lms-breadcrumb">
                <span>Jenovate</span>
                <span>/</span>
                <span>{portalLabel}</span>
                <span>/</span>
                <span>{pageTitle}</span>
              </div>
              <h1>{pageTitle}</h1>
            </div>
          </div>

          <div className="lms-topbar-right" ref={dropdownRef}>
            {onSearchChange && (
              <div className="lms-topbar-search">
                <Search size={15} />
                <input
                  type="search"
                  value={searchQuery || ""}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                />
              </div>
            )}

            {user?.role === "student" && (
              <div className="lms-student-pills">
                <span className="lms-metric-pill coins" title="Jenovate Coins">
                  <Coins size={15} />
                  <strong>{Number(user.coins || 0).toLocaleString("en-IN")}</strong>
                </span>
                <span className="lms-metric-pill streak" title="Daily Streak">
                  <Flame size={15} />
                  <strong>{Number(user.streak_count || 0)}d</strong>
                </span>
              </div>
            )}

            {headerActions}

            <div className="lms-dropdown-wrap">
              <button
                type="button"
                className="lms-icon-btn"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell size={16} />
                {notifications.length > 0 && <span className="lms-notif-dot" />}
              </button>

              {notifOpen && (
                <div className="lms-dropdown-menu" role="menu">
                  <div style={{ padding: "6px 10px", fontSize: 11.5, fontWeight: 800, color: "#8992A5" }}>
                    RECENT UPDATES
                  </div>
                  {notifications.length ? (
                    notifications.slice(0, 4).map((n, idx) => (
                      <button
                        key={n.id || idx}
                        type="button"
                        className="lms-dropdown-item"
                        onClick={() => {
                          setNotifOpen(false);
                          if (n.view) onSelectView(n.view);
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 12.5, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis" }}>
                            {n.title}
                          </div>
                          <div style={{ fontSize: 11, color: "#8992A5" }}>{n.subtitle}</div>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div style={{ padding: "12px 10px", fontSize: 12.5, color: "#8992A5" }}>No new notifications</div>
                  )}
                </div>
              )}
            </div>

            {onRefresh && (
              <button
                type="button"
                className="lms-icon-btn"
                onClick={onRefresh}
                disabled={refreshing}
                aria-label="Refresh portal data"
                title="Refresh"
              >
                <RefreshCw size={15} className={refreshing ? "lms-spin" : ""} />
              </button>
            )}

            <div className="lms-dropdown-wrap">
              <button
                type="button"
                className="lms-profile-trigger"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                aria-expanded={profileOpen}
              >
                <span className="lms-avatar" style={{ width: 28, height: 28, fontSize: 11 }}>
                  {initialsFor(user?.name || user?.email)}
                </span>
                <ChevronDown size={14} />
              </button>

              {profileOpen && (
                <div className="lms-dropdown-menu" role="menu">
                  <div style={{ padding: "8px 10px", borderBottom: "1px solid #E9ECF3", marginBottom: 4 }}>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>{user?.name || "User"}</div>
                    <div style={{ fontSize: 11, color: "#8992A5", wordBreak: "break-all" }}>{user?.email}</div>
                  </div>
                  <button
                    type="button"
                    className="lms-dropdown-item"
                    onClick={() => {
                      setProfileOpen(false);
                      onSelectView("profile");
                    }}
                  >
                    <Settings size={14} /> Profile &amp; Settings
                  </button>
                  <button type="button" className="lms-dropdown-item danger" onClick={handleLogout}>
                    <LogOut size={14} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="lms-content">{children}</main>
      </div>

      {mustChangePwd && (
        <div
          className="lms-modal-backdrop"
          style={{ zIndex: 2000 }}
          role="dialog"
          aria-modal="true"
          aria-label="Change default password"
          onClick={() => setMustChangePwd(false)}
        >
          <div className="lms-force-pwd-modal" style={{ position: "relative" }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lms-modal-close"
              style={{ background: "#f1f5f9", color: "#0f172a" }}
              aria-label="Close"
              onClick={() => setMustChangePwd(false)}
            >
              <X size={16} />
            </button>
            <div className="lms-force-pwd-icon" aria-hidden="true">
              <Lock size={20} />
            </div>
            <h3>Change your default password</h3>
            <p>
              For your account security, we recommend setting a personal password. You can update it now or skip for this session.
            </p>
            <form onSubmit={handleForcePasswordSubmit} className="lms-form-grid" style={{ marginTop: 16 }}>
              {pwdError && (
                <div style={{ padding: "10px 12px", borderRadius: 8, background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", fontSize: 13 }}>
                  {pwdError}
                </div>
              )}
              <label className="lms-field">
                <span>New Password</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="At least 8 characters"
                  value={pwdChange.next}
                  onChange={(e) => setPwdChange((p) => ({ ...p, next: e.target.value }))}
                  autoFocus
                />
              </label>
              <label className="lms-field">
                <span>Confirm New Password</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="Re-enter new password"
                  value={pwdChange.confirm}
                  onChange={(e) => setPwdChange((p) => ({ ...p, confirm: e.target.value }))}
                />
              </label>
              <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                <button
                  type="submit"
                  className="lms-btn-primary"
                  disabled={pwdBusy}
                  style={{ flex: 1, justifyContent: "center" }}
                >
                  {pwdBusy ? "Saving..." : "Update Password"}
                </button>
                <button
                  type="button"
                  className="lms-btn-secondary"
                  onClick={() => setMustChangePwd(false)}
                  disabled={pwdBusy}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
