import React, { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Megaphone,
} from "lucide-react";
import "../pages/student/StudentDashboard.css";

function dueDay(value) {
  if (!value) return null;
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);
  return Number.isNaN(date.getTime()) ? null : date.toDateString();
}

function RoleCalendar({ tasks = [], navigate, allLabel = "All tasks", targetView = "tasks" }) {
  const today = new Date();
  const [selected, setSelected] = useState(today);
  const year = selected.getFullYear();
  const month = selected.getMonth();
  const offset = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const deadlines = new Map();
  for (const task of tasks) {
    const key = dueDay(task.due_date || task.created_at);
    if (!key) continue;
    if (!deadlines.has(key)) deadlines.set(key, []);
    deadlines.get(key).push(task);
  }
  const items = deadlines.get(selected.toDateString()) || [];

  return (
    <section className="jd-panel">
      <div className="jd-line">
        <h3>Calendar</h3>
        <button type="button" onClick={() => setSelected(today)}>Today</button>
      </div>
      <div className="jd-line jd-month">
        <button type="button" aria-label="Previous month" onClick={() => setSelected(new Date(year, month - 1, 1))}>
          <ChevronLeft size={17} />
        </button>
        <strong aria-live="polite">{selected.toLocaleDateString("en", { month: "long", year: "numeric" })}</strong>
        <button type="button" aria-label="Next month" onClick={() => setSelected(new Date(year, month + 1, 1))}>
          <ChevronRight size={17} />
        </button>
      </div>
      <div className="jd-calendar">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <small key={day}>{day}</small>)}
        {Array.from({ length: days }, (_, i) => {
          const date = new Date(year, month, i + 1);
          const key = date.toDateString();
          const count = deadlines.get(key)?.length || 0;
          return (
            <button
              key={key}
              type="button"
              style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
              aria-label={`${key}, ${count} items`}
              aria-pressed={i + 1 === selected.getDate()}
              aria-current={key === today.toDateString() ? "date" : undefined}
              title={count ? `${count} scheduled` : undefined}
              className={count ? "has-task" : ""}
              onClick={() => setSelected(date)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <div className="jd-line jd-divider" aria-live="polite">
        <h3>{selected.toDateString() === today.toDateString() ? "Today" : selected.toLocaleDateString("en", { month: "short", day: "numeric" })}</h3>
        <button type="button" onClick={() => navigate(targetView)}>{allLabel} →</button>
      </div>
      {items.length ? (
        items.slice(0, 4).map((item) => (
          <button key={item.id} type="button" className="jd-row" onClick={() => navigate(targetView)}>
            <ClipboardList size={16} /> {item.title || "Task"}
          </button>
        ))
      ) : (
        <p className="jd-row"><CalendarDays size={16} /> No deadlines scheduled.</p>
      )}
    </section>
  );
}

/**
 * Shared overview dashboard inspired by StudentDashboard (`jd-*` layout).
 * Used for both Admin and Mentor portals so all 3 roles share one cohesive design language.
 */
export default function RoleOverviewDashboard({
  badgeLabel = "WORKSPACE",
  greetingName = "Team",
  subtitle = "",
  primaryCtaLabel = "Open workspace",
  primaryCtaView = "dashboard",
  sideActions = [],
  stats = [],
  shortcuts = [],
  tasks = [],
  announcements = [],
  highlightCard = null,
  navigate,
  children,
}) {
  const now = new Date();
  const greeting = now.getHours() < 12 ? "morning" : now.getHours() < 17 ? "afternoon" : "evening";

  return (
    <div className="jd">
      <div className="jd-grid">
        <div className="jd-stack">
          <div className="jd-top">
            <section
              className="jd-hero"
              style={{
                padding: "24px 26px",
                minHeight: 196,
              }}
            >
              <div>
                <span className="jd-date">
                  <CalendarDays size={14} />
                  {badgeLabel} · {now.toLocaleDateString("en", { weekday: "long", month: "short", day: "numeric" })}
                </span>
                <h2>Good {greeting}, {String(greetingName || "Team").trim().split(/\s+/)[0]}! 👋</h2>
                <p>{subtitle}</p>
                <button type="button" onClick={() => navigate(primaryCtaView)}>
                  {primaryCtaLabel} <ArrowRight size={16} />
                </button>
              </div>
            </section>

            <div className="jd-actions">
              {sideActions.map(([view, title, hint, Icon]) => (
                <button key={title} type="button" onClick={() => navigate(view)}>
                  <Icon size={20} />
                  <strong>{title}</strong>
                  <span>{hint}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="jd-stats">
            {stats.map(([label, value, hint, Icon, view]) => (
              <button key={label} type="button" onClick={() => navigate(view)}>
                <Icon size={20} />
                {label}
                <strong>{value}</strong>
                <span>{hint}</span>
              </button>
            ))}
          </div>

          {shortcuts.length > 0 && (
            <section className="jd-panel">
              <h3>Quick links</h3>
              <div className="jd-links">
                {shortcuts.map(([view, label, Icon]) => (
                  <button key={view} type="button" onClick={() => navigate(view)}>
                    <span><Icon size={20} /></span>
                    {label}
                  </button>
                ))}
              </div>
            </section>
          )}

          {children}
        </div>

        <aside className="jd-stack">
          <RoleCalendar tasks={tasks} navigate={navigate} />
          {highlightCard}
          <section className="jd-panel">
            <div className="jd-line">
              <h3>Announcements</h3>
              <button type="button" onClick={() => navigate("announcements")}>View all</button>
            </div>
            {announcements.length ? (
              announcements.slice(0, 3).map((item) => (
                <button key={item.id} type="button" className="jd-row" onClick={() => navigate("announcements")}>
                  <Megaphone size={16} /> {item.title || "Announcement"}
                </button>
              ))
            ) : (
              <p className="jd-row"><Megaphone size={16} /> No new announcements.</p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
