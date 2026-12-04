import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Coins,
  Compass,
  Copy,
  ExternalLink,
  Flame,
  Gift,
  HelpCircle,
  LayoutDashboard,
  LifeBuoy,
  Maximize2,
  Megaphone,
  MessageSquare,
  Play,
  Send,
  Settings,
  ShoppingBag,
  Sparkles,
  Trophy,
  Upload,
  Users,
} from "lucide-react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import CoursePurchaseModal from "../../components/CoursePurchaseModal.jsx";
import {
  LmsAlert,
  LmsBadge,
  LmsBarChart,
  LmsCard,
  LmsDashboardSkeleton,
  LmsDonutChart,
  LmsEmptyState,
  LmsProgressBar,
  LmsStatCard,
} from "../../components/LmsSharedUI.jsx";
import { useLmsAuth } from "../../context/LmsAuthContext.jsx";
import LmsPortalLayout from "../../layouts/LmsPortalLayout.jsx";
import { scaledPassMark } from "../../services/academicMetrics.js";
import { updatePassword } from "../../services/authService.js";
import { getEmbeddableMediaUrl } from "../../services/contentService.js";
import {
  formatDate,
  formatDateTime,
  formatMoney,
  formatNumber,
  matchesText,
  parseIdList,
  parseJsonDeep,
  safeSelect,
  sameId,
  userFriendlyError,
} from "../../services/portalUtils.js";
import { createReferralCode, createReferralText, referralLink } from "../../services/referralService.js";
import {
  getLmsPlatformClient,
  resolveLmsAssetUrl,
  uploadPrivateStorageFile,
} from "../../services/supabaseClient.js";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "catalog", label: "Course Catalog", icon: Compass },
  { id: "courses", label: "My Courses", icon: BookOpen },
  { id: "learn", label: "Learning Player", icon: Play },
  { id: "tasks", label: "Tasks & Assignments", icon: ClipboardList },
  { id: "questions", label: "Discussions & Q&A", icon: HelpCircle },
  { id: "batch", label: "Batch & Chat", icon: Users },
  { id: "announcements", label: "Announcements", icon: Megaphone },
  { id: "shop", label: "Shop & Rewards", icon: ShoppingBag },
  { id: "referral", label: "Referral", icon: Gift },
  { id: "leaderboard", label: "Leaderboard", icon: Trophy },
  { id: "support", label: "Support Tickets", icon: LifeBuoy },
  { id: "profile", label: "Profile & Settings", icon: Settings },
];

function parseCourseModules(modulesField) {
  const parsed = parseJsonDeep(modulesField, 3);
  return Array.isArray(parsed) ? parsed : [];
}

function isStudentVisibleCourse(course) {
  return Boolean(course) && !course.deleted_at && String(course?.status || "").toLowerCase() === "active";
}

