import React, { useEffect, useState } from "react";
import { CalendarDays, Plus, Video } from "lucide-react";
import { LmsAlert, LmsBadge, LmsCard, LmsEmptyState, LmsModal } from "../../components/LmsSharedUI.jsx";
import { formatDateTime, safeSelect, sameId } from "../../services/portalUtils.js";
import { getLmsPlatformClient } from "../../services/supabaseClient.js";

export default function MentorLiveSessionsPage({ user, assignedBatches = [], assignedCourses = [], scopedStudents = [] }) {
  const [sessions, setSessions] = useState([]);
  const [attendanceModal, setAttendanceModal] = useState(null);
  const [attendanceMap, setAttendanceMap] = useState({});
  const [form, setForm] = useState({
    title: "",
    description: "",
    batch_id: "",
    course_id: "",
    meeting_url: "",
    scheduled_at: "",
    duration_minutes: 60,
  });
  const [alert, setAlert] = useState({ tone: "info", message: "" });
  const [busy, setBusy] = useState(false);

  async function loadSessions() {
    const rows = await safeSelect(getLmsPlatformClient(), "live_sessions", "*", { order: "scheduled_at", limit: 100 });
    setSessions(rows);
  }

  useEffect(() => {
    loadSessions();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!/^https?:\/\//i.test(form.meeting_url.trim())) {
      setAlert({ tone: "error", message: "Enter a valid https:// meeting URL." });
      return;
    }
    setBusy(true);
    try {
      const { error } = await getLmsPlatformClient().from("live_sessions").insert({
        title: form.title.trim(),
        description: form.description.trim(),
        batch_id: form.batch_id || null,
        course_id: form.course_id || null,
        mentor_id: user.id,
        meeting_url: form.meeting_url.trim(),
        scheduled_at: new Date(form.scheduled_at).toISOString(),
        duration_minutes: Number(form.duration_minutes || 60),
        status: "scheduled",
      });
      if (error) throw error;
      setAlert({ tone: "success", message: "Live session scheduled." });
      setForm({ title: "", description: "", batch_id: "", course_id: "", meeting_url: "", scheduled_at: "", duration_minutes: 60 });
      await loadSessions();
    } catch (err) {
      setAlert({ tone: "error", message: err?.message || "Apply 20261226_security_rls_and_modules.sql to enable live_sessions." });
    } finally {
      setBusy(false);
    }
  }

  async function openAttendance(session) {
    setAttendanceModal(session);
    const rows = await safeSelect(getLmsPlatformClient(), "session_attendance", "*", { limit: 200 });
    const nextMap = {};
    for (const r of rows.filter((x) => sameId(x.session_id, session.id))) {
      nextMap[r.student_id] = r.status;
    }
    setAttendanceMap(nextMap);
  }

  async function markAttendance(studentId, status) {
    if (!attendanceModal) return;
    try {
      const { error } = await getLmsPlatformClient().from("session_attendance").upsert(
        {
          session_id: attendanceModal.id,
          student_id: studentId,
          status,
          marked_by: user.id,
          marked_at: new Date().toISOString(),
        },
        { onConflict: "session_id,student_id" },
      );
      if (error) throw error;
      setAttendanceMap((prev) => ({ ...prev, [studentId]: status }));
    } catch (err) {
      setAlert({ tone: "error", message: err?.message || "Unable to save attendance." });
    }
  }

  const batchStudents = attendanceModal
    ? scopedStudents.filter((s) => !attendanceModal.batch_id || sameId(s.batch_id, attendanceModal.batch_id))
    : [];

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {alert.message && (
        <LmsAlert tone={alert.tone} message={alert.message} onClose={() => setAlert({ tone: "info", message: "" })} />
      )}
      <div className="lms-two-col">
        <LmsCard title="Schedule Live Session" subtitle="Assigned batches & courses only">
          <form onSubmit={handleCreate} className="lms-form-grid">
            <label className="lms-field"><span>Session Title *</span><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Weekly AI Lab & Doubt Solving" /></label>
            <label className="lms-field"><span>Batch *</span>
              <select required value={form.batch_id} onChange={(e) => setForm({ ...form, batch_id: e.target.value })}>
                <option value="">Select batch</option>
                {assignedBatches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </label>
            <label className="lms-field"><span>Course</span>
              <select value={form.course_id} onChange={(e) => setForm({ ...form, course_id: e.target.value })}>
                <option value="">Optional course</option>
                {assignedCourses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </label>
            <label className="lms-field"><span>Date &amp; Time *</span><input required type="datetime-local" value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} /></label>
            <label className="lms-field"><span>Meeting URL *</span><input required value={form.meeting_url} onChange={(e) => setForm({ ...form, meeting_url: e.target.value })} placeholder="https://meet.google.com/..." /></label>
            <label className="lms-field"><span>Duration (mins)</span><input type="number" min="15" max="300" value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: e.target.value })} /></label>
            <button type="submit" className="lms-btn-primary" disabled={busy}><Plus size={14} /> {busy ? "Scheduling..." : "Schedule Session"}</button>
          </form>
        </LmsCard>

        <LmsCard title="Scheduled Sessions" subtitle={`${sessions.length} sessions`}>
          {sessions.length === 0 ? (
            <LmsEmptyState icon={Video} title="No sessions scheduled" detail="Schedule a live class to track attendance." />
          ) : (
            <div className="lms-list">
              {sessions.map((s) => (
                <div key={s.id} className="lms-list-row">
                  <div>
                    <strong>{s.title}</strong>
                    <small><CalendarDays size={12} /> {formatDateTime(s.scheduled_at)} · {s.duration_minutes} min</small>
                  </div>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <LmsBadge tone={s.status === "completed" ? "success" : "blue"}>{s.status}</LmsBadge>
                    <button type="button" className="lms-btn-secondary" onClick={() => openAttendance(s)}>Attendance</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </LmsCard>
      </div>

      {attendanceModal && (
        <LmsModal title={`Attendance: ${attendanceModal.title}`} onClose={() => setAttendanceModal(null)}>
          <div className="lms-list" style={{ maxHeight: 380, overflowY: "auto" }}>
            {batchStudents.length === 0 ? (
              <p className="lms-muted">No students assigned to this batch.</p>
            ) : (
              batchStudents.map((stu) => {
                const current = attendanceMap[stu.id] || "";
                return (
                  <div key={stu.id} className="lms-list-row">
                    <div><strong>{stu.name || stu.email}</strong><small>{stu.email}</small></div>
                    <div style={{ display: "flex", gap: 4 }}>
                      {["present", "late", "absent"].map((st) => (
                        <button
                          key={st}
                          type="button"
                          className={current === st ? "lms-btn-primary" : "lms-btn-secondary"}
                          onClick={() => markAttendance(stu.id, st)}
                          style={{ textTransform: "capitalize", fontSize: 11, padding: "4px 8px" }}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </LmsModal>
      )}
    </div>
  );
}
