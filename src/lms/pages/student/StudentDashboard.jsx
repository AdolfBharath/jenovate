import React, { useState } from "react";
import {
  ArrowRight, BookOpen, CalendarDays, ChevronLeft, ChevronRight, ClipboardList,
  Compass, Flame, Gift, LifeBuoy, GraduationCap, Megaphone, MessagesSquare, ShoppingBag, Trophy, Users,
} from "lucide-react";
import portrait from "./student.webp";
import "./StudentDashboard.css";

const shortcuts = [
  ["courses", "My courses", BookOpen],
  ["catalog", "Explore", Compass],
  ["tasks", "Tasks", ClipboardList],
  ["support", "Support", LifeBuoy],
  ["referral", "Invite", Gift],
  ["shop", "Rewards", ShoppingBag],
  ["leaderboard", "Rankings", Trophy],
];

function dueDay(value) {
  if (!value) return null;
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? value + "T00:00:00" : value);
  return Number.isNaN(date.getTime()) ? null : date.toDateString();
}

function Planner({ pending, navigate }) {
  const today = new Date();
  const [selected, setSelected] = useState(today);
  const year = selected.getFullYear();
  const month = selected.getMonth();
  const offset = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const deadlines = new Map();
  for (const task of pending) {
    const key = dueDay(task.due_date);
    if (!key) continue;
    if (!deadlines.has(key)) deadlines.set(key, []);
    deadlines.get(key).push(task);
  }
  const tasks = deadlines.get(selected.toDateString()) || [];
  return (
    <section className="jd-panel">
      <div className="jd-line"><h3>Calendar</h3><button onClick={() => setSelected(today)}>Today</button></div>
      <div className="jd-line jd-month">
        <button aria-label="Previous month" onClick={() => setSelected(new Date(year, month - 1, 1))}><ChevronLeft size={17}/></button>
        <strong aria-live="polite">{selected.toLocaleDateString("en", { month: "long", year: "numeric" })}</strong>
        <button aria-label="Next month" onClick={() => setSelected(new Date(year, month + 1, 1))}><ChevronRight size={17}/></button>
      </div>
      <div className="jd-calendar">
        {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(day => <small key={day}>{day}</small>)}
        {Array.from({ length: days }, (_, i) => {
          const date = new Date(year, month, i + 1);
          const key = date.toDateString();
          const count = deadlines.get(key)?.length || 0;
          return <button key={key} style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
            aria-label={key + ", " + count + " tasks due"} aria-pressed={i + 1 === selected.getDate()}
            aria-current={key === today.toDateString() ? "date" : undefined}
            title={count ? count + " due" : undefined} className={count ? "has-task" : ""} onClick={() => setSelected(date)}>{i + 1}</button>;
        })}
      </div>
      <div className="jd-line jd-divider" aria-live="polite"><h3>Due {selected.toDateString() === today.toDateString() ? "today" : selected.toLocaleDateString("en", {month:"short",day:"numeric"})}</h3>
        <button onClick={() => navigate("tasks")}>All tasks →</button></div>
      {tasks.length ? tasks.map(task => <button key={task.id} className="jd-row" onClick={() => navigate("tasks")}><ClipboardList size={17}/>{task.title}</button>)
        : <p className="jd-row"><CalendarDays size={18}/>No assignments due.</p>}
    </section>
  );
}

export default function StudentDashboard({ user, navigate, courseCount, progress, lessons, completed, pending, submitted, passed, attempts, announcements, children }) {
  const now = new Date();
  const greeting = now.getHours() < 12 ? "morning" : now.getHours() < 17 ? "afternoon" : "evening";
  const streak = Number(user?.streak_count || 0);
  const weekday = (now.getDay() + 6) % 7;
  const stats = [
    ["Enrolled courses", courseCount, "My courses", BookOpen, "courses"],
    ["Learning progress", progress + "%", completed + " of " + lessons + " lessons", GraduationCap, courseCount ? "learn" : "catalog"],
    ["Pending tasks", pending.length, submitted + " submitted", ClipboardList, "tasks"],
    ["Quizzes passed", passed, attempts + " attempts", Trophy, "courses"],
  ];
  return (
    <div className="jd">
      <div className="jd-grid">
        <div className="jd-stack">
          <div className="jd-top">
            <section className="jd-hero">
              <img src={portrait} alt=""/>
              <div>
                <span className="jd-date">
                  <CalendarDays size={14} />
                  {now.toLocaleDateString("en", { weekday: "long", month: "short", day: "numeric" })}
                </span>
                <h2>Good {greeting}, {user?.name?.trim().split(/\s+/)[0] || "Student"}! 👋</h2>
                <p>{pending.length ? "You have " + pending.length + (pending.length === 1 ? " task" : " tasks") + " left to submit." : courseCount ? "You're all caught up on assignments." : "Choose your first course to start learning."}</p>
                <button onClick={() => navigate(courseCount ? "learn" : "catalog")}>{courseCount ? "Go to lessons" : "Explore courses"} <ArrowRight size={16}/></button>
              </div>
            </section>
            <div className="jd-actions">
              <button onClick={() => navigate("questions")}><MessagesSquare/><strong>Ask a question</strong><span>Open discussions →</span></button>
              <button onClick={() => navigate("batch")}><Users/><strong>My batch</strong><span>Join the chat →</span></button>
            </div>
          </div>
          <div className="jd-stats">
            {stats.map(([label,value,hint,Icon,view]) => <button key={label} onClick={() => navigate(view)}>
              <Icon size={20}/>{label}<strong>{value}</strong><span>{hint}</span>
            </button>)}
          </div>
          <section className="jd-panel"><h3>Quick links</h3>
            <div className="jd-links">{shortcuts.map(([view,label,Icon]) => <button key={view} onClick={() => navigate(view)}><span><Icon size={20}/></span>{label}</button>)}</div>
          </section>
          {children}
        </div>
        <aside className="jd-stack">
          <Planner pending={pending} navigate={navigate}/>
          <section className="jd-panel">
            <div className="jd-line"><h3>Learning streak</h3><strong className="jd-fire"><Flame size={17}/>{streak} {streak === 1 ? "day" : "days"}</strong></div>
            <div className="jd-week">{["Mo","Tu","We","Th","Fr","Sa","Su"].map((day,i) =>
              <span key={day} className={i <= weekday && i > weekday - streak ? "jd-fire" : ""}><Flame size={16}/>{day}</span>)}</div>
            <small>Log in daily to earn 10 coins.</small>
          </section>
          <section className="jd-panel">
            <div className="jd-line"><h3>Announcements</h3><button onClick={() => navigate("announcements")}>View all</button></div>
            {announcements.length ? announcements.slice(0,3).map(item => <button key={item.id} className="jd-row" onClick={() => navigate("announcements")}><Megaphone size={16}/>{item.title || "Announcement"}</button>) : <p className="jd-row"><Megaphone size={18}/>No new announcements.</p>}
          </section>
        </aside>
      </div>
    </div>
  );
}
