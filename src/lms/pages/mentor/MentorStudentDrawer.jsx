import React, { useEffect, useState } from "react";
import { LmsAlert, LmsBadge, LmsModal } from "../../components/LmsSharedUI.jsx";
import { formatDateTime, safeSelect, sameId } from "../../services/portalUtils.js";
import { getLmsPlatformClient } from "../../services/supabaseClient.js";

export default function MentorStudentDrawer({ student, mentorUser, submissions = [], onClose }) {
  const [notes, setNotes] = useState([]);
  const [noteText, setNoteText] = useState("");
  const [alert, setAlert] = useState({ tone: "info", message: "" });
  const [saving, setSaving] = useState(false);

  const studentSubs = submissions.filter((s) => sameId(s.student_id, student?.id));

  async function loadNotes() {
    if (!student?.id) return;
    const rows = await safeSelect(getLmsPlatformClient(), "student_mentor_notes", "*", { order: "created_at", limit: 50 });
    setNotes(rows.filter((n) => sameId(n.student_id, student.id)));
  }

  useEffect(() => {
    loadNotes();
  }, [student?.id]);

  async function handleAddNote(e) {
    e.preventDefault();
    if (!noteText.trim()) return;
    setSaving(true);
    try {
      const { error } = await getLmsPlatformClient().from("student_mentor_notes").insert({
        student_id: student.id,
        mentor_id: mentorUser.id,
        note: noteText.trim(),
      });
      if (error) throw error;
      setNoteText("");
      setAlert({ tone: "success", message: "Private mentor note saved (hidden from students)." });
      await loadNotes();
    } catch (err) {
      setAlert({ tone: "error", message: err?.message || "Apply 20261226_security_rls_and_modules.sql to enable private mentor notes." });
    } finally {
      setSaving(false);
    }
  }

  if (!student) return null;

  return (
    <LmsModal isOpen={Boolean(student)} title={`Student Profile: ${student.name || student.email}`} onClose={onClose}>
      <div style={{ display: "grid", gap: 14, maxHeight: "70vh", overflowY: "auto" }}>
        {alert.message && (
          <LmsAlert tone={alert.tone} message={alert.message} onClose={() => setAlert({ tone: "info", message: "" })} />
        )}
        <div style={{ padding: 12, borderRadius: 10, background: "#f8fbff", border: "1px solid #d6e4f5" }}>
          <strong>{student.name || "Student"}</strong>
          <div className="lms-muted">{student.email} {student.phone ? `· ${student.phone}` : ""}</div>
          <div style={{ marginTop: 6, display: "flex", gap: 8 }}>
            <LmsBadge tone="blue">{student.coins || 0} coins</LmsBadge>
            <LmsBadge tone="success">{student.streak_count || 0}d streak</LmsBadge>
          </div>
        </div>

        <div>
          <h4 style={{ margin: "0 0 8px", fontSize: 13 }}>Submission History ({studentSubs.length})</h4>
          {studentSubs.length === 0 ? (
            <p className="lms-muted">No task submissions yet.</p>
          ) : (
            <div className="lms-list">
              {studentSubs.slice(0, 10).map((s) => (
                <div key={s.id} className="lms-list-row">
                  <small>{formatDateTime(s.submitted_at || s.created_at)}</small>
                  <LmsBadge tone={s.status === "approved" ? "success" : "warning"}>{s.status || "pending"}</LmsBadge>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h4 style={{ margin: "0 0 8px", fontSize: 13 }}>Private Mentor Notes (Staff Only)</h4>
          <form onSubmit={handleAddNote} style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            <input value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Add private observation..." style={{ flex: 1, padding: "8px 10px", borderRadius: 8, border: "1px solid #c5d6ec", fontSize: 12.5 }} />
            <button type="submit" className="lms-btn-primary" disabled={saving}>{saving ? "Saving..." : "Add"}</button>
          </form>
          {notes.length === 0 ? (
            <p className="lms-muted">No private notes recorded yet.</p>
          ) : (
            <div className="lms-list">
              {notes.map((n) => (
                <div key={n.id} className="lms-list-row" style={{ flexDirection: "column", alignItems: "flex-start" }}>
                  <span style={{ fontSize: 13 }}>{n.note}</span>
                  <small className="lms-muted">{formatDateTime(n.created_at)}</small>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </LmsModal>
  );
}
