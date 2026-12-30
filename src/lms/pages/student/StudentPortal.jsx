import StudentDashboard from "./StudentDashboard";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Coins,
  Compass,
  Copy,
  ExternalLink,
  Gift,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  LifeBuoy,
  Lock,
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
  X,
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

function getQuestionOptions(q) {
  if (Array.isArray(q?.options) && q.options.length > 0) return q.options;
  return [q?.option_a, q?.option_b, q?.option_c, q?.option_d].filter(
    (opt) => opt !== undefined && opt !== null && String(opt).trim() !== ""
  );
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
  const [catalogSort, setCatalogSort] = useState("default");
  const [catalogCategory, setCatalogCategory] = useState("all");
  const [selectedCourseId, setSelectedCourseId] = useState(searchParams.get("course") || "");
  const [selectedLessonKey, setSelectedLessonKey] = useState("");
  const [purchaseCourse, setPurchaseCourse] = useState(null);
  const [detailCourse, setDetailCourse] = useState(null);
  const [streakCelebration, setStreakCelebration] = useState(null);
  const celebrationShownRef = useRef(false);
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
          const nextCoins = Number(walletRes?.coins ?? dailyReward?.coins ?? 0);
          const nextStreak = Number(dailyReward?.streak_count ?? 0);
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
          if (dailyReward?.claimed && !celebrationShownRef.current) {
            celebrationShownRef.current = true;
            setStreakCelebration({
              streak: Math.max(1, nextStreak),
              coins: nextCoins,
              bonus: 10,
            });
          }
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

  const activeEnrollment = useMemo(
    () =>
      activeLearnCourse
        ? enrollments.find((e) => sameId(e.course_id, activeLearnCourse.id))
        : null,
    [enrollments, activeLearnCourse]
  );

  const unlockedLessonsLimit = useMemo(() => {
    const raw = activeEnrollment?.unlocked_lessons_limit;
    if (raw === null || raw === undefined || raw === "") return null;
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 ? Math.floor(num) : null;
  }, [activeEnrollment]);

  const flatLessons = useMemo(() => {
    const list = [];
    let globalIndex = 0;
    activeModules.forEach((mod, mIdx) => {
      const lessons = Array.isArray(mod.lessons) ? mod.lessons : [];
      lessons.forEach((lesson, lIdx) => {
        list.push({
          key: `${mIdx}:${lIdx}`,
          globalIndex,
          moduleIndex: mIdx,
          lessonIndex: lIdx,
          module: mod,
          lesson,
          title: lesson.title || `Lesson ${lIdx + 1}`,
          isLocked: unlockedLessonsLimit !== null && globalIndex >= unlockedLessonsLimit,
        });
        globalIndex += 1;
      });
    });
    return list;
  }, [activeModules, unlockedLessonsLimit]);

  const isCoursePartiallyLocked =
    unlockedLessonsLimit !== null && unlockedLessonsLimit < flatLessons.length;

  const activeLesson = useMemo(() => {
    if (!flatLessons.length) return null;
    if (selectedLessonKey && selectedLessonKey.startsWith("quiz:")) {
      const mIdx = Number(selectedLessonKey.slice(5));
      const mod = activeModules[mIdx];
      if (mod?.quiz?.questions?.length) {
        return {
          key: selectedLessonKey,
          moduleIndex: mIdx,
          lessonIndex: -1,
          module: mod,
          lesson: null,
          isQuizOnly: true,
          title: mod.quiz.title || mod.title || "Assessment",
        };
      }
    }
    return flatLessons.find((l) => l.key === selectedLessonKey && !l.isLocked) || flatLessons.find((l) => !l.isLocked) || flatLessons[0];
  }, [flatLessons, activeModules, selectedLessonKey]);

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

  const courseProgress = useMemo(() => {
    const result = new Map();
    for (const course of myCourses) {
      const row = progressRows.find((p) => sameId(p.course_id, course.id));
      const lessons = parseCourseModules(course.modules).reduce(
        (sum, mod) => sum + (Array.isArray(mod.lessons) ? mod.lessons.length : 0), 0
      );
      const saved = Array.isArray(row?.completed_lessons) ? row.completed_lessons : [];
      const completed = Math.min(lessons, new Set(saved).size);
      const percent = lessons ? Math.round(100 * completed / lessons) : row?.quiz_completed ? 100 : 0;
      result.set(String(course.id), { lessons, completed, percent });
    }
    return result;
  }, [myCourses, progressRows]);

  const getCourseProgressPct = (course) => courseProgress.get(String(course.id))?.percent ?? 0;
  const totals = { lessons: 0, completed: 0, percent: 0 };
  for (const entry of courseProgress.values()) {
    totals.lessons += entry.lessons;
    totals.completed += entry.completed;
    totals.percent += entry.percent;
  }
  const overallProgressPct = myCourses.length ? Math.round(totals.percent / myCourses.length) : 0;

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

  async function handleSubmitQuiz(course, mod, modIndex = 0) {
    const quiz = mod?.quiz;
    const qs = Array.isArray(quiz?.questions) ? quiz.questions : [];
    if (!qs.length) return;
    setBusyKey("quiz");
    try {
      const moduleId = String(mod.id || `mod_${modIndex}`);
      const answersByQuestionId = {};
      qs.forEach((q, idx) => {
        const chosen = quizAnswers[idx];
        if (chosen !== undefined && chosen !== null && String(chosen) !== "") {
          const qId = String(q.id || `q_${modIndex}_${idx}`);
          answersByQuestionId[qId] = String(chosen);
        }
      });

      const client = getLmsPlatformClient();
      const { data, error } = await client.rpc("lms_grade_module_quiz", {
        p_course_id: course.id,
        p_module_id: moduleId,
        p_answers: answersByQuestionId,
      });
      if (error) throw error;

      const score = Number(data?.score ?? 0);
      const maxScore = Number(data?.total ?? qs.length);
      const passMark = Number(data?.pass_mark ?? 60);
      const percentage = Number(data?.percentage ?? (maxScore ? Math.round((score / maxScore) * 100) : 0));
      const passed = Boolean(data?.passed);

      setQuizResult({ score, maxScore, passMark, percentage, passed });
      showToast(
        passed
          ? `Quiz passed! Score: ${score}/${maxScore} (${percentage}%)`
          : `Score: ${score}/${maxScore} (${percentage}%). Try again!`,
        passed ? "success" : "info",
      );
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to grade quiz server-side."), "error");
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

  const pendingTasks = tasks.filter((t) => !submissions.some((s) => sameId(s.task_id, t.id)));
  const pendingTasksCount = pendingTasks.length;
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
          {activeView === "dashboard" && (() => {
            const heroCourse = myCourses[0] || null;
            const heroPct = heroCourse ? getCourseProgressPct(heroCourse) : 0;
            const heroMods = heroCourse ? parseCourseModules(heroCourse.modules) : [];
            const heroLessonsTotal = heroMods.reduce(
              (acc, m) => acc + (Array.isArray(m.lessons) ? m.lessons.length : 0),
              0
            );
            const heroProgressRow = heroCourse
              ? progressRows.find((p) => sameId(p.course_id, heroCourse.id))
              : null;
            const heroDoneCount = Array.isArray(heroProgressRow?.completed_lessons)
              ? heroProgressRow.completed_lessons.length
              : 0;
            return (
            <>
              <StudentDashboard
                user={user}
                navigate={selectView}
                courseCount={myCourses.length}
                progress={overallProgressPct}
                lessons={totals.lessons}
                completed={totals.completed}
                pending={pendingTasks}
                submitted={submissions.length}
                passed={passedQuizzesCount}
                attempts={quizAttempts.length}
                announcements={announcements}
              >
                <div className="lms-analytics-grid">
                  <LmsCard title="Course progress" subtitle="Lesson completion by course">
                    <LmsBarChart
                      items={myCourses.map((c) => ({
                        id: c.id,
                        label: c.title,
                        value: getCourseProgressPct(c),
                      }))}
                      emptyLabel="Enroll in a course to track lesson completion."
                    />
                  </LmsCard>

                  <LmsCard title="Tasks & Assessments" subtitle="Submissions and passed quizzes">
                    <LmsDonutChart
                      centerLabel={submissions.length + pendingTasksCount + passedQuizzesCount === 1 ? "Item" : "Items"}
                      centerValue={String(submissions.length + pendingTasksCount + passedQuizzesCount)}
                      segments={[
                        { label: "Submitted Tasks", value: submissions.length, color: "#16A36A" },
                        { label: "Pending Tasks", value: pendingTasksCount, color: "#F0A43A" },
                        { label: "Passed Quizzes", value: passedQuizzesCount, color: "#6D4AFF" },
                      ]}
                    />
                  </LmsCard>
                </div>
              </StudentDashboard>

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
                        onClick={() => sliderRef.current?.scrollBy({ left: -300, behavior: "auto" })}
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        type="button"
                        className="lms-icon-btn"
                        aria-label="Slide right"
                        onClick={() => sliderRef.current?.scrollBy({ left: 300, behavior: "auto" })}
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
                              <div className="jd-cover" aria-hidden="true">
                                <GraduationCap size={54} strokeWidth={1.5} />
                              </div>
                              {course.thumbnail_url && (
                                <img
                                  src={course.thumbnail_url}
                                  alt=""
                                  loading="lazy"
                                  key={course.thumbnail_url}
                                  onError={(event) => { event.currentTarget.hidden = true; }}
                                />
                              )}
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
                  title="Recent tasks"
                  subtitle="Assignment deadlines and submission status"
                  actions={
                    <button type="button" className="lms-btn-link" onClick={() => selectView("tasks")}>
                      All tasks
                    </button>
                  }
                >
                  {tasks.length ? (
                    <div className="lms-list">
                      {tasks.slice(0, 4).map((t) => {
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
                    <LmsEmptyState icon={ClipboardList} title="All caught up" detail="No assignments yet." />
                  )}
                </LmsCard>
              </div>
            </>
            );
          })()}

          {activeView === "catalog" && (() => {
            const categories = Array.from(
              new Set(catalogCourses.map((c) => c.category || "Program").filter(Boolean))
            ).sort((a, b) => a.localeCompare(b));
            const filteredCatalog = catalogCourses
              .filter((c) =>
                catalogCategory === "all" ? true : (c.category || "Program") === catalogCategory
              )
              .filter((c) =>
                matchesText(catalogSearch, c.title, c.category, c.description, c.instructor_name)
              )
              .sort((a, b) => {
                if (catalogSort === "title_asc") return String(a.title || "").localeCompare(String(b.title || ""));
                if (catalogSort === "title_desc") return String(b.title || "").localeCompare(String(a.title || ""));
                if (catalogSort === "price_asc") return Number(a.price || 0) - Number(b.price || 0);
                if (catalogSort === "price_desc") return Number(b.price || 0) - Number(a.price || 0);
                if (catalogSort === "newest") return new Date(b.created_at || 0) - new Date(a.created_at || 0);
                return 0;
              });
            return (
              <LmsCard
                title="Course Catalog"
                subtitle={`${filteredCatalog.length} of ${catalogCourses.length} programs`}
                actions={
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                    <input
                      type="search"
                      placeholder="Search course or mentor..."
                      value={catalogSearch}
                      onChange={(e) => setCatalogSearch(e.target.value)}
                      style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13, minWidth: 190 }}
                    />
                    <select
                      aria-label="Filter by category"
                      value={catalogCategory}
                      onChange={(e) => setCatalogCategory(e.target.value)}
                      style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13, background: "#fff", color: "#0f172a" }}
                    >
                      <option value="all">All Categories</option>
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                    <select
                      aria-label="Sort courses"
                      value={catalogSort}
                      onChange={(e) => setCatalogSort(e.target.value)}
                      style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13, background: "#fff", color: "#0f172a" }}
                    >
                      <option value="default">Sort: Featured</option>
                      <option value="title_asc">Name: A to Z</option>
                      <option value="title_desc">Name: Z to A</option>
                      <option value="price_asc">Price: Low to High</option>
                      <option value="price_desc">Price: High to Low</option>
                      <option value="newest">Newest First</option>
                    </select>
                  </div>
                }
              >
                <div className="lms-course-grid">
                  {filteredCatalog.map((course) => {
                    const owned = enrolledCourseIds.has(String(course.id));
                    return (
                      <article key={course.id} className="lms-course-card">
                        <div
                          className="lms-course-thumb"
                          style={{ cursor: "pointer" }}
                          onClick={() => setDetailCourse(course)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => e.key === "Enter" && setDetailCourse(course)}
                        >
                          {course.thumbnail_url && <img src={course.thumbnail_url} alt={course.title} loading="lazy" />}
                        </div>
                        <div className="lms-course-body">
                          <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                            <LmsBadge tone="blue">{course.category || "Program"}</LmsBadge>
                            {owned && <LmsBadge tone="success">Enrolled</LmsBadge>}
                          </div>
                          <h4
                            style={{ cursor: "pointer" }}
                            onClick={() => setDetailCourse(course)}
                          >
                            {course.title}
                          </h4>
                          <small className="lms-muted" style={{ display: "flex", alignItems: "center", gap: 6, marginTop: -2 }}>
                            <Users size={13} /> Mentor: <strong style={{ color: "#1e293b" }}>{course.instructor_name || "Jenovate Mentor"}</strong>
                          </small>
                          <p>{course.description || "Guided mentor-led curriculum with hands-on projects."}</p>
                          <div className="lms-course-footer">
                            <strong>{course.price ? formatMoney(course.price) : "Included"}</strong>
                            <div style={{ display: "flex", gap: 6 }}>
                              <button
                                type="button"
                                className="lms-btn-secondary"
                                onClick={() => setDetailCourse(course)}
                              >
                                Details
                              </button>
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
                        </div>
                      </article>
                    );
                  })}
                </div>
              </LmsCard>
            );
          })()}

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
                      setQuizAnswers({});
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
                      (() => {
                        let runningLessonIdx = 0;
                        return activeModules.map((mod, mIdx) => {
                          const lessons = Array.isArray(mod.lessons) ? mod.lessons : [];
                          const progressRow = progressRows.find((p) => sameId(p.course_id, activeLearnCourse.id));
                          const doneSet = new Set(Array.isArray(progressRow?.completed_lessons) ? progressRow.completed_lessons : []);
                          const isQuizOnlyMod = lessons.length === 0 && Boolean(mod?.quiz?.questions?.length);
                          const quizKey = `quiz:${mIdx}`;
                          return (
                            <div key={mIdx} className="lms-module-group">
                              <div className="lms-module-title">
                                {isQuizOnlyMod ? mod.title || "Final Assessment" : `${mIdx + 1}. ${mod.title || `Module ${mIdx + 1}`}`}
                              </div>
                              {lessons.map((lesson, lIdx) => {
                                const key = `${mIdx}:${lIdx}`;
                                const currentGlobalIdx = runningLessonIdx;
                                runningLessonIdx += 1;
                                const isLocked = unlockedLessonsLimit !== null && currentGlobalIdx >= unlockedLessonsLimit;
                                const isCurrent = activeLesson?.key === key;
                                const isDone = doneSet.has(key);
                                return (
                                  <button
                                    key={key}
                                    type="button"
                                    disabled={isLocked}
                                    className={`lms-lesson-btn ${isCurrent ? "is-active" : ""}`}
                                    style={isLocked ? { opacity: 0.55, cursor: "not-allowed" } : undefined}
                                    title={isLocked ? "Locked — contact admin to unlock more sessions" : undefined}
                                    onClick={() => {
                                      if (isLocked) return;
                                      setSelectedLessonKey(key);
                                      setQuizAnswers({});
                                      setQuizResult(null);
                                    }}
                                  >
                                    <span>{lesson.title || `Lesson ${lIdx + 1}`}</span>
                                    {isLocked ? (
                                      <Lock size={14} color="#64748b" />
                                    ) : (
                                      isDone && <CheckCircle2 size={15} color="#059669" />
                                    )}
                                  </button>
                                );
                              })}
                              {isQuizOnlyMod && (
                                <button
                                  type="button"
                                  disabled={isCoursePartiallyLocked}
                                  className={`lms-lesson-btn ${activeLesson?.key === quizKey ? "is-active" : ""}`}
                                  style={isCoursePartiallyLocked ? { opacity: 0.55, cursor: "not-allowed" } : undefined}
                                  title={isCoursePartiallyLocked ? "Locked — unlock all sessions to take the Final Assessment" : undefined}
                                  onClick={() => {
                                    if (isCoursePartiallyLocked) return;
                                    setSelectedLessonKey(quizKey);
                                    setQuizAnswers({});
                                    setQuizResult(null);
                                  }}
                                >
                                  <span>{mod.quiz.title || "Final Assessment"}</span>
                                  {isCoursePartiallyLocked ? <Lock size={14} color="#64748b" /> : <Award size={14} color="#6D4AFF" />}
                                </button>
                              )}
                            </div>
                          );
                        });
                      })()
                    ) : (
                      <LmsEmptyState icon={BookOpen} title="No modules published yet" />
                    )}
                  </div>

                  <div style={{ display: "grid", gap: 16 }}>
                    {activeLesson ? (
                      <>
                        {!activeLesson.isQuizOnly && (() => {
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

                        {!activeLesson.isQuizOnly && (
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
                        )}

                        {activeLesson.module?.quiz?.questions?.length > 0 && (() => {
                          const modLessons = Array.isArray(activeLesson.module.lessons) ? activeLesson.module.lessons : [];
                          const pRow = progressRows.find((p) => sameId(p.course_id, activeLearnCourse.id));
                          const doneLessonsSet = new Set(Array.isArray(pRow?.completed_lessons) ? pRow.completed_lessons : []);
                          const modDoneCount = modLessons.filter((_, lIdx) => doneLessonsSet.has(`${activeLesson.moduleIndex}:${lIdx}`)).length;
                          const isModFinished = activeLesson.isQuizOnly || modLessons.length === 0 || modDoneCount >= modLessons.length;
                          return (
                            <LmsCard
                              title={
                                activeLesson.isQuizOnly
                                  ? activeLesson.module.quiz.title || activeLesson.module.title || "Final Assessment"
                                  : `Module Quiz: ${activeLesson.module.quiz.title || activeLesson.module.title}`
                              }
                              subtitle={`${activeLesson.module.quiz.questions.length} MCQ questions`}
                            >
                              {isCoursePartiallyLocked ? (
                                <LmsAlert
                                  tone="info"
                                  message={`This quiz is locked. Only the first ${unlockedLessonsLimit} video${unlockedLessonsLimit === 1 ? "" : "s"} ${unlockedLessonsLimit === 1 ? "is" : "are"} currently unlocked for your account — please contact your admin or mentor to unlock the remaining lessons and quizzes.`}
                                />
                              ) : !isModFinished ? (
                                <div style={{ display: "grid", gap: 10 }}>
                                  <LmsAlert
                                    tone="info"
                                    message={`Complete all lessons in this module (${modDoneCount}/${modLessons.length} done) to unlock the Module Quiz.`}
                                  />
                                  <LmsProgressBar
                                    value={modLessons.length ? Math.round((modDoneCount / modLessons.length) * 100) : 0}
                                    label="Module progress"
                                  />
                                </div>
                              ) : (
                                <div className="lms-form-grid">
                                  {activeLesson.module.quiz.questions.map((q, qIdx) => {
                                    const opts = getQuestionOptions(q);
                                    return (
                                      <div key={qIdx} className="lms-list-row" style={{ display: "grid", gap: 8 }}>
                                        <strong>
                                          Q{qIdx + 1}. {q.question || q.prompt}
                                        </strong>
                                        <div style={{ display: "grid", gap: 6 }}>
                                          {opts.map((opt, oIdx) => (
                                            <label key={oIdx} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer" }}>
                                              <input
                                                type="radio"
                                                name={`quiz-q-${activeLesson.moduleIndex}-${qIdx}`}
                                                checked={String(quizAnswers[qIdx]) === String(oIdx)}
                                                onChange={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                                              />
                                              <span>{String.fromCharCode(65 + oIdx)}. {opt}</span>
                                            </label>
                                          ))}
                                        </div>
                                      </div>
                                    );
                                  })}
                                  {quizResult && (
                                    <LmsAlert
                                      tone={quizResult.passed ? "success" : "info"}
                                      message={`Score: ${quizResult.score}/${quizResult.maxScore} (${quizResult.percentage ?? 0}%, Pass mark: ${quizResult.passMark}%) — ${
                                        quizResult.passed ? "Passed!" : "Keep practicing!"
                                      }`}
                                    />
                                  )}
                                  <button
                                    type="button"
                                    className="lms-btn-primary"
                                    disabled={busyKey === "quiz"}
                                    onClick={() => handleSubmitQuiz(activeLearnCourse, activeLesson.module, activeLesson.moduleIndex)}
                                  >
                                    Submit Quiz
                                  </button>
                                </div>
                              )}
                            </LmsCard>
                          );
                        })()}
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

      {detailCourse && (
        <div className="lms-modal-backdrop" onClick={() => setDetailCourse(null)} role="dialog" aria-modal="true">
          <div className="lms-course-detail-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lms-modal-close"
              aria-label="Close course details"
              onClick={() => setDetailCourse(null)}
            >
              <X size={18} />
            </button>
            <div className="lms-detail-cover">
              {detailCourse.thumbnail_url && (
                <img src={detailCourse.thumbnail_url} alt={detailCourse.title} />
              )}
              <div className="lms-detail-cover-overlay">
                <LmsBadge tone="blue">{detailCourse.category || "Program"}</LmsBadge>
                <h3>{detailCourse.title}</h3>
              </div>
            </div>
            <div className="lms-detail-body">
              <div className="lms-detail-meta">
                <div className="lms-detail-mentor">
                  <span className="lms-detail-mentor-avatar">
                    {String(detailCourse.instructor_name || "J").charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <small>Course Mentor</small>
                    <strong>{detailCourse.instructor_name || "Jenovate Mentor"}</strong>
                  </div>
                </div>
                <div className="lms-detail-badges">
                  {detailCourse.difficulty && <LmsBadge tone="neutral">{detailCourse.difficulty}</LmsBadge>}
                  {detailCourse.duration && <LmsBadge tone="warning">{detailCourse.duration}</LmsBadge>}
                </div>
              </div>

              <div className="lms-detail-section">
                <h4>About this course</h4>
                <p>{detailCourse.description || "Guided mentor-led curriculum with recorded lessons, module quizzes, and a final assessment."}</p>
              </div>

              {parseCourseModules(detailCourse.modules).length > 0 && (
                <div className="lms-detail-section">
                  <h4>Curriculum Overview</h4>
                  <ul className="lms-detail-modules">
                    {parseCourseModules(detailCourse.modules).map((m, idx) => {
                      const lc = Array.isArray(m.lessons) ? m.lessons.length : 0;
                      return (
                        <li key={idx}>
                          <span>{m.is_final ? "Final Assessment" : m.title || `Module ${idx + 1}`}</span>
                          <small>{m.is_final ? `${m.quiz?.questions?.length || 0} mixed MCQs` : `${lc} lesson${lc === 1 ? "" : "s"}`}</small>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <div className="lms-detail-footer">
                <div>
                  <small className="lms-muted">Program Fee</small>
                  <div style={{ fontSize: 22, fontWeight: 800 }}>
                    {detailCourse.price ? formatMoney(detailCourse.price) : "Included"}
                  </div>
                </div>
                {enrolledCourseIds.has(String(detailCourse.id)) ? (
                  <button
                    type="button"
                    className="lms-btn-primary"
                    onClick={() => {
                      const id = String(detailCourse.id);
                      setDetailCourse(null);
                      setSelectedCourseId(id);
                      selectView("learn", { course: id });
                    }}
                  >
                    Start Learning <Play size={15} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="lms-btn-primary"
                    onClick={() => {
                      const c = detailCourse;
                      setDetailCourse(null);
                      setPurchaseCourse(c);
                    }}
                  >
                    Enroll Now
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {streakCelebration && (
        <div
          className="lms-celebration-backdrop"
          onClick={() => setStreakCelebration(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Daily streak reward"
        >
          <div className="lms-celebration-card" onClick={(e) => e.stopPropagation()}>
            <div className="lms-celebration-sparks" aria-hidden="true">
              <span /><span /><span /><span /><span /><span />
            </div>
            <div className="lms-celebration-flame-wrap" aria-hidden="true">
              <div className="lms-celebration-glow" />
              <Flame size={64} className="lms-celebration-flame" />
            </div>
            <h2>Day {streakCelebration.streak} Streak Fired Up!</h2>
            <p>Welcome back for your first login today.</p>
            <div className="lms-celebration-coins">
              <Coins size={22} />
              <span>+{streakCelebration.bonus} Coins Added!</span>
            </div>
            <small className="lms-muted" style={{ display: "block", marginBottom: 18 }}>
              Total Balance: <strong>{formatNumber(streakCelebration.coins)} Coins</strong>
            </small>
            <button
              type="button"
              className="lms-btn-primary"
              style={{ width: "100%", justifyContent: "center" }}
              onClick={() => setStreakCelebration(null)}
            >
              Awesome, let&apos;s learn!
            </button>
          </div>
        </div>
      )}
    </LmsPortalLayout>
  );
}