export default function StudentPortal() {
  const { user, setUser, refreshProfile } = useLmsAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const routeSegment = location.pathname.replace(/^\/lms\/student\/?/, "").split("/")[0];
  const initialView = routeSegment && NAV_ITEMS.some((n) => n.id === routeSegment)
    ? routeSegment
    : searchParams.get("view") || "dashboard";

  const [activeView, setActiveView] = useState(initialView);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [alert, setAlert] = useState({ tone: "info", message: "" });

  // Data state
  const [catalogCourses, setCatalogCourses] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [progressRows, setProgressRows] = useState([]);
  const [quizAttempts, setQuizAttempts] = useState([]);
  const [batches, setBatches] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [chats, setChats] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [shopItems, setShopItems] = useState([]);
  const [shopPurchases, setShopPurchases] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [ticketMessages, setTicketMessages] = useState([]);
  const [walletSummary, setWalletSummary] = useState(null);

  // Interactive states
  const [catalogSearch, setCatalogSearch] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState(searchParams.get("course") || "");
  const [selectedLessonKey, setSelectedLessonKey] = useState("");
  const [purchaseCourse, setPurchaseCourse] = useState(null);
  const [taskInputs, setTaskInputs] = useState({});
  const [taskFiles, setTaskFiles] = useState({});
  const [chatText, setChatText] = useState("");
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [questionForm, setQuestionForm] = useState({ courseId: "", title: "", details: "", link: "" });
  const [ticketForm, setTicketForm] = useState({ category: "Course & Learning", subject: "", message: "" });
  const [ticketFile, setTicketFile] = useState(null);
  const [activeTicketId, setActiveTicketId] = useState("");
  const [replyText, setReplyText] = useState("");
  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    username: user?.username || "",
    phone: user?.phone || "",
  });
  const [pwdForm, setPwdForm] = useState({ next: "", confirm: "" });
  const [prefs, setPrefs] = useState(() => {
    try {
      return (
        JSON.parse(window.localStorage.getItem("jenovate_student_prefs") || "null") || {
          weeklyGoalHours: 8,
          streakReminders: true,
          courseUpdates: true,
        }
      );
    } catch {
      return { weeklyGoalHours: 8, streakReminders: true, courseUpdates: true };
    }
  });
  const sliderRef = useRef(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [busyKey, setBusyKey] = useState("");

  useEffect(() => {
    if (routeSegment && NAV_ITEMS.some((n) => n.id === routeSegment)) {
      setActiveView(routeSegment);
    }
  }, [routeSegment]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || "",
        username: user.username || "",
        phone: user.phone || "",
      });
    }
  }, [user?.id, user?.name, user?.username, user?.phone]);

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
        // Daily streak/reward sync (await safely — PostgrestBuilder has .then, not .catch)
        let dailyReward = null;
        try {
          const { data: rewardData } = await client.rpc("lms_claim_daily_login_reward", {
            target_user_id: user.id,
          });
          dailyReward = rewardData || null;
        } catch {
          dailyReward = null;
        }

        const [
          catalogRes,
          walletRes,
          lbRes,
          coursesRows,
          enrollmentRows,
          progressList,
          quizList,
          batchRows,
          taskRows,
          subRows,
          chatRows,
          annRows,
          qRows,
          shopRows,
          purchaseRows,
          ticketRows,
          msgRows,
        ] = await Promise.all([
          client.rpc("lms_course_catalog").then((r) => (r.error ? [] : r.data || []), () => []),
          client.rpc("lms_student_wallet_summary").then((r) => (r.error ? null : Array.isArray(r.data) ? r.data[0] : r.data), () => null),
          client.rpc("lms_student_leaderboard").then((r) => (r.error ? [] : r.data || []), () => []),
          safeSelect(client, "courses", "*", {
            filter: (q) => q.ilike("status", "active").is("deleted_at", null),
            order: "created_at",
          }),
          safeSelect(client, "user_courses", "*", {
            filter: (q) => q.or(`user_id.eq.${user.id},student_id.eq.${user.id}`),
            order: "created_at",
          }),
          safeSelect(client, "student_course_progress", "*", {
            filter: (q) => q.eq("student_id", user.id),
          }),
          safeSelect(client, "student_quiz_attempts", "*", {
            filter: (q) => q.eq("student_id", user.id),
            order: "created_at",
          }),
          safeSelect(client, "batches", "*", { order: "created_at" }),
          safeSelect(client, "batch_tasks", "*", { order: "created_at" }),
          safeSelect(client, "task_submissions", "*", {
            filter: (q) => q.eq("student_id", user.id),
            order: "created_at",
          }),
          safeSelect(client, "batch_chats", "*", { order: "created_at", ascending: true, limit: 150 }),
          safeSelect(client, "announcements", "*", { order: "created_at" }),
          safeSelect(client, "projects", "*", {
            filter: (q) => q.or(`user_id.eq.${user.id},student_id.eq.${user.id}`),
            order: "created_at",
          }).catch(() => []),
          safeSelect(client, "shop_items", "*", {
            filter: (q) => q.is("deleted_at", null),
            order: "created_at",
          }),
          safeSelect(client, "shop_purchases", "*", {
            filter: (q) => q.eq("user_id", user.id),
            order: "created_at",
          }),
          safeSelect(client, "support_tickets", "*", {
            filter: (q) => q.or(`user_id.eq.${user.id},requester_id.eq.${user.id}`),
            order: "created_at",
          }),
          safeSelect(client, "support_messages", "*", { order: "created_at", ascending: true }),
        ]);

        setCatalogCourses(catalogRes.length ? catalogRes : coursesRows);
        setAllCourses(coursesRows);
        setEnrollments(enrollmentRows);
        setProgressRows(progressList);
        setQuizAttempts(quizList);
        setBatches(batchRows);
        setTasks(taskRows);
        setSubmissions(subRows);
        setChats(chatRows);
        setAnnouncements(annRows);
        setQuestions(qRows);
        setShopItems(shopRows.filter((item) => !item.deleted_at));
        setShopPurchases(purchaseRows);
        setLeaderboard(lbRes);
        setTickets(ticketRows);
        setTicketMessages(msgRows);

        if (walletRes || dailyReward) {
          if (walletRes) setWalletSummary(walletRes);
          setUser((prev) =>
            prev
              ? {
                  ...prev,
                  coins: Number(walletRes?.coins ?? dailyReward?.coins ?? prev.coins ?? 0),
                  streak_count: Number(dailyReward?.streak_count ?? prev.streak_count ?? 0),
                  referral_key: walletRes?.referral_key || prev.referral_key || walletRes?.referral_code,
                }
              : prev
          );
        }
      } catch (err) {
        showToast(userFriendlyError(err, "Unable to load student portal data."), "error");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user?.id, setUser, showToast]
  );

  useEffect(() => {
    loadAllData(false);
  }, [loadAllData]);

  // Enrolled courses calculation (preserving strict active-course + enrollment rules)
  const enrolledCourseIds = useMemo(() => {
    const ids = new Set(parseIdList(user?.course_ids));
    enrollments.forEach((e) => {
      if (String(e.status || "active").toLowerCase() !== "removed" && e.course_id) {
        ids.add(String(e.course_id));
      }
    });
    return ids;
  }, [user?.course_ids, enrollments]);

  const myCourses = useMemo(() => {
    const source = allCourses.length ? allCourses : catalogCourses;
    return source.filter((c) => enrolledCourseIds.has(String(c.id)) && isStudentVisibleCourse(c));
  }, [allCourses, catalogCourses, enrolledCourseIds]);

  const activeLearnCourse = useMemo(() => {
    if (!myCourses.length) return null;
    if (selectedCourseId) {
      const found = myCourses.find((c) => sameId(c.id, selectedCourseId));
      if (found) return found;
    }
    return myCourses[0];
  }, [myCourses, selectedCourseId]);

  const activeModules = useMemo(
    () => (activeLearnCourse ? parseCourseModules(activeLearnCourse.modules) : []),
    [activeLearnCourse]
  );

  const flatLessons = useMemo(() => {
    const list = [];
    activeModules.forEach((mod, mIdx) => {
      const lessons = Array.isArray(mod.lessons) ? mod.lessons : [];
      lessons.forEach((lesson, lIdx) => {
        list.push({
          key: `${mIdx}:${lIdx}`,
          moduleIndex: mIdx,
          lessonIndex: lIdx,
          module: mod,
          lesson,
          title: lesson.title || `Lesson ${lIdx + 1}`,
        });
      });
    });
    return list;
  }, [activeModules]);

  const activeLesson = useMemo(() => {
    if (!flatLessons.length) return null;
    return flatLessons.find((l) => l.key === selectedLessonKey) || flatLessons[0];
  }, [flatLessons, selectedLessonKey]);

  const scopedBatches = useMemo(() => {
    const ids = new Set([
      ...(user?.batch_id ? [String(user.batch_id)] : []),
      ...enrollments.map((e) => String(e.batch_id || "")).filter(Boolean),
    ]);
    const list = batches.filter((b) => ids.has(String(b.id)));
    return list.length ? list : batches;
  }, [batches, user?.batch_id, enrollments]);

  useEffect(() => {
    if (!selectedBatchId && scopedBatches.length) {
      setSelectedBatchId(String(scopedBatches[0].id));
    }
  }, [scopedBatches, selectedBatchId]);

  const getCourseProgressPct = useCallback(
    (course) => {
      const row = progressRows.find((p) => sameId(p.course_id, course.id));
      const modules = parseCourseModules(course.modules);
      const totalLessons = modules.reduce((acc, m) => acc + (Array.isArray(m.lessons) ? m.lessons.length : 0), 0);
      const completed = Array.isArray(row?.completed_lessons) ? row.completed_lessons.length : 0;
      if (!totalLessons) return row?.quiz_completed ? 100 : 0;
      return Math.min(100, Math.round((completed / totalLessons) * 100));
    },
    [progressRows]
  );

  const overallProgressPct = useMemo(() => {
    if (!myCourses.length) return 0;
    const sum = myCourses.reduce((acc, c) => acc + getCourseProgressPct(c), 0);
    return Math.round(sum / myCourses.length);
  }, [myCourses, getCourseProgressPct]);

  function selectView(viewId, extraParams = {}) {
    setActiveView(viewId);
    const next = new URLSearchParams(searchParams);
    next.set("view", viewId);
    Object.entries(extraParams).forEach(([k, v]) => {
      if (v) next.set(k, v);
    });
    setSearchParams(next, { replace: true });
    navigate(`/lms/student/${viewId}${next.toString() ? `?${next.toString()}` : ""}`, { replace: true });
  }

  // Handlers
  async function handleMarkLessonComplete(course, lessonKey) {
    setBusyKey("lesson");
    try {
      const client = getLmsPlatformClient();
      const existing = progressRows.find((p) => sameId(p.course_id, course.id));
      const completed = new Set(Array.isArray(existing?.completed_lessons) ? existing.completed_lessons : []);
      completed.add(lessonKey);
      const payload = {
        student_id: user.id,
        course_id: course.id,
        completed_lessons: Array.from(completed),
        completed_modules: Array.isArray(existing?.completed_modules) ? existing.completed_modules : [],
        updated_at: new Date().toISOString(),
      };
      const { error } = await client
        .from("student_course_progress")
        .upsert(payload, { onConflict: "student_id,course_id" });
      if (error) throw error;
      showToast("Lesson marked complete!");
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Could not save lesson progress."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleSubmitQuiz(course, mod) {
    const quiz = mod?.quiz;
    const qs = Array.isArray(quiz?.questions) ? quiz.questions : [];
    if (!qs.length) return;
    setBusyKey("quiz");
    try {
      let score = 0;
      qs.forEach((q, idx) => {
        const chosen = quizAnswers[idx];
        if (String(chosen) === String(q.correct_index ?? q.answer ?? q.correctOption)) {
          score += Number(q.marks || 1);
        }
      });
      const maxScore = qs.reduce((acc, q) => acc + Number(q.marks || 1), 0);
      const passMark = scaledPassMark(quiz.pass_marks, quiz.total_marks || maxScore, maxScore);
      const passed = score >= passMark;

      const client = getLmsPlatformClient();
      await client.from("student_quiz_attempts").insert({
        student_id: user.id,
        course_id: course.id,
        module_id: mod.id || mod.title,
        score,
        total: maxScore,
        pass_score: passMark,
        passed,
        answers: quizAnswers,
        created_at: new Date().toISOString(),
      });

      await client.from("student_course_progress").upsert(
        {
          student_id: user.id,
          course_id: course.id,
          quiz_completed: passed,
          quiz_score: maxScore ? Math.round((score / maxScore) * 100) : 0,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "student_id,course_id" }
      );

      setQuizResult({ score, maxScore, passMark, passed });
      showToast(passed ? `Quiz passed! Score: ${score}/${maxScore}` : `Score: ${score}/${maxScore}. Try again!`, passed ? "success" : "info");
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to save quiz attempt."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleSubmitTask(task) {
    const linkValue = (taskInputs[task.id] || "").trim();
    const file = taskFiles[task.id];
    if (!linkValue && !file) {
      showToast("Provide a submission link or upload a file first.", "error");
      return;
    }
    setBusyKey(`task-${task.id}`);
    try {
      let finalLink = linkValue;
      if (file) {
        finalLink = await uploadPrivateStorageFile("assignment-submissions", file, `${user.id}/${task.id}`);
      }
      const { error } = await getLmsPlatformClient().rpc("lms_submit_task_once", {
        target_task_id: task.id,
        target_student_id: user.id,
        submission_drive_link: finalLink,
      });
      if (error) throw error;
      showToast("Task submitted successfully!");
      setTaskInputs((prev) => ({ ...prev, [task.id]: "" }));
      setTaskFiles((prev) => ({ ...prev, [task.id]: null }));
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Task submission failed."), "error");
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
        sender_role: "student",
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

  async function handleAskQuestion(e) {
    e.preventDefault();
    const courseId = questionForm.courseId || myCourses[0]?.id || "";
    if (!courseId || !questionForm.title.trim()) return;
    setBusyKey("question");
    try {
      const { error } = await getLmsPlatformClient().rpc("lms_submit_student_question", {
        target_user_id: user.id,
        target_course_id: courseId,
        question_title: questionForm.title.trim(),
        question_description: questionForm.details.trim(),
        question_link: questionForm.link.trim() || null,
      });
      if (error) throw error;
      showToast("Question submitted to mentors!");
      setQuestionForm({ courseId, title: "", details: "", link: "" });
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to submit question."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handlePurchaseShopItem(item) {
    setBusyKey(`shop-${item.id}`);
    try {
      const { data, error } = await getLmsPlatformClient().rpc("lms_purchase_shop_item", {
        target_item_id: item.id,
      });
      if (error) throw error;
      const result = Array.isArray(data) ? data[0] : data;
      if (result?.coins !== undefined) {
        setUser((prev) => (prev ? { ...prev, coins: Number(result.coins) } : prev));
      }
      showToast("Reward redeemed and added to your profile!");
      await loadAllData(true);
    } catch (err) {
      const msg = String(err?.message || "");
      showToast(
        /duplicate|unique/i.test(msg)
          ? "You have already redeemed this reward."
          : userFriendlyError(err, "Unable to redeem reward."),
        "error"
      );
    } finally {
      setBusyKey("");
    }
  }

  async function handleCreateTicket(e) {
    e.preventDefault();
    setBusyKey("ticket");
    try {
      let attachmentUrl = "";
      if (ticketFile) {
        attachmentUrl = await uploadPrivateStorageFile("support-attachments", ticketFile, user.id);
      }
      const { error } = await getLmsPlatformClient().rpc("lms_support_create_ticket", {
        requester_user_id: user.id,
        requester_role: "student",
        ticket_category: ticketForm.category,
        ticket_subject: ticketForm.subject.trim(),
        ticket_message: ticketForm.message.trim(),
        ticket_attachment_url: attachmentUrl || null,
      });
      if (error) throw error;
      showToast("Support ticket created.");
      setTicketForm({ category: "Course & Learning", subject: "", message: "" });
      setTicketFile(null);
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to create support ticket."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleReplyTicket(e) {
    e.preventDefault();
    if (!activeTicketId || !replyText.trim()) return;
    setBusyKey("reply");
    try {
      const { error } = await getLmsPlatformClient().rpc("lms_support_reply", {
        actor_user_id: user.id,
        actor_role: "student",
        target_ticket_id: activeTicketId,
        reply_message: replyText.trim(),
        reply_attachment_url: null,
        next_status: null,
        next_priority: null,
      });
      if (error) throw error;
      setReplyText("");
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to send reply."), "error");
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
        profile_username: profileForm.username.trim() || null,
        profile_phone: profileForm.phone.trim() || null,
      });
      if (error) throw error;
      await refreshProfile();
      showToast("Profile updated successfully.");
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to update profile."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleUpdatePassword(e) {
    e.preventDefault();
    if (pwdForm.next !== pwdForm.confirm) {
      showToast("New passwords do not match.", "error");
      return;
    }
    setBusyKey("pwd");
    try {
      await updatePassword(pwdForm.next);
      setPwdForm({ next: "", confirm: "" });
      showToast("Password updated successfully.");
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to update password."), "error");
    } finally {
      setBusyKey("");
    }
  }

  const currentTitle = NAV_ITEMS.find((n) => n.id === activeView)?.label || "Student Dashboard";
  const referralCode = createReferralCode({
    ...user,
    referral_key: walletSummary?.referral_key || user?.referral_key || walletSummary?.referral_code,
  });
  const refUrl = referralCode ? referralLink(referralCode) : "";
  const refShareText = referralCode
    ? createReferralText({ ...user, referral_key: referralCode, referral_link: refUrl })
    : "";

  const totalModulesCount = myCourses.reduce((acc, c) => acc + parseCourseModules(c.modules).length, 0);
  const completedModulesCount = progressRows.reduce(
    (acc, p) => acc + (Array.isArray(p.completed_modules) ? p.completed_modules.length : 0),
    0
  );
  const pendingTasksCount = tasks.filter((t) => !submissions.some((s) => sameId(s.task_id, t.id))).length;
  const passedQuizzesCount = quizAttempts.filter((q) => q.passed).length;

  const studentNotifications = [
    ...announcements.slice(0, 3).map((a) => ({
      id: `ann-${a.id}`,
      title: a.title || "Announcement",
      subtitle: formatDate(a.created_at),
      view: "announcements",
    })),
    ...tasks
      .filter((t) => !submissions.some((s) => sameId(s.task_id, t.id)))
      .slice(0, 2)
      .map((t) => ({
        id: `task-${t.id}`,
        title: `Pending: ${t.title}`,
        subtitle: t.due_date ? `Due ${formatDate(t.due_date)}` : "Open task",
        view: "tasks",
      })),
  ];

  return (
    <LmsPortalLayout
      portalLabel="Student"
      navItems={NAV_ITEMS}
      activeView={activeView}
      onSelectView={(v) => selectView(v)}
      pageTitle={currentTitle}
      onRefresh={() => loadAllData(true)}
      refreshing={refreshing}
      searchQuery={catalogSearch}
      onSearchChange={(q) => setCatalogSearch(q)}
      searchPlaceholder="Search courses..."
      notifications={studentNotifications}
    >
      {alert.message && (
        <LmsAlert tone={alert.tone} message={alert.message} onClose={() => setAlert({ tone: "info", message: "" })} />
      )}

      {loading ? (
        <LmsDashboardSkeleton />
      ) : (
        <>
          {activeView === "dashboard" && (
            <>
              <div className="role-dashboard-welcome"><h2>Your learning, at a glance.</h2><p>Track your progress and pick up where you left off.</p></div>
              <div className="lms-stats-grid">
                <LmsStatCard icon={BookOpen} label="Enrolled Courses" value={myCourses.length} hint="Active programs" tone="purple" />
                <LmsStatCard
                  icon={Award}
                  label="Learning Progress"
                  value={`${overallProgressPct}%`}
                  hint={`${completedModulesCount}/${totalModulesCount} modules`}
                  tone="green"
                />
                <LmsStatCard
                  icon={ClipboardList}
                  label="Pending Tasks"
                  value={pendingTasksCount}
                  hint={`${submissions.length} submitted`}
                  tone="gold"
                />
                <LmsStatCard
                  icon={Trophy}
                  label="Quizzes Passed"
                  value={passedQuizzesCount}
                  hint={`${quizAttempts.length} total attempts`}
                  tone="navy"
                />
              </div>

              {/* 7-Day Weekly Streak Fire Tracker */}
              <section className="lms-streak-card" aria-label="7-day learning streak">
                <div className="lms-streak-header">
                  <div className="lms-streak-title">
                    <span className="lms-streak-hero-flame" aria-hidden="true">
                      <Flame size={22} />
                    </span>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>
                        {Number(user?.streak_count || 0)}-Day Learning Streak
                      </h3>
                      <p style={{ margin: "2px 0 0", fontSize: 12.5, color: "#8992A5" }}>
                        Log in daily to light up all 7 days and earn +10 coins every day.
                      </p>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <LmsBadge tone="warning">{formatNumber(user?.coins || 0)} Coins</LmsBadge>
                    <LmsBadge tone="success">
                      {Math.min(7, Number(user?.streak_count || 0))}/7 This Week
                    </LmsBadge>
                  </div>
                </div>

                <div className="lms-streak-days">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, idx) => {
                    const jsDay = new Date().getDay(); // 0=Sun..6=Sat
                    const todayIdx = jsDay === 0 ? 6 : jsDay - 1;
                    const streakLen = Math.min(7, Math.max(0, Number(user?.streak_count || 0)));
                    const litCount = streakLen;
                    const isLit = idx <= todayIdx && idx > todayIdx - litCount;
                    const isToday = idx === todayIdx;
                    return (
                      <div
                        key={day}
                        className={`lms-streak-day ${isLit ? "is-lit" : ""} ${isToday ? "is-today" : ""}`}
                      >
                        <span className="lms-streak-day-flame" aria-hidden="true">
                          <Flame size={17} />
                        </span>
                        <span>{day}</span>
                      </div>
                    );
                  })}
                </div>
              </section>

              <div className="lms-analytics-grid">
                <LmsCard title="Course Progress Analytics" subtitle="Live completion across your enrolled courses">
                  <LmsBarChart
                    items={myCourses.map((c) => ({
                      id: c.id,
                      label: c.title,
                      value: getCourseProgressPct(c),
                    }))}
                    emptyLabel="Enroll in a course to track lesson completion."
                  />
                </LmsCard>

                <LmsCard title="Tasks & Assessments" subtitle="Real submission and quiz breakdown">
                  <LmsDonutChart
                    centerLabel="Items"
                    centerValue={String(submissions.length + pendingTasksCount + passedQuizzesCount)}
                    segments={[
                      { label: "Submitted Tasks", value: submissions.length, color: "#16A36A" },
                      { label: "Pending Tasks", value: pendingTasksCount, color: "#F0A43A" },
                      { label: "Passed Quizzes", value: passedQuizzesCount, color: "#6D4AFF" },
                    ]}
                  />
                </LmsCard>
              </div>

              {/* Interactive Featured Courses Slider */}
              {catalogCourses.length > 0 && (
                <LmsCard
                  title="Explore Programs"
                  subtitle="Slide through available Jenovate courses"
                  actions={
                    <div className="lms-slider-nav">
                      <button
                        type="button"
                        className="lms-icon-btn"
                        aria-label="Slide left"
                        onClick={() => sliderRef.current?.scrollBy({ left: -300, behavior: "smooth" })}
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        type="button"
                        className="lms-icon-btn"
                        aria-label="Slide right"
                        onClick={() => sliderRef.current?.scrollBy({ left: 300, behavior: "smooth" })}
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  }
                >
                  <div className="lms-slider-wrap">
                    <div ref={sliderRef} className="lms-slider-track">
                      {catalogCourses.slice(0, 8).map((course) => {
                        const owned = enrolledCourseIds.has(String(course.id));
                        return (
                          <article key={course.id} className="lms-course-card">
                            <div className="lms-course-thumb">
                              {course.thumbnail_url && <img src={course.thumbnail_url} alt={course.title} loading="lazy" />}
                            </div>
                            <div className="lms-course-body">
                              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                                <LmsBadge tone="purple">{course.category || "Program"}</LmsBadge>
                                {owned && <LmsBadge tone="success">Enrolled</LmsBadge>}
                              </div>
                              <h4>{course.title}</h4>
                              <div className="lms-course-footer">
                                <strong>{course.price ? formatMoney(course.price) : "Included"}</strong>
                                {owned ? (
                                  <button
                                    type="button"
                                    className="lms-btn-secondary"
                                    onClick={() => {
                                      setSelectedCourseId(String(course.id));
                                      selectView("learn", { course: course.id });
                                    }}
                                  >
                                    Open <Play size={13} />
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    className="lms-btn-primary"
                                    onClick={() => setPurchaseCourse(course)}
                                  >
                                    Buy Now
                                  </button>
                                )}
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                </LmsCard>
              )}

              <div className="lms-two-col">
                <LmsCard
                  title="My Active Courses"
                  subtitle="Jump back into your lessons"
                  actions={
                    <button type="button" className="lms-btn-link" onClick={() => selectView("courses")}>
                      View all
                    </button>
                  }
                >
                  {myCourses.length ? (
                    <div className="lms-list">
                      {myCourses.slice(0, 4).map((course) => (
                        <div key={course.id} className="lms-list-row">
                          <div style={{ flex: 1, minWidth: 180 }}>
                            <strong>{course.title}</strong>
                            <LmsProgressBar value={getCourseProgressPct(course)} />
                          </div>
                          <button
                            type="button"
                            className="lms-btn-primary"
                            onClick={() => {
                              setSelectedCourseId(String(course.id));
                              selectView("learn", { course: course.id });
                            }}
                          >
                            <Play size={14} /> Continue
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <LmsEmptyState
                      icon={BookOpen}
                      title="No enrolled courses yet"
                      detail="Browse the Course Catalog to enroll and start learning."
                      action={
                        <button type="button" className="lms-btn-primary" onClick={() => selectView("catalog")}>
                          Explore Catalog
                        </button>
                      }
                    />
                  )}
                </LmsCard>

                <LmsCard
                  title="Recent Announcements & Tasks"
                  subtitle="Latest updates from your mentors"
                  actions={
                    <button type="button" className="lms-btn-link" onClick={() => selectView("tasks")}>
                      All tasks
                    </button>
                  }
                >
                  {announcements.length || tasks.length ? (
                    <div className="lms-list">
                      {announcements.slice(0, 2).map((a) => (
                        <div key={a.id} className="lms-list-row">
                          <div>
                            <strong>{a.title || "Announcement"}</strong>
                            <small>{a.message || a.content}</small>
                          </div>
                          <LmsBadge tone="blue">{formatDate(a.created_at)}</LmsBadge>
                        </div>
                      ))}
                      {tasks.slice(0, 2).map((t) => {
                        const sub = submissions.find((s) => sameId(s.task_id, t.id));
                        return (
                          <div key={t.id} className="lms-list-row">
                            <div>
                              <strong>{t.title}</strong>
                              <small>Due: {t.due_date ? formatDate(t.due_date) : "Open"}</small>
                            </div>
                            <LmsBadge tone={sub ? "success" : "warning"}>{sub ? sub.status || "Submitted" : "Pending"}</LmsBadge>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <LmsEmptyState icon={Megaphone} title="All caught up" detail="No pending announcements or tasks." />
                  )}
                </LmsCard>
              </div>
            </>
          )}

          {activeView === "catalog" && (
            <LmsCard
              title="Course Catalog"
              subtitle="Browse active Jenovate programs and enroll securely via Cashfree"
              actions={
                <input
                  type="search"
                  placeholder="Search courses..."
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  style={{ padding: "8px 12px", borderRadius: 10, border: "1px solid #c5d6ec", fontSize: 13 }}
                />
              }
            >
              <div className="lms-course-grid">
                {catalogCourses
                  .filter((c) => matchesText(catalogSearch, c.title, c.category, c.description))
                  .map((course) => {
                    const owned = enrolledCourseIds.has(String(course.id));
                    return (
                      <article key={course.id} className="lms-course-card">
                        <div className="lms-course-thumb">
                          {course.thumbnail_url && <img src={course.thumbnail_url} alt={course.title} loading="lazy" />}
                        </div>
                        <div className="lms-course-body">
                          <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                            <LmsBadge tone="blue">{course.category || "Program"}</LmsBadge>
                            {owned && <LmsBadge tone="success">Enrolled</LmsBadge>}
                          </div>
                          <h4>{course.title}</h4>
                          <p>{course.description || "Guided mentor-led curriculum with hands-on projects."}</p>
                          <div className="lms-course-footer">
                            <strong>{course.price ? formatMoney(course.price) : "Included"}</strong>
                            {owned ? (
                              <button
                                type="button"
                                className="lms-btn-secondary"
                                onClick={() => {
                                  setSelectedCourseId(String(course.id));
                                  selectView("learn", { course: course.id });
                                }}
                              >
                                Continue <Play size={14} />
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="lms-btn-primary"
                                onClick={() => setPurchaseCourse(course)}
                              >
                                Buy Now
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
              </div>
            </LmsCard>
          )}

          {activeView === "courses" && (
            <LmsCard title="My Courses" subtitle="Your active enrolled programs">
              {myCourses.length ? (
                <div className="lms-course-grid">
                  {myCourses.map((course) => (
                    <article key={course.id} className="lms-course-card">
                      <div className="lms-course-thumb">
                        {course.thumbnail_url && <img src={course.thumbnail_url} alt={course.title} loading="lazy" />}
                      </div>
                      <div className="lms-course-body">
                        <LmsBadge tone="blue">{course.category || "Course"}</LmsBadge>
                        <h4>{course.title}</h4>
                        <LmsProgressBar value={getCourseProgressPct(course)} label="Completion" />
                        <div className="lms-course-footer">
                          <small className="lms-muted">{course.duration || "Self-paced"}</small>
                          <button
                            type="button"
                            className="lms-btn-primary"
                            onClick={() => {
                              setSelectedCourseId(String(course.id));
                              selectView("learn", { course: course.id });
                            }}
                          >
                            Open Player <Play size={14} />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <LmsEmptyState
                  icon={BookOpen}
                  title="No enrolled courses"
                  detail="Enroll in a course from the catalog to start learning."
                  action={
                    <button type="button" className="lms-btn-primary" onClick={() => selectView("catalog")}>
                      Browse Catalog
                    </button>
                  }
                />
              )}
            </LmsCard>
          )}

          {activeView === "learn" && (
            <LmsCard
              title={activeLearnCourse?.title || "Learning Player"}
              subtitle={activeLearnCourse ? `${activeModules.length} modules` : "Select an enrolled course"}
              actions={
                myCourses.length > 1 && (
                  <select
                    value={activeLearnCourse?.id || ""}
                    onChange={(e) => {
                      setSelectedCourseId(e.target.value);
                      setSelectedLessonKey("");
                      setQuizResult(null);
                    }}
                    style={{ padding: "8px 12px", borderRadius: 10, border: "1px solid #c5d6ec", fontSize: 13 }}
                  >
                    {myCourses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                )
              }
            >
              {!activeLearnCourse ? (
                <LmsEmptyState icon={Play} title="No enrolled course selected" detail="Enroll in a course first." />
              ) : (
                <div className="lms-player-grid">
                  <div>
                    {activeModules.length ? (
                      activeModules.map((mod, mIdx) => {
                        const lessons = Array.isArray(mod.lessons) ? mod.lessons : [];
                        const progressRow = progressRows.find((p) => sameId(p.course_id, activeLearnCourse.id));
                        const doneSet = new Set(Array.isArray(progressRow?.completed_lessons) ? progressRow.completed_lessons : []);
                        return (
                          <div key={mIdx} className="lms-module-group">
                            <div className="lms-module-title">
                              {mIdx + 1}. {mod.title || `Module ${mIdx + 1}`}
                            </div>
                            {lessons.map((lesson, lIdx) => {
                              const key = `${mIdx}:${lIdx}`;
                              const isCurrent = activeLesson?.key === key;
                              const isDone = doneSet.has(key);
                              return (
                                <button
                                  key={key}
                                  type="button"
                                  className={`lms-lesson-btn ${isCurrent ? "is-active" : ""}`}
                                  onClick={() => {
                                    setSelectedLessonKey(key);
                                    setQuizResult(null);
                                  }}
                                >
                                  <span>{lesson.title || `Lesson ${lIdx + 1}`}</span>
                                  {isDone && <CheckCircle2 size={15} color="#059669" />}
                                </button>
                              );
                            })}
                          </div>
                        );
                      })
                    ) : (
                      <LmsEmptyState icon={BookOpen} title="No modules published yet" />
                    )}
                  </div>

                  <div style={{ display: "grid", gap: 16 }}>
                    {activeLesson ? (
                      <>
                        {(() => {
                          const rawMedia =
                            activeLesson.lesson.video_url ||
                            activeLesson.lesson.url ||
                            activeLesson.lesson.drive_link ||
                            "";
                          const media = getEmbeddableMediaUrl(rawMedia);
                          return (
                            <div id="lms-player-stage" className="lms-player-stage">
                              {media.kind === "video" ? (
                                <video src={media.embedUrl} controls playsInline />
                              ) : media.kind === "iframe" ? (
                                <iframe
                                  src={media.embedUrl}
                                  title={activeLesson.title}
                                  allow="autoplay; fullscreen; picture-in-picture"
                                  allowFullScreen
                                />
                              ) : (
                                <div className="lms-center-state" style={{ height: "100%", color: "#cbd5e1" }}>
                                  <p>Reading / Resource Lesson — review the materials below.</p>
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        <div className="lms-list-row">
                          <div>
                            <strong>{activeLesson.title}</strong>
                            <small>{activeLesson.module.title}</small>
                          </div>
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            {(activeLesson.lesson.material_url || activeLesson.lesson.pdf_url) && (
                              <button
                                type="button"
                                className="lms-btn-secondary"
                                onClick={async () => {
                                  const resolved = await resolveLmsAssetUrl(
                                    activeLesson.lesson.material_url || activeLesson.lesson.pdf_url
                                  );
                                  window.open(resolved, "_blank", "noopener,noreferrer");
                                }}
                              >
                                <ExternalLink size={14} /> Study Material
                              </button>
                            )}
                            <button
                              type="button"
                              className="lms-btn-secondary"
                              onClick={() => document.getElementById("lms-player-stage")?.requestFullscreen?.()}
                            >
                              <Maximize2 size={14} /> Fullscreen
                            </button>
                            <button
                              type="button"
                              className="lms-btn-primary"
                              disabled={busyKey === "lesson"}
                              onClick={() => handleMarkLessonComplete(activeLearnCourse, activeLesson.key)}
                            >
                              <CheckCircle2 size={14} /> Mark Complete
                            </button>
                          </div>
                        </div>

                        {activeLesson.module?.quiz?.questions?.length > 0 && (
                          <LmsCard
                            title={`Module Quiz: ${activeLesson.module.quiz.title || activeLesson.module.title}`}
                            subtitle={`${activeLesson.module.quiz.questions.length} questions`}
                          >
                            <div className="lms-form-grid">
                              {activeLesson.module.quiz.questions.map((q, qIdx) => (
                                <div key={qIdx} className="lms-list-row" style={{ display: "grid", gap: 8 }}>
                                  <strong>
                                    Q{qIdx + 1}. {q.question || q.prompt}
                                  </strong>
                                  <div style={{ display: "grid", gap: 6 }}>
                                    {(q.options || []).map((opt, oIdx) => (
                                      <label key={oIdx} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                                        <input
                                          type="radio"
                                          name={`quiz-q-${qIdx}`}
                                          checked={String(quizAnswers[qIdx]) === String(oIdx)}
                                          onChange={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                                        />
                                        <span>{opt}</span>
                                      </label>
                                    ))}
                                  </div>
                                </div>
                              ))}
                              {quizResult && (
                                <LmsAlert
                                  tone={quizResult.passed ? "success" : "info"}
                                  message={`Score: ${quizResult.score}/${quizResult.maxScore} (Pass mark: ${quizResult.passMark}) — ${
                                    quizResult.passed ? "Passed!" : "Keep practicing!"
                                  }`}
                                />
                              )}
                              <button
                                type="button"
                                className="lms-btn-primary"
                                disabled={busyKey === "quiz"}
                                onClick={() => handleSubmitQuiz(activeLearnCourse, activeLesson.module)}
                              >
                                Submit Quiz
                              </button>
                            </div>
                          </LmsCard>
                        )}
                      </>
                    ) : (
                      <LmsEmptyState icon={Play} title="Select a lesson from the left" />
                    )}
                  </div>
                </div>
              )}
            </LmsCard>
          )}

          {activeView === "tasks" && (
            <LmsCard title="Tasks & Assignments" subtitle="Submit your work via Drive link or file upload">
              {tasks.length ? (
                <div className="lms-list">
                  {tasks.map((task) => {
                    const sub = submissions.find((s) => sameId(s.task_id, task.id));
                    return (
                      <div key={task.id} className="lms-list-row" style={{ display: "grid", gap: 10 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                          <div>
                            <strong>{task.title}</strong>
                            <small>{task.description || "Complete and submit this assignment."}</small>
                          </div>
                          <LmsBadge tone={sub ? "success" : "warning"}>
                            {sub ? `${sub.status || "Submitted"}${sub.marks != null ? ` · ${sub.marks} marks` : ""}` : "Pending"}
                          </LmsBadge>
                        </div>

                        {!sub ? (
                          <div className="lms-form-row">
                            <input
                              type="url"
                              placeholder="Paste Google Drive / GitHub submission link"
                              value={taskInputs[task.id] || ""}
                              onChange={(e) => setTaskInputs((prev) => ({ ...prev, [task.id]: e.target.value }))}
                              style={{ padding: "8px 12px", borderRadius: 10, border: "1px solid #c5d6ec" }}
                            />
                            <input
                              type="file"
                              onChange={(e) => setTaskFiles((prev) => ({ ...prev, [task.id]: e.target.files?.[0] || null }))}
                            />
                            <button
                              type="button"
                              className="lms-btn-primary"
                              disabled={busyKey === `task-${task.id}`}
                              onClick={() => handleSubmitTask(task)}
                            >
                              <Upload size={14} /> Submit Task
                            </button>
                          </div>
                        ) : (
                          <small className="lms-muted">
                            Submitted on {formatDateTime(sub.submitted_at || sub.created_at)}
                            {sub.feedback ? ` · Feedback: ${sub.feedback}` : ""}
                          </small>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <LmsEmptyState icon={ClipboardList} title="No assignments yet" detail="Your mentor has not posted batch tasks yet." />
              )}
            </LmsCard>
          )}

          {activeView === "questions" && (
            <div className="lms-two-col">
              <LmsCard title="Ask a Mentor" subtitle="Submit course questions directly">
                <form onSubmit={handleAskQuestion} className="lms-form-grid">
                  <label className="lms-field">
                    <span>Course</span>
                    <select
                      value={questionForm.courseId || myCourses[0]?.id || ""}
                      onChange={(e) => setQuestionForm({ ...questionForm, courseId: e.target.value })}
                    >
                      {myCourses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="lms-field">
                    <span>Question Title *</span>
                    <input
                      required
                      value={questionForm.title}
                      onChange={(e) => setQuestionForm({ ...questionForm, title: e.target.value })}
                      placeholder="Summarize your question"
                    />
                  </label>
                  <label className="lms-field">
                    <span>Details *</span>
                    <textarea
                      required
                      rows={4}
                      value={questionForm.details}
                      onChange={(e) => setQuestionForm({ ...questionForm, details: e.target.value })}
                      placeholder="Explain where you are stuck..."
                    />
                  </label>
                  <button type="submit" className="lms-btn-primary" disabled={busyKey === "question" || !myCourses.length}>
                    <Send size={14} /> Submit Question
                  </button>
                </form>
              </LmsCard>

              <LmsCard title="Your Questions & Mentor Replies">
                {questions.length ? (
                  <div className="lms-list">
                    {questions.map((q) => (
                      <div key={q.id} className="lms-list-row" style={{ display: "grid", gap: 6 }}>
                        <strong>{q.title}</strong>
                        <small>{q.description}</small>
                        {q.mentor_reply && (
                          <div className="lms-alert info" style={{ marginTop: 4 }}>
                            Reply: {q.mentor_reply}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <LmsEmptyState icon={HelpCircle} title="No questions asked yet" />
                )}
              </LmsCard>
            </div>
          )}

          {activeView === "batch" && (
            <div className="lms-two-col">
              <LmsCard title="My Batch" subtitle="Batch details and schedule">
                {scopedBatches.length ? (
                  <div className="lms-list">
                    {scopedBatches.map((b) => (
                      <div key={b.id} className="lms-list-row">
                        <div>
                          <strong>{b.name || "Learning Batch"}</strong>
                          <small>{b.schedule || b.timing || "Active cohort"}</small>
                        </div>
                        <button
                          type="button"
                          className={sameId(b.id, selectedBatchId) ? "lms-btn-primary" : "lms-btn-secondary"}
                          onClick={() => setSelectedBatchId(String(b.id))}
                        >
                          Open Chat
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <LmsEmptyState icon={Users} title="Not assigned to a batch yet" />
                )}
              </LmsCard>

              <LmsCard title="Batch Chat" subtitle="Collaborate with peers and mentors">
                <div className="lms-list" style={{ maxHeight: 320, overflowY: "auto", marginBottom: 12 }}>
                  {chats
                    .filter((c) => !selectedBatchId || sameId(c.batch_id, selectedBatchId))
                    .map((c) => (
                      <div key={c.id} className="lms-list-row">
                        <div>
                          <strong>
                            {c.sender_name || "Member"}{" "}
                            <LmsBadge tone={c.sender_role === "mentor" ? "blue" : "neutral"}>
                              {c.sender_role || "student"}
                            </LmsBadge>
                          </strong>
                          <small>{c.message}</small>
                        </div>
                        <small className="lms-muted">{formatDateTime(c.created_at)}</small>
                      </div>
                    ))}
                </div>
                <form onSubmit={handleSendChat} style={{ display: "flex", gap: 8 }}>
                  <input
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                    placeholder="Type a message to your batch..."
                    style={{ flex: 1, padding: "10px 12px", borderRadius: 10, border: "1px solid #c5d6ec" }}
                  />
                  <button type="submit" className="lms-btn-primary" disabled={busyKey === "chat" || !selectedBatchId}>
                    <Send size={14} /> Send
                  </button>
                </form>
              </LmsCard>
            </div>
          )}

          {activeView === "announcements" && (
            <LmsCard title="Announcements" subtitle="Updates from Jenovate mentors & admins">
              {announcements.length ? (
                <div className="lms-list">
                  {announcements.map((a) => (
                    <div key={a.id} className="lms-list-row">
                      <div>
                        <strong>{a.title || "Announcement"}</strong>
                        <small>{a.message || a.content}</small>
                      </div>
                      <LmsBadge tone="blue">{formatDate(a.created_at)}</LmsBadge>
                    </div>
                  ))}
                </div>
              ) : (
                <LmsEmptyState icon={Megaphone} title="No announcements" />
              )}
            </LmsCard>
          )}

          {activeView === "shop" && (
            <div className="lms-two-col">
              <LmsCard title="Rewards Shop" subtitle={`Your Coin Balance: ${formatNumber(user?.coins || 0)} coins`}>
                {shopItems.length ? (
                  <div className="lms-list">
                    {shopItems.map((item) => {
                      const cost = Number(item.cost || item.price || item.coins_required || 0);
                      return (
                        <div key={item.id} className="lms-list-row">
                          <div>
                            <strong>{item.title || item.name}</strong>
                            <small>{item.description || `${cost} coins`}</small>
                          </div>
                          <button
                            type="button"
                            className="lms-btn-primary"
                            disabled={busyKey === `shop-${item.id}` || Number(user?.coins || 0) < cost}
                            onClick={() => handlePurchaseShopItem(item)}
                          >
                            Redeem ({cost})
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <LmsEmptyState icon={ShoppingBag} title="No shop items available" />
                )}
              </LmsCard>

              <LmsCard title="Redeemed Rewards">
                {shopPurchases.length ? (
                  <div className="lms-list">
                    {shopPurchases.map((p) => (
                      <div key={p.id} className="lms-list-row">
                        <div>
                          <strong>{p.item_title || p.title || "Reward"}</strong>
                          <small>{formatDateTime(p.created_at)}</small>
                        </div>
                        <LmsBadge tone="success">{p.status || "Redeemed"}</LmsBadge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <LmsEmptyState icon={Sparkles} title="No rewards redeemed yet" />
                )}
              </LmsCard>
            </div>
          )}

          {activeView === "referral" && (
            <div className="lms-two-col">
              <LmsCard title="Your Referral Code & Link" subtitle="Invite friends and earn Jenovate Coins">
                <div className="lms-form-grid">
                  <div className="lms-list-row">
                    <div>
                      <small>Your Refer Key</small>
                      <strong style={{ fontSize: 20 }}>{referralCode || "Loading..."}</strong>
                    </div>
                    <button
                      type="button"
                      className="lms-btn-secondary"
                      onClick={() => {
                        navigator.clipboard?.writeText(referralCode);
                        showToast("Refer Key copied!");
                      }}
                    >
                      <Copy size={14} /> Copy Code
                    </button>
                  </div>

                  <label className="lms-field">
                    <span>Share Message</span>
                    <textarea readOnly rows={3} value={refShareText} />
                  </label>
                  <button
                    type="button"
                    className="lms-btn-primary"
                    onClick={() => {
                      navigator.clipboard?.writeText(refShareText);
                      showToast("Referral invite copied!");
                    }}
                  >
                    <Copy size={14} /> Copy Invite Message
                  </button>
                </div>
              </LmsCard>

              <LmsCard title="Referral Earnings">
                <div className="lms-stats-grid">
                  <LmsStatCard
                    icon={Users}
                    label="Invites"
                    value={Number(walletSummary?.referral_count || 0)}
                    hint="Total referrals"
                  />
                  <LmsStatCard
                    icon={Coins}
                    label="Referral Coins"
                    value={formatNumber(walletSummary?.referral_coins_earned || 0)}
                    tone="gold"
                  />
                </div>
              </LmsCard>
            </div>
          )}

          {activeView === "leaderboard" && (
            <LmsCard title="Student Leaderboard" subtitle="Top learners by Jenovate Coins & Streak">
              {leaderboard.length ? (
                <div className="lms-table-wrap">
                  <table className="lms-table">
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>Learner</th>
                        <th>Coins</th>
                        <th>Streak</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaderboard.map((row, idx) => (
                        <tr key={row.id || idx}>
                          <td>
                            <strong>#{idx + 1}</strong>
                          </td>
                          <td>{row.name || row.username || "Student"}</td>
                          <td>{formatNumber(row.coins || row.coin_balance || 0)}</td>
                          <td>{Number(row.streak_count || 0)} days</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <LmsEmptyState icon={Trophy} title="Leaderboard updating" />
              )}
            </LmsCard>
          )}

          {activeView === "support" && (
            <div className="lms-two-col">
              <LmsCard title="Create Support Ticket" subtitle="Need help with courses, payments, or account?">
                <form onSubmit={handleCreateTicket} className="lms-form-grid">
                  <label className="lms-field">
                    <span>Category</span>
                    <select
                      value={ticketForm.category}
                      onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                    >
                      <option>Course &amp; Learning</option>
                      <option>Payments &amp; Enrollment</option>
                      <option>Technical Issue</option>
                      <option>Account &amp; Profile</option>
                    </select>
                  </label>
                  <label className="lms-field">
                    <span>Subject *</span>
                    <input
                      required
                      value={ticketForm.subject}
                      onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                      placeholder="Brief summary"
                    />
                  </label>
                  <label className="lms-field">
                    <span>Message *</span>
                    <textarea
                      required
                      rows={4}
                      value={ticketForm.message}
                      onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                      placeholder="Describe your issue..."
                    />
                  </label>
                  <label className="lms-field">
                    <span>Attachment (optional)</span>
                    <input type="file" onChange={(e) => setTicketFile(e.target.files?.[0] || null)} />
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
                      <div key={t.id} className="lms-list-row" style={{ display: "grid", gap: 8 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                          <strong>{t.subject}</strong>
                          <LmsBadge tone={t.status === "resolved" ? "success" : "blue"}>{t.status || "open"}</LmsBadge>
                        </div>
                        <small>{t.message}</small>
                        <button
                          type="button"
                          className="lms-btn-secondary"
                          onClick={() => setActiveTicketId(sameId(activeTicketId, t.id) ? "" : t.id)}
                        >
                          <MessageSquare size={14} /> {sameId(activeTicketId, t.id) ? "Hide Thread" : "View Thread"}
                        </button>
                        {sameId(activeTicketId, t.id) && (
                          <div style={{ display: "grid", gap: 8, paddingTop: 8, borderTop: "1px solid #e2eaf4" }}>
                            {ticketMessages
                              .filter((m) => sameId(m.ticket_id, t.id))
                              .map((m) => (
                                <div key={m.id} className="lms-list-row">
                                  <div>
                                    <strong>{m.sender_role || "user"}</strong>
                                    <small>{m.message}</small>
                                  </div>
                                  <small className="lms-muted">{formatDateTime(m.created_at)}</small>
                                </div>
                              ))}
                            <form onSubmit={handleReplyTicket} style={{ display: "flex", gap: 8 }}>
                              <input
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder="Write a reply..."
                                style={{ flex: 1, padding: "8px 10px", borderRadius: 8, border: "1px solid #c5d6ec" }}
                              />
                              <button type="submit" className="lms-btn-primary" disabled={busyKey === "reply"}>
                                Reply
                              </button>
                            </form>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <LmsEmptyState icon={LifeBuoy} title="No support tickets yet" />
                )}
              </LmsCard>
            </div>
          )}

          {activeView === "profile" && (
            <div className="lms-form-grid" style={{ gap: 20 }}>
              <LmsCard title="Account Summary" subtitle="Your verified Jenovate student profile">
                <div className="lms-list-row">
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <span className="lms-avatar" style={{ width: 48, height: 48, fontSize: 16 }}>
                      {(user?.name || user?.email || "S").slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <strong>{user?.name || "Student"}</strong>
                      <small>{user?.email} · Role: {user?.role || "student"}</small>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <LmsBadge tone="success">{user?.status || "active"}</LmsBadge>
                    <LmsBadge tone="warning">{formatNumber(user?.coins || 0)} Coins</LmsBadge>
                    <LmsBadge tone="purple">{user?.streak_count || 0}d Streak</LmsBadge>
                  </div>
                </div>
              </LmsCard>

              <div className="lms-two-col">
                <LmsCard title="Personal Details" subtitle="Update your display name, username, and phone">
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
                        value={profileForm.username}
                        onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })}
                      />
                    </label>
                    <label className="lms-field">
                      <span>Phone Number</span>
                      <input
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      />
                    </label>
                    <button type="submit" className="lms-btn-primary" disabled={busyKey === "profile"}>
                      Save Personal Details
                    </button>
                  </form>
                </LmsCard>

                <LmsCard title="Learning Preferences" subtitle="Customize your study goal and alerts">
                  <div className="lms-form-grid">
                    <label className="lms-field">
                      <span>Weekly Study Goal: <strong>{prefs.weeklyGoalHours} hrs / week</strong></span>
                      <input
                        type="range"
                        min={1}
                        max={25}
                        value={prefs.weeklyGoalHours}
                        className="lms-range-input"
                        onChange={(e) => {
                          const next = { ...prefs, weeklyGoalHours: Number(e.target.value) };
                          setPrefs(next);
                          window.localStorage.setItem("jenovate_student_prefs", JSON.stringify(next));
                        }}
                      />
                    </label>
                    <label className="lms-switch-row">
                      <div>
                        <strong>Daily Streak Reminders</strong>
                        <small>Show daily coin &amp; streak alerts</small>
                      </div>
                      <input
                        type="checkbox"
                        checked={prefs.streakReminders}
                        onChange={(e) => {
                          const next = { ...prefs, streakReminders: e.target.checked };
                          setPrefs(next);
                          window.localStorage.setItem("jenovate_student_prefs", JSON.stringify(next));
                        }}
                      />
                    </label>
                    <label className="lms-switch-row">
                      <div>
                        <strong>Course &amp; Task Updates</strong>
                        <small>Highlight new mentor announcements</small>
                      </div>
                      <input
                        type="checkbox"
                        checked={prefs.courseUpdates}
                        onChange={(e) => {
                          const next = { ...prefs, courseUpdates: e.target.checked };
                          setPrefs(next);
                          window.localStorage.setItem("jenovate_student_prefs", JSON.stringify(next));
                        }}
                      />
                    </label>
                  </div>
                </LmsCard>
              </div>

              <LmsCard title="Security & Password" subtitle="Keep your account secure with a strong password">
                <form onSubmit={handleUpdatePassword} className="lms-form-row">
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
                    <button type="submit" className="lms-btn-primary" disabled={busyKey === "pwd"}>
                      Update Password
                    </button>
                  </div>
                </form>
              </LmsCard>
            </div>
          )}
        </>
      )}

      <CoursePurchaseModal
        isOpen={Boolean(purchaseCourse)}
        courseSlugOrId={purchaseCourse?.id || purchaseCourse?.slug}
        initialCourseSnapshot={purchaseCourse}
        onClose={() => setPurchaseCourse(null)}
        onEnrolled={() => loadAllData(true)}
      />
    </LmsPortalLayout>
  );
}
