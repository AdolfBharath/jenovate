import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Edit3,
  HelpCircle,
  LayoutDashboard,
  LifeBuoy,
  Megaphone,
  MessageSquare,
  Plus,
  Send,
  Settings,
  Star,
  Trash2,
  Users,
  Video,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  LmsAlert,
  LmsBadge,
  LmsBarChart,
  LmsCard,
  LmsDashboardSkeleton,
  LmsDonutChart,
  LmsEmptyState,
  LmsModal,
  LmsStatCard,
} from "../../components/LmsSharedUI.jsx";
import { useLmsAuth } from "../../context/LmsAuthContext.jsx";
import LmsPortalLayout from "../../layouts/LmsPortalLayout.jsx";
import { updatePassword } from "../../services/authService.js";
import {
  formatDate,
  formatDateTime,
  matchesText,
  parseIdList,
  safeSelect,
  sameId,
  userFriendlyError,
} from "../../services/portalUtils.js";
import { getLmsPlatformClient, uploadPrivateStorageFile } from "../../services/supabaseClient.js";
import RoleOverviewDashboard from "../../components/RoleOverviewDashboard.jsx";
import MentorLiveSessionsPage from "./MentorLiveSessionsPage.jsx";
import MentorStudentDrawer from "./MentorStudentDrawer.jsx";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "students", label: "Students", icon: Users },
  { id: "courses", label: "My Courses", icon: BookOpen },
  { id: "batches", label: "Batches", icon: Users },
  { id: "sessions", label: "Live Sessions", icon: Video },
  { id: "tasks", label: "Tasks & Grading", icon: ClipboardList },
  { id: "reviews", label: "Reviews", icon: Star },
  { id: "questions", label: "Questions & Q&A", icon: HelpCircle },
  { id: "chat", label: "Batch Chat", icon: MessageSquare },
  { id: "announcements", label: "Announcements", icon: Megaphone },
  { id: "support", label: "Support", icon: LifeBuoy },
  { id: "profile", label: "Profile & Settings", icon: Settings },
];

