import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { LmsModal } from "../../components/LmsSharedUI.jsx";

const SAFE_URL_RE = /^https?:\/\//i;

export default function AdminCourseContentModal({ course, onSave, onClose, busy = false }) {
  const [modules, setModules] = useState(() => (Array.isArray(course?.modules) ? course.modules : []));
  const [error, setError] = useState("");

  function addModule() {
    setModules((prev) => [
      ...prev,
      { id: `mod_${Date.now()}`, title: `Module ${prev.length + 1}`, description: "", lessons: [], quiz: null },
    ]);
  }

  function addLesson(modIdx) {
    setModules((prev) =>
      prev.map((m, i) =>
        i === modIdx
          ? {
              ...m,
              lessons: [
                ...(m.lessons || []),
                { id: `les_${Date.now()}`, title: "New Lesson", video_url: "", material_url: "", duration: "15 min", published: true },
              ],
            }
          : m,
      ),
    );
  }

  function handleSave() {
    setError("");
    for (const m of modules) {
      for (const l of m.lessons || []) {
        if (l.video_url && !SAFE_URL_RE.test(String(l.video_url).trim())) {
          setError(`Invalid video URL in "${l.title}". Use https:// links (e.g., Google Drive / YouTube / MP4).`);
          return;
        }
        if (l.material_url && !SAFE_URL_RE.test(String(l.material_url).trim())) {
          setError(`Invalid study material URL in "${l.title}".`);
          return;
        }
      }
    }
    onSave?.(course, modules);
  }

  return (
    <LmsModal isOpen={Boolean(course)} title={`Course Content: ${course?.title || "Course"}`} onClose={onClose}>
      <div style={{ display: "grid", gap: 14, maxHeight: "65vh", overflowY: "auto" }}>
        {error && <div className="lms-alert error">{error}</div>}
        {modules.map((mod, mIdx) => (
          <div key={mod.id || mIdx} style={{ border: "1px solid #d6e4f5", borderRadius: 12, padding: 12, background: "#f8fbff" }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              <input
                value={mod.title}
                onChange={(e) => setModules((prev) => prev.map((m, i) => (i === mIdx ? { ...m, title: e.target.value } : m)))}
                placeholder="Module title"
                style={{ flex: 1, padding: "6px 10px", borderRadius: 8, border: "1px solid #c5d6ec", fontWeight: 700 }}
              />
              <button type="button" className="lms-btn-secondary" onClick={() => setModules((prev) => prev.filter((_, i) => i !== mIdx))}>
                <Trash2 size={14} />
              </button>
            </div>
            {(mod.lessons || []).map((les, lIdx) => (
              <div key={les.id || lIdx} style={{ display: "grid", gap: 6, padding: 8, background: "#fff", borderRadius: 8, border: "1px solid #e2e8f0", marginBottom: 6 }}>
                <div style={{ display: "flex", gap: 6 }}>
                  <input
                    value={les.title}
                    onChange={(e) =>
                      setModules((prev) =>
                        prev.map((m, i) =>
                          i === mIdx
                            ? { ...m, lessons: m.lessons.map((l, j) => (j === lIdx ? { ...l, title: e.target.value } : l)) }
                            : m,
                        ),
                      )
                    }
                    placeholder="Lesson title"
                    style={{ flex: 1, padding: "5px 8px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 12.5 }}
                  />
                  <button
                    type="button"
                    className="lms-btn-secondary"
                    onClick={() =>
                      setModules((prev) =>
                        prev.map((m, i) =>
                          i === mIdx ? { ...m, lessons: m.lessons.filter((_, j) => j !== lIdx) } : m,
                        ),
                      )
                    }
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                <input
                  value={les.video_url || ""}
                  onChange={(e) =>
                    setModules((prev) =>
                      prev.map((m, i) =>
                        i === mIdx
                          ? { ...m, lessons: m.lessons.map((l, j) => (j === lIdx ? { ...l, video_url: e.target.value } : l)) }
                          : m,
                      ),
                    )
                  }
                  placeholder="Video URL (Google Drive / YouTube / MP4 https://...)"
                  style={{ padding: "5px 8px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 12 }}
                />
                <input
                  value={les.material_url || ""}
                  onChange={(e) =>
                    setModules((prev) =>
                      prev.map((m, i) =>
                        i === mIdx
                          ? { ...m, lessons: m.lessons.map((l, j) => (j === lIdx ? { ...l, material_url: e.target.value } : l)) }
                          : m,
                      ),
                    )
                  }
                  placeholder="Study material URL (optional https://...)"
                  style={{ padding: "5px 8px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 12 }}
                />
              </div>
            ))}
            <button type="button" className="lms-btn-secondary" onClick={() => addLesson(mIdx)}>
              <Plus size={13} /> Add Lesson
            </button>
            <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px dashed #cbd5e1" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <strong style={{ fontSize: 12 }}>Module Quiz ({Array.isArray(mod.quiz?.questions) ? mod.quiz.questions.length : 0} questions)</strong>
                  {Array.isArray(mod.quiz?.questions) && mod.quiz.questions.length > 0 && (
                    <label style={{ fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}>
                      Pass %
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={mod.quiz?.pass_mark ?? 60}
                        onChange={(e) =>
                          setModules((prev) =>
                            prev.map((m, i) =>
                              i === mIdx
                                ? { ...m, quiz: { ...m.quiz, pass_mark: Math.min(100, Math.max(0, Number(e.target.value || 0))) } }
                                : m,
                            ),
                          )
                        }
                        style={{ width: 52, padding: "2px 5px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 11 }}
                      />
                    </label>
                  )}
                </div>
                <button
                  type="button"
                  className="lms-btn-secondary"
                  style={{ fontSize: 11, padding: "4px 8px" }}
                  onClick={() =>
                    setModules((prev) =>
                      prev.map((m, i) =>
                        i === mIdx
                          ? {
                              ...m,
                              quiz: {
                                pass_mark: m.quiz?.pass_mark ?? 60,
                                questions: [
                                  ...(m.quiz?.questions || []),
                                  { id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, question: "", options: ["", "", "", ""], correctIndex: 0, marks: 1 },
                                ],
                              },
                            }
                          : m,
                      ),
                    )
                  }
                >
                  <Plus size={12} /> Add Question
                </button>
              </div>
              {(mod.quiz?.questions || []).map((q, qIdx) => (
                <div key={q.id || qIdx} style={{ display: "grid", gap: 6, padding: 8, background: "#fff", borderRadius: 8, border: "1px solid #e2e8f0", marginBottom: 6 }}>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <input
                      value={q.question}
                      placeholder={`Question ${qIdx + 1}`}
                      onChange={(e) =>
                        setModules((prev) =>
                          prev.map((m, i) =>
                            i === mIdx
                              ? {
                                  ...m,
                                  quiz: {
                                    ...m.quiz,
                                    questions: m.quiz.questions.map((item, k) => (k === qIdx ? { ...item, question: e.target.value } : item)),
                                  },
                                }
                              : m,
                          ),
                        )
                      }
                      style={{ flex: 1, padding: "5px 8px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 12 }}
                    />
                    <label style={{ fontSize: 11, display: "flex", alignItems: "center", gap: 3 }}>
                      Marks
                      <input
                        type="number"
                        min={1}
                        value={q.marks ?? 1}
                        onChange={(e) =>
                          setModules((prev) =>
                            prev.map((m, i) =>
                              i === mIdx
                                ? {
                                    ...m,
                                    quiz: {
                                      ...m.quiz,
                                      questions: m.quiz.questions.map((item, k) => (k === qIdx ? { ...item, marks: Math.max(1, Number(e.target.value || 1)) } : item)),
                                    },
                                  }
                                : m,
                            ),
                          )
                        }
                        style={{ width: 46, padding: "4px 5px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 11 }}
                      />
                    </label>
                    <button
                      type="button"
                      className="lms-btn-secondary"
                      title="Delete question"
                      onClick={() =>
                        setModules((prev) =>
                          prev.map((m, i) =>
                            i === mIdx
                              ? {
                                  ...m,
                                  quiz: {
                                    ...m.quiz,
                                    questions: m.quiz.questions.filter((_, k) => k !== qIdx),
                                  },
                                }
                              : m,
                          ),
                        )
                      }
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
                    {(q.options || ["", "", "", ""]).map((opt, oIdx) => (
                      <div key={oIdx} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <input
                          type="radio"
                          name={`correct_${mod.id || mIdx}_${q.id || qIdx}`}
                          checked={(q.correctIndex ?? 0) === oIdx}
                          title="Mark as correct answer"
                          onChange={() =>
                            setModules((prev) =>
                              prev.map((m, i) =>
                                i === mIdx
                                  ? {
                                      ...m,
                                      quiz: {
                                        ...m.quiz,
                                        questions: m.quiz.questions.map((item, k) => (k === qIdx ? { ...item, correctIndex: oIdx } : item)),
                                      },
                                    }
                                  : m,
                              ),
                            )
                          }
                        />
                        <input
                          value={opt}
                          placeholder={`Option ${oIdx + 1}${(q.correctIndex ?? 0) === oIdx ? " (Correct)" : ""}`}
                          onChange={(e) =>
                            setModules((prev) =>
                              prev.map((m, i) =>
                                i === mIdx
                                  ? {
                                      ...m,
                                      quiz: {
                                        ...m.quiz,
                                        questions: m.quiz.questions.map((item, k) =>
                                          k === qIdx ? { ...item, options: item.options.map((v, z) => (z === oIdx ? e.target.value : v)) } : item,
                                        ),
                                      },
                                    }
                                  : m,
                              ),
                            )
                          }
                          style={{ flex: 1, padding: "4px 6px", borderRadius: 6, border: (q.correctIndex ?? 0) === oIdx ? "1px solid #16a34a" : "1px solid #cbd5e1", fontSize: 11.5 }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div style={{ display: "flex", gap: 8, justifyContent: "space-between" }}>
          <button type="button" className="lms-btn-secondary" onClick={addModule}><Plus size={14} /> Add Module</button>
          <button type="button" className="lms-btn-primary" disabled={busy} onClick={handleSave}>
            {busy ? "Saving..." : "Save Curriculum"}
          </button>
        </div>
      </div>
    </LmsModal>
  );
}