export default function MentorPortal() {
  const { user, refreshProfile } = useLmsAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const routeSegment = location.pathname.replace(/^\/lms\/mentor\/?/, "").split("/")[0];
  const [activeView, setActiveView] = useState(
    routeSegment && NAV_ITEMS.some((n) => n.id === routeSegment) ? routeSegment : "dashboard"
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [alert, setAlert] = useState({ tone: "info", message: "" });

  // Data
  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [users, setUsers] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [progressRows, setProgressRows] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [projects, setProjects] = useState([]);
  const [extraMarks, setExtraMarks] = useState([]);
  const [chats, setChats] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [ticketMessages, setTicketMessages] = useState([]);

  // Forms
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [chatText, setChatText] = useState("");
  const [newTask, setNewTask] = useState({ title: "", description: "", batchId: "", dueDate: "" });
  const [editingTask, setEditingTask] = useState(null);
  const [gradeInputs, setGradeInputs] = useState({});
  const [extraMarkInputs, setExtraMarkInputs] = useState({});
  const [replyInputs, setReplyInputs] = useState({});
  const [annForm, setAnnForm] = useState({ title: "", message: "", batchId: "" });
  const [materialFile, setMaterialFile] = useState(null);
  const [ticketForm, setTicketForm] = useState({ category: "Mentor Support", subject: "", message: "" });
  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    username: user?.username || "",
    phone: user?.phone || "",
  });
  const [mentorPrefs, setMentorPrefs] = useState({
    evalAlerts: true,
    questionAlerts: true,
    weeklyDigest: true,
  });
  const [pwdForm, setPwdForm] = useState({ next: "", confirm: "" });
  const [busyKey, setBusyKey] = useState("");

  useEffect(() => {
    if (routeSegment && NAV_ITEMS.some((n) => n.id === routeSegment)) {
      setActiveView(routeSegment);
    }
  }, [routeSegment]);

  const showToast = useCallback((message, tone = "success") => {
    setAlert({ tone, message });
  }, []);

  const loadAllData = useCallback(
    async (silent = false) => {
      if (!user?.id) return;
      if (!silent) setLoading(true);
      else setRefreshing(true);

      const client = getLmsPlatformClient();
      try {
        const [
          courseRows,
          batchRows,
          userRows,
          enrollRows,
          progRows,
          taskRows,
          subRows,
          projRows,
          markRows,
          chatRows,
          annRows,
          ticketRows,
          msgRows,
        ] = await Promise.all([
          safeSelect(client, "courses", "*", { order: "created_at" }),
          safeSelect(client, "batches", "*", { order: "created_at" }),
          safeSelect(client, "users", "id,name,email,role,batch_id,course_ids,coins,streak_count,status", {
            order: "created_at",
          }),
          safeSelect(client, "user_courses", "*", { order: "created_at" }),
          safeSelect(client, "student_course_progress", "*"),
          safeSelect(client, "batch_tasks", "*", { order: "created_at" }),
          safeSelect(client, "task_submissions", "*", { order: "created_at" }),
          safeSelect(client, "projects", "*", { order: "created_at" }),
          safeSelect(client, "student_extra_marks", "*", { order: "created_at" }),
          safeSelect(client, "batch_chats", "*", { order: "created_at", ascending: true, limit: 150 }),
          safeSelect(client, "announcements", "*", { order: "created_at" }),
          safeSelect(client, "support_tickets", "*", {
            filter: (q) => q.or(`user_id.eq.${user.id},requester_id.eq.${user.id}`),
            order: "created_at",
          }),
          safeSelect(client, "support_messages", "*", { order: "created_at", ascending: true }),
        ]);

        setCourses(courseRows);
        setBatches(batchRows);
        setUsers(userRows);
        setEnrollments(enrollRows);
        setProgressRows(progRows);
        setTasks(taskRows);
        setSubmissions(subRows);
        setProjects(projRows);
        setExtraMarks(markRows);
        setChats(chatRows);
        setAnnouncements(annRows);
        setTickets(ticketRows);
        setTicketMessages(msgRows);
      } catch (err) {
        showToast(userFriendlyError(err, "Unable to load mentor data."), "error");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user?.id, showToast]
  );

  useEffect(() => {
    loadAllData(false);
  }, [loadAllData]);

  // Scope courses & batches to this mentor
  const assignedCourses = useMemo(() => {
    const myCourseIds = new Set(parseIdList(user?.course_ids));
    return courses.filter(
      (c) =>
        !c.deleted_at &&
        (sameId(c.mentor_id, user?.id) ||
          parseIdList(c.mentor_ids).includes(String(user?.id)) ||
          myCourseIds.has(String(c.id)))
    );
  }, [courses, user?.id, user?.course_ids]);

  const assignedBatches = useMemo(() => {
    return batches.filter(
      (b) => sameId(b.mentor_id, user?.id) || parseIdList(b.mentor_ids).includes(String(user?.id))
    );
  }, [batches, user?.id]);

  useEffect(() => {
    if (!selectedBatchId && assignedBatches.length) {
      setSelectedBatchId(String(assignedBatches[0].id));
    }
  }, [assignedBatches, selectedBatchId]);

  const scopedStudents = useMemo(() => {
    const batchIds = new Set(assignedBatches.map((b) => String(b.id)));
    const courseIds = new Set(assignedCourses.map((c) => String(c.id)));
    const enrolledStudentIds = new Set(
      enrollments
        .filter((e) => courseIds.has(String(e.course_id)) || batchIds.has(String(e.batch_id)))
        .map((e) => String(e.user_id || e.student_id))
    );
    return users.filter((u) => {
      if (String(u.role || "").toLowerCase() !== "student") return false;
      const uCourses = parseIdList(u.course_ids);
      return (
        enrolledStudentIds.has(String(u.id)) ||
        batchIds.has(String(u.batch_id)) ||
        uCourses.some((cid) => courseIds.has(cid))
      );
    });
  }, [users, assignedBatches, assignedCourses, enrollments]);

  function selectView(viewId) {
    setActiveView(viewId);
    navigate(`/lms/mentor/${viewId}`, { replace: true });
  }

  async function handleCreateTask(e) {
    e.preventDefault();
    const targetBatchId = newTask.batchId || assignedBatches[0]?.id;
    if (!newTask.title.trim() || !targetBatchId) return;
    setBusyKey("create-task");
    try {
      const { error } = await getLmsPlatformClient().from("batch_tasks").insert({
        title: newTask.title.trim(),
        description: newTask.description.trim(),
        batch_id: targetBatchId,
        due_date: newTask.dueDate || null,
        created_by: user.id,
        created_at: new Date().toISOString(),
      });
      if (error) throw error;
      showToast("Assignment created.");
      setNewTask({ title: "", description: "", batchId: targetBatchId, dueDate: "" });
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to create task."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleUpdateTask(e) {
    e.preventDefault();
    if (!editingTask?.id || !editingTask.title?.trim()) return;
    setBusyKey(`edit-task-${editingTask.id}`);
    try {
      const { error } = await getLmsPlatformClient()
        .from("batch_tasks")
        .update({
          title: editingTask.title.trim(),
          description: (editingTask.description || "").trim(),
          batch_id: editingTask.batch_id,
          due_date: editingTask.due_date || null,
        })
        .eq("id", editingTask.id);
      if (error) throw error;
      showToast("Assignment updated.");
      setEditingTask(null);
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to update task."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleDeleteTask(taskId) {
    if (!window.confirm("Archive this assignment?")) return;
    setBusyKey(`del-task-${taskId}`);
    try {
      const { error } = await getLmsPlatformClient()
        .from("batch_tasks")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", taskId);
      if (error) throw error;
      showToast("Assignment archived.");
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to delete task."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleGradeSubmission(sub, status) {
    const entry = gradeInputs[sub.id] || {};
    setBusyKey(`grade-${sub.id}`);
    try {
      const { error } = await getLmsPlatformClient()
        .from("task_submissions")
        .update({
          status,
          marks: entry.marks !== undefined && entry.marks !== "" ? Number(entry.marks) : sub.marks,
          feedback: entry.feedback !== undefined ? entry.feedback : sub.feedback,
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", sub.id);
      if (error) throw error;
      showToast(`Submission marked ${status}.`);
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to save evaluation."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleSaveExtraMarks(studentId, courseId) {
    const key = `${studentId}:${courseId}`;
    const value = Number(extraMarkInputs[key] || 0);
    setBusyKey(`mark-${key}`);
    try {
      const client = getLmsPlatformClient();
      const existing = extraMarks.find(
        (m) => sameId(m.student_id, studentId) && sameId(m.course_id, courseId)
      );
      const payload = {
        student_id: studentId,
        course_id: courseId,
        mentor_id: user.id,
        marks: value,
        updated_at: new Date().toISOString(),
      };
      const { error } = existing?.id
        ? await client.from("student_extra_marks").update(payload).eq("id", existing.id)
        : await client.from("student_extra_marks").insert({ ...payload, created_at: new Date().toISOString() });
      if (error) throw error;
      showToast("Extra marks saved.");
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to save extra marks."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleReplyQuestion(question) {
    const replyText = (replyInputs[question.id] || "").trim();
    if (!replyText) return;
    setBusyKey(`q-${question.id}`);
    try {
      const client = getLmsPlatformClient();
      const { error } = await client.rpc("lms_mentor_reply_student_question", {
        actor_user_id: user.id,
        target_question_id: question.id,
        reply_text: replyText,
        reply_status: "answered",
      });
      if (error) {
        await client
          .from("projects")
          .update({
            status: "answered",
            review_notes: replyText,
            feedback: replyText,
            reviewed_by: user.id,
            reviewed_at: new Date().toISOString(),
          })
          .eq("id", question.id);
      }
      showToast("Reply posted.");
      setReplyInputs((prev) => ({ ...prev, [question.id]: "" }));
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to post reply."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleSendChat(e) {
    e.preventDefault();
    if (!chatText.trim() || !selectedBatchId) return;
    setBusyKey("chat");
    try {
      const { error } = await getLmsPlatformClient().from("batch_chats").insert({
        batch_id: selectedBatchId,
        user_id: user.id,
        sender_id: user.id,
        sender_name: user.name || user.email,
        sender_role: "mentor",
        message: chatText.trim(),
        created_at: new Date().toISOString(),
      });
      if (error) throw error;
      setChatText("");
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to send message."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleDeleteChat(messageId) {
    setBusyKey(`del-chat-${messageId}`);
    try {
      const { error } = await getLmsPlatformClient().rpc("lms_mentor_delete_batch_chat", {
        actor_user_id: user.id,
        target_message_id: messageId,
      });
      if (error) throw error;
      showToast("Message deleted.");
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to delete message."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handlePostAnnouncement(e) {
    e.preventDefault();
    if (!annForm.title.trim() || !annForm.message.trim()) return;
    setBusyKey("ann");
    try {
      const { error } = await getLmsPlatformClient().from("announcements").insert({
        title: annForm.title.trim(),
        message: annForm.message.trim(),
        batch_id: annForm.batchId || null,
        author_id: user.id,
        published_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      });
      if (error) throw error;
      showToast("Announcement published.");
      setAnnForm({ title: "", message: "", batchId: "" });
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to publish announcement."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleUploadMaterial(courseId) {
    if (!materialFile) return;
    setBusyKey(`mat-${courseId}`);
    try {
      const storedPath = await uploadPrivateStorageFile("study-materials", materialFile, `course-${courseId}`);
      showToast(`Study material uploaded: ${storedPath}`);
      setMaterialFile(null);
    } catch (err) {
      showToast(userFriendlyError(err, "Upload failed."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleCreateSupportTicket(e) {
    e.preventDefault();
    setBusyKey("ticket");
    try {
      const { error } = await getLmsPlatformClient().rpc("lms_support_create_ticket", {
        requester_user_id: user.id,
        requester_role: "mentor",
        ticket_category: ticketForm.category,
        ticket_subject: ticketForm.subject.trim(),
        ticket_message: ticketForm.message.trim(),
        ticket_attachment_url: null,
      });
      if (error) throw error;
      showToast("Support ticket submitted.");
      setTicketForm({ category: "Mentor Support", subject: "", message: "" });
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to create ticket."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setBusyKey("profile");
    try {
      const { error } = await getLmsPlatformClient().rpc("lms_update_own_profile", {
        profile_name: profileForm.name.trim() || null,
        profile_username: null,
        profile_phone: profileForm.phone.trim() || null,
      });
      if (error) throw error;
      await refreshProfile();
      showToast("Mentor profile updated.");
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to update profile."), "error");
    } finally {
      setBusyKey("");
    }
  }

  const currentTitle = NAV_ITEMS.find((n) => n.id === activeView)?.label || "Mentor Dashboard";
  const pendingSubs = submissions.filter((s) => String(s.status || "pending").toLowerCase() === "pending");
  const approvedSubs = submissions.filter((s) => String(s.status || "").toLowerCase() === "approved");
  const mentorNotifications = [
    ...pendingSubs.slice(0, 3).map((s) => {
      const stu = users.find((u) => sameId(u.id, s.student_id));
      return {
        id: `sub-${s.id}`,
        title: `Submission from ${stu?.name || "Student"}`,
        subtitle: "Pending evaluation",
        view: "tasks",
      };
    }),
    ...projects
      .filter((q) => q.status === "open")
      .slice(0, 2)
      .map((q) => ({
        id: `q-${q.id}`,
        title: q.title || "Open Question",
        subtitle: "Needs mentor reply",
        view: "questions",
      })),
  ];

  return (
    <LmsPortalLayout
      portalLabel="Mentor"
      navItems={NAV_ITEMS}
      activeView={activeView}
      onSelectView={selectView}
      pageTitle={currentTitle}
      onRefresh={() => loadAllData(true)}
      refreshing={refreshing}
      searchQuery={studentSearch}
      onSearchChange={(q) => setStudentSearch(q)}
      searchPlaceholder="Search students..."
      notifications={mentorNotifications}
    >
      {alert.message && (
        <LmsAlert tone={alert.tone} message={alert.message} onClose={() => setAlert({ tone: "info", message: "" })} />
      )}

      {loading ? (
        <LmsDashboardSkeleton />
      ) : (
        <>
          {activeView === "dashboard" && (
            <RoleOverviewDashboard
              badgeLabel="MENTOR WORKSPACE"
              greetingName={user?.name || "Mentor"}
              subtitle={
                pendingSubs.length
                  ? `You have ${pendingSubs.length} pending ${pendingSubs.length === 1 ? "submission" : "submissions"} waiting for evaluation.`
                  : "All learner submissions are reviewed. Check batch chat and open questions."
              }
              primaryCtaLabel="Review submissions"
              primaryCtaView="tasks"
              sideActions={[
                ["questions", "Answer Q&A", "Open discussions →", HelpCircle],
                ["chat", "Batch chat", "Message learners →", MessageSquare],
              ]}
              stats={[
                ["Assigned courses", assignedCourses.length, "Active catalog", BookOpen, "courses"],
                ["Assigned batches", assignedBatches.length, "Your cohorts", Users, "batches"],
                ["Batch students", scopedStudents.length, "Active learners", Users, "students"],
                ["Pending grading", pendingSubs.length, `${approvedSubs.length} approved`, ClipboardList, "tasks"],
              ]}
              shortcuts={[
                ["students", "Students", Users],
                ["courses", "Courses", BookOpen],
                ["batches", "Batches", ClipboardList],
                ["tasks", "Grading", CheckCircle2],
                ["reviews", "Reviews", Star],
                ["questions", "Q&A", HelpCircle],
                ["support", "Support", LifeBuoy],
              ]}
              tasks={tasks}
              announcements={announcements}
              navigate={selectView}
              highlightCard={
                <section className="jd-panel">
                  <div className="jd-line">
                    <h3>Review Queue</h3>
                    <button type="button" onClick={() => selectView("questions")}>Q&amp;A</button>
                  </div>
                  <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
                    <div className="jd-row" style={{ marginTop: 0, justifyContent: "space-between" }}>
                      <span>Pending submissions</span>
                      <strong>{pendingSubs.length}</strong>
                    </div>
                    <div className="jd-row" style={{ marginTop: 0, justifyContent: "space-between" }}>
                      <span>Open questions</span>
                      <strong>{projects.filter((p) => p.status === "open").length}</strong>
                    </div>
                  </div>
                </section>
              }
            >

              <div className="lms-analytics-grid">
                <LmsCard title="Batch Enrollment & Activity" subtitle="Active students per assigned batch">
                  <LmsBarChart
                    items={assignedBatches.map((b) => {
                      const count = scopedStudents.filter((s) => sameId(s.batch_id, b.id)).length;
                      const pct = scopedStudents.length ? Math.round((count / scopedStudents.length) * 100) : 0;
                      return {
                        id: b.id,
                        label: b.name,
                        value: pct,
                        displayValue: `${count} students`,
                      };
                    })}
                    emptyLabel="No assigned batches found."
                  />
                </LmsCard>

                <LmsCard title="Evaluation Status" subtitle="Assignment review breakdown">
                  <LmsDonutChart
                    centerLabel="Submissions"
                    centerValue={String(submissions.length)}
                    segments={[
                      { label: "Approved", value: approvedSubs.length, color: "#16A36A" },
                      { label: "Pending", value: pendingSubs.length, color: "#F0A43A" },
                      {
                        label: "Open Questions",
                        value: projects.filter((p) => p.status === "open").length,
                        color: "#6D4AFF",
                      },
                    ]}
                  />
                </LmsCard>
              </div>

              <div className="lms-two-col">
                <LmsCard title="Assigned Courses">
                  <div className="lms-list">
                    {assignedCourses.slice(0, 5).map((c) => (
                      <div key={c.id} className="lms-list-row">
                        <div>
                          <strong>{c.title}</strong>
                          <small>{c.category || "Course"}</small>
                        </div>
                        <LmsBadge tone="blue">{c.status || "active"}</LmsBadge>
                      </div>
                    ))}
                  </div>
                </LmsCard>

                <LmsCard title="Recent Student Submissions">
                  <div className="lms-list">
                    {submissions.slice(0, 5).map((s) => {
                      const stu = users.find((u) => sameId(u.id, s.student_id));
                      return (
                        <div key={s.id} className="lms-list-row">
                          <div>
                            <strong>{stu?.name || stu?.email || "Student"}</strong>
                            <small>{formatDateTime(s.submitted_at || s.created_at)}</small>
                          </div>
                          <LmsBadge tone={s.status === "approved" ? "success" : "warning"}>{s.status || "pending"}</LmsBadge>
                        </div>
                      );
                    })}
                  </div>
                </LmsCard>
              </div>
            </RoleOverviewDashboard>
          )}

          {activeView === "students" && (
            <LmsCard
              title="Batch Students & Progress"
              subtitle="Only students in your assigned courses and batches"
              actions={
                <input
                  type="search"
                  placeholder="Filter students..."
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  style={{ padding: "8px 12px", borderRadius: 10, border: "1px solid #c5d6ec", fontSize: 13 }}
                />
              }
            >
              <div className="lms-table-wrap">
                <table className="lms-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Email</th>
                      <th>Lessons Done</th>
                      <th>Extra Marks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scopedStudents
                      .filter((s) => matchesText(studentSearch, s.name, s.email))
                      .map((stu) => {
                        const prog = progressRows.filter((p) => sameId(p.student_id, stu.id));
                        const lessonsCount = prog.reduce(
                          (acc, p) => acc + (Array.isArray(p.completed_lessons) ? p.completed_lessons.length : 0),
                          0
                        );
                        const courseId = assignedCourses[0]?.id || "";
                        const markKey = `${stu.id}:${courseId}`;
                        const existingMark = extraMarks.find(
                          (m) => sameId(m.student_id, stu.id) && sameId(m.course_id, courseId)
                        );
                        return (
                          <tr key={stu.id}>
                            <td>
                              <strong>{stu.name || "Student"}</strong>
                              <div style={{ marginTop: 4 }}>
                                <button
                                  type="button"
                                  className="lms-btn-link"
                                  style={{ fontSize: 11.5, padding: 0 }}
                                  onClick={() => setSelectedStudent(stu)}
                                >
                                  View Profile →
                                </button>
                              </div>
                            </td>
                            <td>{stu.email}</td>
                            <td>{lessonsCount} lessons</td>
                            <td>
                              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                                <input
                                  type="number"
                                  style={{ width: 72, padding: "5px 8px", borderRadius: 8, border: "1px solid #c5d6ec" }}
                                  value={extraMarkInputs[markKey] ?? existingMark?.marks ?? 0}
                                  onChange={(e) =>
                                    setExtraMarkInputs((prev) => ({ ...prev, [markKey]: e.target.value }))
                                  }
                                />
                                <button
                                  type="button"
                                  className="lms-btn-secondary"
                                  disabled={!courseId || busyKey === `mark-${markKey}`}
                                  onClick={() => handleSaveExtraMarks(stu.id, courseId)}
                                >
                                  Save
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </LmsCard>
          )}

          {activeView === "courses" && (
            <LmsCard title="Assigned Courses & Study Materials">
              <div className="lms-list">
                {assignedCourses.map((c) => (
                  <div key={c.id} className="lms-list-row" style={{ display: "grid", gap: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                      <div>
                        <strong>{c.title}</strong>
                        <small>{c.description || c.category}</small>
                      </div>
                      <LmsBadge tone="blue">{c.status || "active"}</LmsBadge>
                    </div>
                    <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                      <input type="file" onChange={(e) => setMaterialFile(e.target.files?.[0] || null)} />
                      <button
                        type="button"
                        className="lms-btn-secondary"
                        disabled={!materialFile || busyKey === `mat-${c.id}`}
                        onClick={() => handleUploadMaterial(c.id)}
                      >
                        Upload Study Material
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </LmsCard>
          )}

          {activeView === "batches" && (
            <LmsCard title="Assigned Batches">
              {assignedBatches.length ? (
                <div className="lms-list">
                  {assignedBatches.map((b) => (
                    <div key={b.id} className="lms-list-row">
                      <div>
                        <strong>{b.name}</strong>
                        <small>{b.schedule || b.timing || "Active cohort"}</small>
                      </div>
                      <LmsBadge tone="blue">{b.status || "active"}</LmsBadge>
                    </div>
                  ))}
                </div>
              ) : (
                <LmsEmptyState icon={Users} title="No batches assigned" />
              )}
            </LmsCard>
          )}

          {activeView === "sessions" && (
            <MentorLiveSessionsPage
              user={user}
              assignedBatches={assignedBatches}
              assignedCourses={assignedCourses}
              scopedStudents={scopedStudents}
            />
          )}

          {activeView === "tasks" && (
            <div style={{ display: "grid", gap: 18 }}>
              <div className="lms-two-col">
                <LmsCard title="Create Assignment">
                <form onSubmit={handleCreateTask} className="lms-form-grid">
                  <label className="lms-field">
                    <span>Batch</span>
                    <select
                      value={newTask.batchId || assignedBatches[0]?.id || ""}
                      onChange={(e) => setNewTask({ ...newTask, batchId: e.target.value })}
                    >
                      {assignedBatches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="lms-field">
                    <span>Task Title *</span>
                    <input
                      required
                      value={newTask.title}
                      onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                      placeholder="Assignment title"
                    />
                  </label>
                  <label className="lms-field">
                    <span>Instructions</span>
                    <textarea
                      rows={3}
                      value={newTask.description}
                      onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    />
                  </label>
                  <label className="lms-field">
                    <span>Due Date</span>
                    <input
                      type="date"
                      value={newTask.dueDate}
                      onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                    />
                  </label>
                  <button type="submit" className="lms-btn-primary" disabled={busyKey === "create-task"}>
                    <Plus size={15} /> Create Task
                  </button>
                </form>
              </LmsCard>

              <LmsCard title="Evaluate Submissions">
                {submissions.length ? (
                  <div className="lms-list">
                    {submissions.map((sub) => {
                      const stu = users.find((u) => sameId(u.id, sub.student_id));
                      const task = tasks.find((t) => sameId(t.id, sub.task_id));
                      return (
                        <div key={sub.id} className="lms-list-row" style={{ display: "grid", gap: 8 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                            <div>
                              <strong>{stu?.name || "Student"} — {task?.title || "Task"}</strong>
                              <small>{sub.submission_url || sub.drive_link || "Submitted file"}</small>
                            </div>
                            <LmsBadge tone={sub.status === "approved" ? "success" : "warning"}>{sub.status || "pending"}</LmsBadge>
                          </div>
                          <div className="lms-form-row">
                            <input
                              type="number"
                              placeholder="Marks"
                              value={gradeInputs[sub.id]?.marks ?? sub.marks ?? ""}
                              onChange={(e) =>
                                setGradeInputs((prev) => ({
                                  ...prev,
                                  [sub.id]: { ...prev[sub.id], marks: e.target.value },
                                }))
                              }
                              style={{ padding: "7px 10px", borderRadius: 8, border: "1px solid #c5d6ec" }}
                            />
                            <input
                              placeholder="Feedback"
                              value={gradeInputs[sub.id]?.feedback ?? sub.feedback ?? ""}
                              onChange={(e) =>
                                setGradeInputs((prev) => ({
                                  ...prev,
                                  [sub.id]: { ...prev[sub.id], feedback: e.target.value },
                                }))
                              }
                              style={{ padding: "7px 10px", borderRadius: 8, border: "1px solid #c5d6ec" }}
                            />
                            <button
                              type="button"
                              className="lms-btn-primary"
                              disabled={busyKey === `grade-${sub.id}`}
                              onClick={() => handleGradeSubmission(sub, "approved")}
                            >
                              <CheckCircle2 size={14} /> Approve
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <LmsEmptyState icon={ClipboardList} title="No submissions yet" />
                )}
              </LmsCard>
              </div>

              <LmsCard title="Manage Assigned Tasks" subtitle="Edit details, reschedule due dates, or archive tasks">
                {tasks.filter((t) => !t.deleted_at).length ? (
                  <div className="lms-list">
                    {tasks.filter((t) => !t.deleted_at).map((t) => {
                      const batch = batches.find((b) => sameId(b.id, t.batch_id));
                      return (
                        <div key={t.id} className="lms-list-row">
                          <div>
                            <strong>{t.title}</strong>
                            <small>{batch?.name || "Batch"} · Due: {t.due_date ? formatDate(t.due_date) : "No due date"}</small>
                          </div>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button
                              type="button"
                              className="lms-btn-secondary"
                              onClick={() => setEditingTask({ ...t })}
                            >
                              <Edit3 size={13} /> Edit
                            </button>
                            <button
                              type="button"
                              className="lms-btn-danger"
                              disabled={busyKey === `del-task-${t.id}`}
                              onClick={() => handleDeleteTask(t.id)}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <LmsEmptyState icon={ClipboardList} title="No active tasks" />
                )}
              </LmsCard>
            </div>
          )}

          {(activeView === "reviews" || activeView === "questions") && (
            <LmsCard
              title={activeView === "reviews" ? "Project & Assignment Reviews" : "Student Questions & Answers"}
              subtitle="Respond to student doubts and project submissions"
            >
              {projects.length ? (
                <div className="lms-list">
                  {projects.map((q) => (
                    <div key={q.id} className="lms-list-row" style={{ display: "grid", gap: 8 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                        <strong>{q.title || "Student Question / Project"}</strong>
                        <LmsBadge tone={q.status === "answered" ? "success" : "warning"}>{q.status || "open"}</LmsBadge>
                      </div>
                      <small>{q.description || q.details}</small>
                      <div style={{ display: "flex", gap: 8 }}>
                        <input
                          value={replyInputs[q.id] ?? q.review_notes ?? q.feedback ?? ""}
                          onChange={(e) => setReplyInputs((prev) => ({ ...prev, [q.id]: e.target.value }))}
                          placeholder="Write mentor reply or feedback..."
                          style={{ flex: 1, padding: "8px 10px", borderRadius: 8, border: "1px solid #c5d6ec" }}
                        />
                        <button
                          type="button"
                          className="lms-btn-primary"
                          disabled={busyKey === `q-${q.id}`}
                          onClick={() => handleReplyQuestion(q)}
                        >
                          Send Reply
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <LmsEmptyState icon={HelpCircle} title="No items to review" />
              )}
            </LmsCard>
          )}

          {activeView === "chat" && (
            <LmsCard
              title="Batch Chat"
              actions={
                <select
                  value={selectedBatchId}
                  onChange={(e) => setSelectedBatchId(e.target.value)}
                  style={{ padding: "8px 12px", borderRadius: 10, border: "1px solid #c5d6ec" }}
                >
                  {assignedBatches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              }
            >
              <div className="lms-list" style={{ maxHeight: 360, overflowY: "auto", marginBottom: 14 }}>
                {chats
                  .filter((c) => !selectedBatchId || sameId(c.batch_id, selectedBatchId))
                  .map((c) => (
                    <div key={c.id} className="lms-list-row">
                      <div>
                        <strong>
                          {c.sender_name || "Member"} <LmsBadge tone="blue">{c.sender_role || "student"}</LmsBadge>
                        </strong>
                        <small>{c.message}</small>
                      </div>
                      <button
                        type="button"
                        className="lms-btn-danger"
                        onClick={() => handleDeleteChat(c.id)}
                        title="Delete message"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
              </div>
              <form onSubmit={handleSendChat} style={{ display: "flex", gap: 8 }}>
                <input
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  placeholder="Message your batch..."
                  style={{ flex: 1, padding: "10px 12px", borderRadius: 10, border: "1px solid #c5d6ec" }}
                />
                <button type="submit" className="lms-btn-primary" disabled={busyKey === "chat"}>
                  <Send size={14} /> Send
                </button>
              </form>
            </LmsCard>
          )}

          {activeView === "announcements" && (
            <div className="lms-two-col">
              <LmsCard title="Post Announcement">
                <form onSubmit={handlePostAnnouncement} className="lms-form-grid">
                  <label className="lms-field">
                    <span>Title *</span>
                    <input
                      required
                      value={annForm.title}
                      onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
                    />
                  </label>
                  <label className="lms-field">
                    <span>Message *</span>
                    <textarea
                      required
                      rows={4}
                      value={annForm.message}
                      onChange={(e) => setAnnForm({ ...annForm, message: e.target.value })}
                    />
                  </label>
                  <button type="submit" className="lms-btn-primary" disabled={busyKey === "ann"}>
                    Publish Announcement
                  </button>
                </form>
              </LmsCard>
              <LmsCard title="Published Announcements">
                <div className="lms-list">
                  {announcements.map((a) => (
                    <div key={a.id} className="lms-list-row">
                      <div>
                        <strong>{a.title}</strong>
                        <small>{a.message || a.content}</small>
                      </div>
                      <LmsBadge tone="blue">{formatDate(a.created_at)}</LmsBadge>
                    </div>
                  ))}
                </div>
              </LmsCard>
            </div>
          )}

          {activeView === "support" && (
            <div className="lms-two-col">
              <LmsCard title="Create Mentor Support Ticket">
                <form onSubmit={handleCreateSupportTicket} className="lms-form-grid">
                  <label className="lms-field">
                    <span>Subject *</span>
                    <input
                      required
                      value={ticketForm.subject}
                      onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                    />
                  </label>
                  <label className="lms-field">
                    <span>Message *</span>
                    <textarea
                      required
                      rows={4}
                      value={ticketForm.message}
                      onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                    />
                  </label>
                  <button type="submit" className="lms-btn-primary" disabled={busyKey === "ticket"}>
                    Submit Ticket
                  </button>
                </form>
              </LmsCard>
              <LmsCard title="My Support Tickets">
                {tickets.length ? (
                  <div className="lms-list">
                    {tickets.map((t) => (
                      <div key={t.id} className="lms-list-row">
                        <div>
                          <strong>{t.subject}</strong>
                          <small>{t.message}</small>
                        </div>
                        <LmsBadge tone={t.status === "resolved" ? "success" : "blue"}>{t.status}</LmsBadge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <LmsEmptyState icon={LifeBuoy} title="No support tickets" />
                )}
              </LmsCard>
            </div>
          )}

          {activeView === "profile" && (
            <div className="lms-form-grid" style={{ gap: 20 }}>
              <LmsCard title="Mentor Account Summary" subtitle="Your verified instructor workspace">
                <div className="lms-list-row">
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <span className="lms-avatar" style={{ width: 48, height: 48, fontSize: 16 }}>
                      {(user?.name || user?.email || "M").slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <strong>{user?.name || "Mentor"}</strong>
                      <small>{user?.email} · {assignedCourses.length} assigned courses · {assignedBatches.length} batches</small>
                    </div>
                  </div>
                  <LmsBadge tone="blue">Mentor</LmsBadge>
                </div>
              </LmsCard>

              <div className="lms-two-col">
                <LmsCard title="Mentor Profile" subtitle="Update your display name, username, and phone">
                  <form onSubmit={handleSaveProfile} className="lms-form-grid">
                    <label className="lms-field">
                      <span>Full Name</span>
                      <input
                        value={profileForm.name}
                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      />
                    </label>
                    <label className="lms-field">
                      <span>Username</span>
                      <input
                        value={profileForm.username || ""}
                        onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })}
                      />
                    </label>
                    <label className="lms-field">
                      <span>Phone</span>
                      <input
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      />
                    </label>
                    <button type="submit" className="lms-btn-primary" disabled={busyKey === "profile"}>
                      Save Profile
                    </button>
                  </form>
                </LmsCard>

                <LmsCard title="Workspace Preferences" subtitle="Configure mentor notifications">
                  <div className="lms-form-grid">
                    <label className="lms-switch-row">
                      <div>
                        <strong>Submission Alerts</strong>
                        <small>Highlight pending task evaluations</small>
                      </div>
                      <input
                        type="checkbox"
                        checked={mentorPrefs.evalAlerts}
                        onChange={(e) => setMentorPrefs({ ...mentorPrefs, evalAlerts: e.target.checked })}
                      />
                    </label>
                    <label className="lms-switch-row">
                      <div>
                        <strong>Student Q&amp;A Alerts</strong>
                        <small>Show new student questions in topbar</small>
                      </div>
                      <input
                        type="checkbox"
                        checked={mentorPrefs.questionAlerts}
                        onChange={(e) => setMentorPrefs({ ...mentorPrefs, questionAlerts: e.target.checked })}
                      />
                    </label>
                    <label className="lms-switch-row">
                      <div>
                        <strong>Weekly Batch Digest</strong>
                        <small>Track cohort attendance &amp; progress</small>
                      </div>
                      <input
                        type="checkbox"
                        checked={mentorPrefs.weeklyDigest}
                        onChange={(e) => setMentorPrefs({ ...mentorPrefs, weeklyDigest: e.target.checked })}
                      />
                    </label>
                  </div>
                </LmsCard>
              </div>

              <LmsCard title="Security & Password" subtitle="Update your mentor account password">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (pwdForm.next !== pwdForm.confirm) return showToast("Passwords do not match.", "error");
                    await updatePassword(pwdForm.next);
                    setPwdForm({ next: "", confirm: "" });
                    showToast("Password updated.");
                  }}
                  className="lms-form-row"
                >
                  <label className="lms-field">
                    <span>New Password</span>
                    <input
                      type="password"
                      minLength={8}
                      required
                      value={pwdForm.next}
                      onChange={(e) => setPwdForm({ ...pwdForm, next: e.target.value })}
                    />
                  </label>
                  <label className="lms-field">
                    <span>Confirm Password</span>
                    <input
                      type="password"
                      minLength={8}
                      required
                      value={pwdForm.confirm}
                      onChange={(e) => setPwdForm({ ...pwdForm, confirm: e.target.value })}
                    />
                  </label>
                  <div style={{ display: "flex", alignItems: "flex-end" }}>
                    <button type="submit" className="lms-btn-primary">
                      Update Password
                    </button>
                  </div>
                </form>
              </LmsCard>
            </div>
          )}
        </>
      )}
      {selectedStudent && (
        <MentorStudentDrawer
          student={selectedStudent}
          mentorUser={user}
          submissions={submissions}
          onClose={() => setSelectedStudent(null)}
        />
      )}
      <LmsModal
        isOpen={Boolean(editingTask)}
        title="Edit Assignment"
        onClose={() => setEditingTask(null)}
      >
        {editingTask && (
          <form onSubmit={handleUpdateTask} className="lms-form-grid">
            <label className="lms-field">
              <span>Batch</span>
              <select
                value={editingTask.batch_id || ""}
                onChange={(e) => setEditingTask({ ...editingTask, batch_id: e.target.value })}
              >
                {assignedBatches.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </label>
            <label className="lms-field">
              <span>Task Title *</span>
              <input
                required
                value={editingTask.title || ""}
                onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
              />
            </label>
            <label className="lms-field">
              <span>Instructions</span>
              <textarea
                rows={3}
                value={editingTask.description || ""}
                onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
              />
            </label>
            <label className="lms-field">
              <span>Due Date</span>
              <input
                type="date"
                value={editingTask.due_date ? String(editingTask.due_date).slice(0, 10) : ""}
                onChange={(e) => setEditingTask({ ...editingTask, due_date: e.target.value })}
              />
            </label>
            <button type="submit" className="lms-btn-primary" disabled={busyKey === `edit-task-${editingTask.id}`}>
              {busyKey === `edit-task-${editingTask.id}` ? "Saving..." : "Save Changes"}
            </button>
          </form>
        )}
      </LmsModal>
    </LmsPortalLayout>
  );
}
