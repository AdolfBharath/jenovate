import React, { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  ClipboardList,
  CreditCard,
  Edit3,
  GraduationCap,
  LayoutDashboard,
  LifeBuoy,
  Megaphone,
  MessageSquare,
  Plus,
  Settings,
  ShoppingBag,
  Star,
  Tag,
  Trash2,
  Users,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  LmsAlert,
  LmsBadge,
  LmsBarChart,
  LmsCard,
  LmsDashboardSkeleton,
  LmsDataTable,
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
  formatMoney,
  matchesText,
  safeSelect,
  sameId,
  userFriendlyError,
} from "../../services/portalUtils.js";
import { getLmsPlatformClient } from "../../services/supabaseClient.js";
import RoleOverviewDashboard from "../../components/RoleOverviewDashboard.jsx";
import AdminCouponsPage from "./AdminCouponsPage.jsx";
import AdminOrdersPage from "./AdminOrdersPage.jsx";
import AdminShopOrdersPage from "./AdminShopOrdersPage.jsx";
import AdminLeadsPage from "./AdminLeadsPage.jsx";
import AdminCourseContentModal from "./AdminCourseContentModal.jsx";
import "./AdminPortal.css";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, section: "Workspace" },
  { id: "users", label: "Users & Mentors", icon: Users },
  { id: "enrollments", label: "Enrollments", icon: GraduationCap },
  { id: "courses", label: "Courses", icon: BookOpen },
  { id: "batches", label: "Batches", icon: Users },
  { id: "tasks", label: "Tasks", icon: ClipboardList, section: "Learning" },
  { id: "chat", label: "Batch Chat", icon: MessageSquare },
  { id: "announcements", label: "Announcements", icon: Megaphone },
  { id: "support", label: "Support Tickets", icon: LifeBuoy, section: "Platform" },
  { id: "reviews", label: "Reviews & Q&A", icon: Star },
  { id: "shop", label: "Shop & Rewards", icon: ShoppingBag },
  { id: "orders", label: "Orders & Refunds", icon: CreditCard, section: "Finance" },
  { id: "shop-orders", label: "Shop Orders", icon: ShoppingBag },
  { id: "coupons", label: "Coupons & Offers", icon: Tag },
  { id: "leads", label: "Leads / Applications", icon: Users },
  { id: "profile", label: "Admin Settings", icon: Settings },
];

export default function AdminPortal() {
  const { user, refreshProfile } = useLmsAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const routeSegment = location.pathname.replace(/^\/lms\/admin\/?/, "").split("/")[0];
  const [activeView, setActiveView] = useState(
    routeSegment && NAV_ITEMS.some((n) => n.id === routeSegment) ? routeSegment : "dashboard"
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [alert, setAlert] = useState({ tone: "info", message: "" });

  // Data
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [chats, setChats] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [projects, setProjects] = useState([]);
  const [shopItems, setShopItems] = useState([]);

  // Filters & Modals
  const [userSearch, setUserSearch] = useState("");
  const [userModal, setUserModal] = useState(null); // null | { mode: 'create'|'edit', data }
  const [courseModal, setCourseModal] = useState(null);
  const [contentCourse, setContentCourse] = useState(null);
  const [batchForm, setBatchForm] = useState({ name: "", mentor_id: "", schedule: "" });
  const [bulkBatchId, setBulkBatchId] = useState("");
  const [bulkSelectedStudentIds, setBulkSelectedStudentIds] = useState([]);
  const [bulkStudentSearch, setBulkStudentSearch] = useState("");
  const [enrollForm, setEnrollForm] = useState({ userId: "", courseId: "", batchId: "" });
  const [enrollCourseFilter, setEnrollCourseFilter] = useState("");
  const [annForm, setAnnForm] = useState({ title: "", message: "" });
  const [shopForm, setShopForm] = useState({ title: "", cost: 100, description: "" });
  const [ticketReplies, setTicketReplies] = useState({});
  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    username: user?.username || "",
    phone: user?.phone || "",
  });
  const [adminPrefs, setAdminPrefs] = useState({
    paymentAlerts: true,
    ticketAlerts: true,
    autoRefresh: false,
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
          userRows,
          courseRows,
          batchRows,
          enrollRows,
          orderRows,
          paymentRows,
          taskRows,
          chatRows,
          annRows,
          ticketRows,
          projRows,
          shopRows,
        ] = await Promise.all([
          safeSelect(client, "users", "*", { order: "created_at", limit: 1000 }),
          safeSelect(client, "courses", "*", { order: "created_at", limit: 500 }),
          safeSelect(client, "batches", "*", { order: "created_at", limit: 300 }),
          safeSelect(client, "user_courses", "*", { order: "created_at", limit: 1000 }),
          safeSelect(client, "lms_course_orders", "*", { order: "created_at", limit: 100 }),
          safeSelect(client, "lms_course_payments", "*", { order: "created_at", limit: 100 }),
          safeSelect(client, "batch_tasks", "*", { order: "created_at", limit: 200 }),
          safeSelect(client, "batch_chats", "*", { order: "created_at", limit: 150 }),
          safeSelect(client, "announcements", "*", { order: "created_at", limit: 100 }),
          safeSelect(client, "support_tickets", "*", { order: "created_at", limit: 200 }),
          safeSelect(client, "projects", "*", { order: "created_at", limit: 200 }),
          safeSelect(client, "shop_items", "*", { order: "created_at", limit: 100 }),
        ]);

        setUsers(userRows.filter((u) => !u.deleted_at));
        setCourses(courseRows.filter((c) => !c.deleted_at));
        setBatches(batchRows.filter((b) => !b.deleted_at));
        setEnrollments(enrollRows);
        setOrders(orderRows);
        setPayments(paymentRows);
        setTasks(taskRows);
        setChats(chatRows);
        setAnnouncements(annRows);
        setTickets(ticketRows);
        setProjects(projRows);
        setShopItems(shopRows);
      } catch (err) {
        showToast(userFriendlyError(err, "Unable to load admin data."), "error");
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

  function selectView(viewId) {
    setActiveView(viewId);
    navigate(`/lms/admin/${viewId}`, { replace: true });
  }

  async function handleSaveUser(e) {
    e.preventDefault();
    if (!userModal) return;
    setBusyKey("save-user");
    const form = userModal.data;
    try {
      const client = getLmsPlatformClient();
      const { error } = await client.functions.invoke("admin-save-user", {
        body: {
          target_user_id: userModal.mode === "edit" ? form.id : null,
          user_payload: {
            name: form.name,
            email: form.email,
            phone: form.phone || null,
            role: form.role || "student",
            status: form.status || "active",
            ...(form.password ? { password: form.password } : {}),
          },
          assign_course_id: form.assignCourseId || null,
          assign_batch_id: form.assignBatchId || null,
        },
      });
      if (error) throw error;
      showToast(userModal.mode === "edit" ? "User updated." : "User created.");
      setUserModal(null);
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to save user."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleDeleteUser(targetUserId) {
    if (!window.confirm("Deactivate / archive this user?")) return;
    setBusyKey(`del-user-${targetUserId}`);
    try {
      const { error } = await getLmsPlatformClient().rpc("lms_admin_delete_user", {
        admin_user_id: user.id,
        target_user_id: targetUserId,
      });
      if (error) throw error;
      showToast("User archived.");
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to archive user."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleEnrollStudent(e) {
    e.preventDefault();
    if (!enrollForm.userId || !enrollForm.courseId) return;
    setBusyKey("enroll");
    try {
      const client = getLmsPlatformClient();
      const { error } = await client.rpc("lms_admin_enroll_student", {
        p_user_id: enrollForm.userId,
        p_course_id: enrollForm.courseId,
        p_batch_id: enrollForm.batchId || null,
      });
      if (error) throw error;
      showToast("Student enrolled successfully.");
      setEnrollForm({ userId: "", courseId: "", batchId: "" });
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to enroll student."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleBulkBatchAction(action) {
    if (!bulkBatchId || bulkSelectedStudentIds.length === 0) {
      showToast("Select a batch and at least one student.", "error");
      return;
    }
    setBusyKey(`bulk-batch-${action}`);
    try {
      const { data: count, error } = await getLmsPlatformClient().rpc("lms_admin_bulk_assign_batch", {
        p_batch_id: bulkBatchId,
        p_student_ids: bulkSelectedStudentIds,
        p_action: action,
      });
      if (error) throw error;
      showToast(
        action === "assign"
          ? `Assigned ${count ?? bulkSelectedStudentIds.length} student(s) to batch.`
          : `Removed ${count ?? bulkSelectedStudentIds.length} student(s) from batch.`,
      );
      setBulkSelectedStudentIds([]);
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, `Unable to ${action} students.`), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleSaveCourse(e) {
    e.preventDefault();
    if (!courseModal) return;
    setBusyKey("save-course");
    const c = courseModal.data;
    try {
      let parsedModules = [];
      if (typeof c.modulesText === "string" && c.modulesText.trim()) {
        parsedModules = JSON.parse(c.modulesText);
      } else if (Array.isArray(c.modules)) {
        parsedModules = c.modules;
      }
      const payload = {
        title: c.title,
        category: c.category || "Computer Science & IT",
        description: c.description || "",
        price: Number(c.price || 0),
        duration: c.duration || "12 Weeks",
        difficulty: c.difficulty || "Beginner to Pro",
        thumbnail_url: c.thumbnail_url || "",
        status: c.status || "active",
        modules: parsedModules,
        updated_at: new Date().toISOString(),
      };
      const client = getLmsPlatformClient();
      const { error } =
        courseModal.mode === "edit"
          ? await client.from("courses").update(payload).eq("id", c.id)
          : await client.from("courses").insert({ ...payload, created_at: new Date().toISOString() });
      if (error) throw error;
      showToast("Course saved.");
      setCourseModal(null);
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to save course (check Modules JSON)."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleSoftDelete(table, id) {
    setBusyKey(`del-${table}-${id}`);
    try {
      const { error } = await getLmsPlatformClient().rpc("lms_soft_delete", {
        actor_user_id: user.id,
        target_table: table,
        target_id: id,
      });
      if (error) throw error;
      showToast("Record archived.");
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to archive record."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleCreateBatch(e) {
    e.preventDefault();
    if (!batchForm.name.trim()) return;
    setBusyKey("batch");
    try {
      const { error } = await getLmsPlatformClient().from("batches").insert({
        name: batchForm.name.trim(),
        mentor_id: batchForm.mentor_id || null,
        schedule: batchForm.schedule.trim() || null,
        status: "active",
        created_at: new Date().toISOString(),
      });
      if (error) throw error;
      showToast("Batch created.");
      setBatchForm({ name: "", mentor_id: "", schedule: "" });
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to create batch."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleDeleteChat(id) {
    try {
      const { error } = await getLmsPlatformClient().rpc("lms_admin_delete_batch_chat", {
        actor_user_id: user.id,
        target_message_id: id,
      });
      if (error) throw error;
      showToast("Chat message deleted.");
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Delete failed."), "error");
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
        author_id: user.id,
        published_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      });
      if (error) throw error;
      showToast("Announcement published.");
      setAnnForm({ title: "", message: "" });
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to post announcement."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleReplyTicket(ticket, nextStatus = "resolved") {
    const msg = (ticketReplies[ticket.id] || "").trim();
    if (!msg) return;
    setBusyKey(`tkt-${ticket.id}`);
    try {
      const { error } = await getLmsPlatformClient().rpc("lms_support_reply", {
        actor_user_id: user.id,
        actor_role: "admin",
        target_ticket_id: ticket.id,
        reply_message: msg,
        reply_attachment_url: null,
        next_status: nextStatus,
        next_priority: null,
      });
      if (error) throw error;
      showToast("Ticket updated.");
      setTicketReplies((prev) => ({ ...prev, [ticket.id]: "" }));
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to reply to ticket."), "error");
    } finally {
      setBusyKey("");
    }
  }

  async function handleDeleteResolvedTicket(ticketId) {
    try {
      const { error } = await getLmsPlatformClient().rpc("lms_delete_resolved_support_ticket", {
        target_ticket_id: ticketId,
      });
      if (error) throw error;
      showToast("Resolved ticket deleted.");
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to delete ticket."), "error");
    }
  }

  async function handleCreateShopItem(e) {
    e.preventDefault();
    if (!shopForm.title.trim()) return;
    setBusyKey("shop");
    try {
      const { error } = await getLmsPlatformClient().from("shop_items").insert({
        title: shopForm.title.trim(),
        cost: Number(shopForm.cost || 100),
        description: shopForm.description.trim(),
        status: "active",
        created_at: new Date().toISOString(),
      });
      if (error) throw error;
      showToast("Shop reward created.");
      setShopForm({ title: "", cost: 100, description: "" });
      await loadAllData(true);
    } catch (err) {
      showToast(userFriendlyError(err, "Unable to create shop item."), "error");
    } finally {
      setBusyKey("");
    }
  }

  const currentTitle = NAV_ITEMS.find((n) => n.id === activeView)?.label || "Admin Dashboard";
  const paymentByOrder = new Map(payments.map((p) => [String(p.order_id), p]));
  const mentors = users.filter((u) => String(u.role || "").toLowerCase() === "mentor");
  const students = users.filter((u) => String(u.role || "").toLowerCase() === "student");
  const admins = users.filter((u) => String(u.role || "").toLowerCase() === "admin");
  const paidOrders = orders.filter((o) => (paymentByOrder.get(String(o.id))?.status || o.status) === "success");
  const verifiedRevenue = paidOrders.reduce((sum, o) => sum + Number(o.amount || 0), 0);

  const adminNotifications = [
    ...tickets
      .filter((t) => t.status !== "resolved")
      .slice(0, 3)
      .map((t) => ({
        id: `tkt-${t.id}`,
        title: t.subject || "Support Ticket",
        subtitle: `Status: ${t.status || "open"}`,
        view: "support",
      })),
    ...orders.slice(0, 2).map((o) => ({
      id: `ord-${o.id}`,
      title: `Order ${formatMoney(o.amount, o.currency)}`,
      subtitle: o.status || "pending",
      view: "dashboard",
    })),
  ];

  return (
    <LmsPortalLayout
      portalLabel="Admin"
      navItems={NAV_ITEMS}
      activeView={activeView}
      onSelectView={selectView}
      pageTitle={currentTitle}
      onRefresh={() => loadAllData(true)}
      refreshing={refreshing}
      searchQuery={userSearch}
      onSearchChange={(q) => setUserSearch(q)}
      searchPlaceholder="Search users..."
      notifications={adminNotifications}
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
              badgeLabel="ADMIN CONSOLE"
              greetingName={user?.name || "Admin"}
              subtitle={`${users.length} users across ${courses.length} courses and ${batches.length} batches. ${paidOrders.length} verified paid orders.`}
              primaryCtaLabel="Enrollments by course"
              primaryCtaView="enrollments"
              sideActions={[
                ["coupons", "Coupons & Offers", "Manage discounts →", Tag],
                ["users", "Users & Mentors", "Directory & roles →", Users],
              ]}
              stats={[
                ["Total users", users.length, `${students.length} students · ${mentors.length} mentors`, Users, "users"],
                ["Courses", courses.length, `${batches.length} active batches`, BookOpen, "courses"],
                ["Enrollments", enrollments.length, "Active student seats", GraduationCap, "enrollments"],
                ["Verified revenue", formatMoney(verifiedRevenue), `${paidOrders.length} paid of ${orders.length} orders`, CreditCard, "enrollments"],
              ]}
              shortcuts={[
                ["users", "Users", Users],
                ["enrollments", "Enrollments", GraduationCap],
                ["courses", "Courses", BookOpen],
                ["batches", "Batches", ClipboardList],
                ["coupons", "Coupons", Tag],
                ["support", "Support", LifeBuoy],
                ["announcements", "Notices", Megaphone],
              ]}
              tasks={tasks}
              announcements={announcements}
              navigate={selectView}
              highlightCard={
                <section className="jd-panel">
                  <div className="jd-line">
                    <h3>Platform Health</h3>
                    <button type="button" onClick={() => selectView("support")}>Tickets</button>
                  </div>
                  <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
                    <div className="jd-row" style={{ marginTop: 0, justifyContent: "space-between" }}>
                      <span>Open support tickets</span>
                      <strong>{tickets.filter((t) => String(t.status || "").toLowerCase() !== "resolved").length}</strong>
                    </div>
                    <div className="jd-row" style={{ marginTop: 0, justifyContent: "space-between" }}>
                      <span>Open Q&amp;A / reviews</span>
                      <strong>{projects.filter((p) => String(p.status || "").toLowerCase() === "open").length}</strong>
                    </div>
                  </div>
                </section>
              }
            >
              <div className="lms-analytics-grid">
                <LmsCard title="Platform Role Breakdown" subtitle="Active accounts by role">
                  <LmsDonutChart
                    centerLabel="Users"
                    centerValue={String(users.length)}
                    segments={[
                      { label: "Students", value: students.length, color: "#355dec" },
                      { label: "Mentors", value: mentors.length, color: "#36b8ec" },
                      { label: "Admins", value: admins.length, color: "#a6c5ff" },
                    ]}
                  />
                </LmsCard>
                <LmsCard title="Course Enrollment Distribution" subtitle="Enrollments per course">
                  <LmsBarChart
                    items={courses.slice(0, 6).map((c) => {
                      const count = enrollments.filter((e) => sameId(e.course_id, c.id)).length;
                      const pct = enrollments.length ? Math.round((count / enrollments.length) * 100) : 0;
                      return {
                        id: c.id,
                        label: c.title,
                        value: pct,
                        displayValue: `${count} enrolled`,
                      };
                    })}
                    emptyLabel="No course enrollments yet."
                  />
                </LmsCard>
              </div>
              <div className="admin-dashboard-insights"><div><LmsCard title="Courses" subtitle="Your learning catalog at a glance" actions={<button type="button" className="lms-btn-link" onClick={() => selectView("courses")}>View all →</button>}>
                {courses.length ? <div className="admin-course-grid">{courses.slice(0, 4).map((course) => (
                  <button className="admin-course-card" type="button" key={course.id} onClick={() => selectView("courses")}>
                    <span className="admin-course-art">{course.thumbnail_url ? <img src={course.thumbnail_url} alt="" /> : <BookOpen size={28} strokeWidth={1.4} />}</span>
                    <strong>{course.title || "Untitled course"}</strong>
                    <small>{enrollments.filter((entry) => sameId(entry.course_id, course.id)).length} enrolled</small>
                  </button>
                ))}</div> : <LmsEmptyState icon={BookOpen} title="No courses yet" detail="Courses will appear here when they are added." action={<button type="button" className="lms-btn-secondary" onClick={() => selectView("courses")}>Manage courses</button>} />}
              </LmsCard></div></div>
              <div className="admin-dashboard-payments"><LmsCard title="Recent payments" subtitle="Latest course orders and payment activity" >
                {orders.length ? (
                  <div className="lms-table-wrap"><table className="lms-table admin-orders-table"><thead><tr><th>Student</th><th>Course</th><th>Date</th><th>Status</th><th>Amount</th></tr></thead><tbody>
                    {orders.slice(0, 6).map((order) => {
                      const stu = users.find((u) => sameId(u.id, order.user_id));
                      const course = courses.find((c) => sameId(c.id, order.course_id));
                      const payment = paymentByOrder.get(String(order.id));
                      const status = payment?.status || order.status || "pending";
                      return <tr key={order.id}><td><strong>{stu?.name || stu?.email || "Student"}</strong></td><td>{course?.title || "Course"}</td><td>{formatDateTime(payment?.verified_at || order.updated_at || order.created_at)}</td><td><LmsBadge tone={status === "success" ? "success" : status === "failed" ? "danger" : "warning"}>{status}</LmsBadge></td><td>{formatMoney(order.amount, order.currency)}</td></tr>;
                    })}
                  </tbody></table></div>
                ) : <LmsEmptyState icon={CreditCard} title="No payment orders yet" detail="Course payments will appear here as they come in." />}
              </LmsCard></div>

            </RoleOverviewDashboard>
          )}

          {activeView === "users" && (
            <LmsCard
              title="Users & Mentors"
              subtitle="Create, edit, assign courses/batches, or archive accounts"
              actions={
                <button
                  type="button"
                  className="lms-btn-primary"
                  onClick={() =>
                    setUserModal({
                      mode: "create",
                      data: { name: "", email: "", phone: "", role: "student", status: "active", password: "" },
                    })
                  }
                >
                  <Plus size={15} /> Add User
                </button>
              }
            >
              <LmsDataTable
                rows={users}
                searchPlaceholder="Search by name, email, or role..."
                pageSize={10}
                compactPagination
                columns={[
                  {
                    key: "name",
                    label: "Name",
                    sortable: true,
                    render: (u) => <strong>{u.name || "Unnamed"}</strong>,
                  },
                  { key: "email", label: "Email", sortable: true },
                  {
                    key: "role",
                    label: "Role",
                    sortable: true,
                    render: (u) => (
                      <LmsBadge tone={u.role === "admin" ? "warning" : u.role === "mentor" ? "blue" : "neutral"}>
                        {u.role || "student"}
                      </LmsBadge>
                    ),
                  },
                  {
                    key: "status",
                    label: "Status",
                    sortable: true,
                    render: (u) => (
                      <LmsBadge tone={u.status === "active" ? "success" : "danger"}>{u.status || "active"}</LmsBadge>
                    ),
                  },
                  {
                    key: "actions",
                    label: "Actions",
                    render: (u) => (
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="lms-btn-secondary"
                          onClick={() => setUserModal({ mode: "edit", data: { ...u, password: "" } })}
                        >
                          <Edit3 size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          className="lms-btn-danger"
                          onClick={() => handleDeleteUser(u.id)}
                          disabled={sameId(u.id, user.id)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ),
                  },
                ]}
              />
            </LmsCard>
          )}

          {activeView === "enrollments" && (() => {
            const activeEnrollments = enrollments.filter((e) => String(e.status || "active").toLowerCase() !== "removed");
            const courseBreakdown = courses
              .map((c) => {
                const count = activeEnrollments.filter((e) => sameId(e.course_id, c.id)).length;
                return { course: c, count };
              })
              .sort((a, b) => b.count - a.count || String(a.course.title || "").localeCompare(String(b.course.title || "")));
            const maxCourseCount = Math.max(1, ...courseBreakdown.map((item) => item.count));
            const filteredEnrollments = enrollCourseFilter
              ? activeEnrollments.filter((e) => sameId(e.course_id, enrollCourseFilter))
              : activeEnrollments;
            const selectedFilterCourse = courses.find((c) => sameId(c.id, enrollCourseFilter));

            return (
              <div style={{ display: "grid", gap: 18 }}>
                <LmsCard
                  title="Enrollments by Course"
                  subtitle={`${activeEnrollments.length} total active enrollments across ${courses.length} courses — click any course to filter learners`}
                  actions={
                    enrollCourseFilter ? (
                      <button type="button" className="lms-btn-secondary" onClick={() => setEnrollCourseFilter("")}>
                        Show All Courses
                      </button>
                    ) : null
                  }
                >
                  {courseBreakdown.length === 0 ? (
                    <LmsEmptyState icon={BookOpen} title="No courses yet" detail="Create a course to start tracking enrollments." />
                  ) : (
                    <div className="lms-table-wrap">
                      <table className="lms-table">
                        <thead>
                          <tr>
                            <th>Course</th>
                            <th>Category</th>
                            <th>Enrollments</th>
                            <th style={{ minWidth: 160 }}>Share</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {courseBreakdown.map(({ course, count }) => {
                            const isActive = sameId(course.id, enrollCourseFilter);
                            const barPct = Math.round((count / maxCourseCount) * 100);
                            return (
                              <tr
                                key={course.id}
                                onClick={() => setEnrollCourseFilter(isActive ? "" : course.id)}
                                style={{
                                  cursor: "pointer",
                                  background: isActive ? "#eef5ff" : undefined,
                                }}
                              >
                                <td><strong>{course.title}</strong></td>
                                <td><span className="lms-muted">{course.category || "General"}</span></td>
                                <td>
                                  <LmsBadge tone={count > 0 ? "success" : "neutral"}>
                                    {count} {count === 1 ? "student" : "students"}
                                  </LmsBadge>
                                </td>
                                <td>
                                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                    <div style={{ flex: 1, height: 8, borderRadius: 999, background: "#e2e8f0", overflow: "hidden" }}>
                                      <div style={{ width: `${barPct}%`, height: "100%", borderRadius: 999, background: isActive ? "#0557b5" : "#086bd8" }} />
                                    </div>
                                    <span className="lms-muted" style={{ fontSize: 11, minWidth: 32, textAlign: "right" }}>
                                      {activeEnrollments.length ? Math.round((count / activeEnrollments.length) * 100) : 0}%
                                    </span>
                                  </div>
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    className={isActive ? "lms-btn-primary" : "lms-btn-secondary"}
                                    onClick={(ev) => {
                                      ev.stopPropagation();
                                      setEnrollCourseFilter(isActive ? "" : course.id);
                                    }}
                                  >
                                    {isActive ? "Showing" : "View Students"}
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </LmsCard>

                <div className="lms-two-col">
                  <LmsCard title="Enroll Student in Course">
                    <form onSubmit={handleEnrollStudent} className="lms-form-grid">
                      <label className="lms-field">
                        <span>Student *</span>
                        <select
                          required
                          value={enrollForm.userId}
                          onChange={(e) => setEnrollForm({ ...enrollForm, userId: e.target.value })}
                        >
                          <option value="">Select student</option>
                          {students.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name || s.email} ({s.email})
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="lms-field">
                        <span>Course *</span>
                        <select
                          required
                          value={enrollForm.courseId}
                          onChange={(e) => setEnrollForm({ ...enrollForm, courseId: e.target.value })}
                        >
                          <option value="">Select course</option>
                          {courses.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.title}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="lms-field">
                        <span>Batch (optional)</span>
                        <select
                          value={enrollForm.batchId}
                          onChange={(e) => setEnrollForm({ ...enrollForm, batchId: e.target.value })}
                        >
                          <option value="">No batch</option>
                          {batches.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <button type="submit" className="lms-btn-primary" disabled={busyKey === "enroll"}>
                        Enroll Student
                      </button>
                    </form>
                  </LmsCard>

                  <LmsCard
                    title={selectedFilterCourse ? `Enrolled in ${selectedFilterCourse.title}` : "Active Enrollments"}
                    subtitle={`${filteredEnrollments.length} ${filteredEnrollments.length === 1 ? "student" : "students"}`}
                    actions={
                      enrollCourseFilter ? (
                        <button type="button" className="lms-btn-secondary" onClick={() => setEnrollCourseFilter("")}>
                          Clear Filter
                        </button>
                      ) : null
                    }
                  >
                    <div className="lms-list" style={{ maxHeight: 420, overflowY: "auto" }}>
                      {filteredEnrollments.length === 0 ? (
                        <LmsEmptyState
                          icon={GraduationCap}
                          title="No enrollments found"
                          detail={selectedFilterCourse ? `No students are enrolled in ${selectedFilterCourse.title} yet.` : "Enroll a student to see them here."}
                        />
                      ) : (
                        filteredEnrollments.slice(0, 100).map((e) => {
                          const stu = users.find((u) => sameId(u.id, e.user_id || e.student_id));
                          const course = courses.find((c) => sameId(c.id, e.course_id));
                          return (
                            <div key={e.id} className="lms-list-row">
                              <div>
                                <strong>{stu?.name || stu?.email || "Student"}</strong>
                                <small>{stu?.email || ""}{stu?.email ? " · " : ""}{course?.title || e.course_id}</small>
                              </div>
                              <LmsBadge tone="success">{e.status || "active"}</LmsBadge>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </LmsCard>
                </div>
              </div>
            );
          })()}

          {activeView === "courses" && (
            <LmsCard
              title="Course Management"
              actions={
                <button
                  type="button"
                  className="lms-btn-primary"
                  onClick={() =>
                    setCourseModal({
                      mode: "create",
                      data: {
                        title: "",
                        category: "Computer Science & IT",
                        description: "",
                        price: 5999,
                        status: "active",
                        modulesText: "[]",
                      },
                    })
                  }
                >
                  <Plus size={15} /> New Course
                </button>
              }
            >
              <div className="lms-list">
                {courses.map((c) => (
                  <div key={c.id} className="lms-list-row">
                    <div>
                      <strong>{c.title}</strong>
                      <small>
                        {c.category || "Course"} · {formatMoney(c.price || 0)} · {c.status || "active"}
                      </small>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        type="button"
                        className="lms-btn-secondary"
                        onClick={() => setContentCourse(c)}
                      >
                        <BookOpen size={14} /> Curriculum
                      </button>
                      <button
                        type="button"
                        className="lms-btn-secondary"
                        onClick={() =>
                          setCourseModal({
                            mode: "edit",
                            data: {
                              ...c,
                              modulesText: JSON.stringify(c.modules || [], null, 2),
                            },
                          })
                        }
                      >
                        <Edit3 size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        className="lms-btn-danger"
                        onClick={() => handleSoftDelete("courses", c.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </LmsCard>
          )}

          {activeView === "batches" && (
            <div style={{ display: "grid", gap: 18 }}>
              <div className="lms-two-col">
                <LmsCard title="Create Batch">
                  <form onSubmit={handleCreateBatch} className="lms-form-grid">
                    <label className="lms-field">
                      <span>Batch Name *</span>
                      <input
                        required
                        value={batchForm.name}
                        onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
                        placeholder="e.g., AI Systems Cohort - Jan"
                      />
                    </label>
                    <label className="lms-field">
                      <span>Assign Mentor</span>
                      <select
                        value={batchForm.mentor_id}
                        onChange={(e) => setBatchForm({ ...batchForm, mentor_id: e.target.value })}
                      >
                        <option value="">Select mentor</option>
                        {mentors.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name || m.email}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="lms-field">
                      <span>Schedule</span>
                      <input
                        value={batchForm.schedule}
                        onChange={(e) => setBatchForm({ ...batchForm, schedule: e.target.value })}
                        placeholder="Mon / Wed / Fri · 7:00 PM"
                      />
                    </label>
                    <button type="submit" className="lms-btn-primary" disabled={busyKey === "batch"}>
                      Create Batch
                    </button>
                  </form>
                </LmsCard>

                <LmsCard title="All Batches">
                  <div className="lms-list">
                    {batches.map((b) => (
                      <div key={b.id} className="lms-list-row">
                        <div>
                          <strong>{b.name}</strong>
                          <small>{b.schedule || "Active cohort"} · {students.filter((s) => sameId(s.batch_id, b.id)).length} students</small>
                        </div>
                        <button
                          type="button"
                          className="lms-btn-danger"
                          onClick={() => handleSoftDelete("batches", b.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </LmsCard>
              </div>

              <LmsCard
                title="Bulk Assign / Remove Students"
                subtitle="Select a target batch and check students to update in one transaction"
                actions={
                  <select
                    value={bulkBatchId}
                    onChange={(e) => setBulkBatchId(e.target.value)}
                    style={{ padding: "8px 12px", borderRadius: 10, border: "1px solid #c5d6ec", fontSize: 13 }}
                  >
                    <option value="">Select target batch...</option>
                    {batches.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                }
              >
                <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap", alignItems: "center" }}>
                  <input
                    type="search"
                    placeholder="Filter students..."
                    value={bulkStudentSearch}
                    onChange={(e) => setBulkStudentSearch(e.target.value)}
                    style={{ flex: 1, minWidth: 200, padding: "8px 12px", borderRadius: 10, border: "1px solid #c5d6ec", fontSize: 13 }}
                  />
                  <button
                    type="button"
                    className="lms-btn-primary"
                    disabled={!bulkBatchId || bulkSelectedStudentIds.length === 0 || busyKey.startsWith("bulk-batch-")}
                    onClick={() => handleBulkBatchAction("assign")}
                  >
                    Assign Selected ({bulkSelectedStudentIds.length})
                  </button>
                  <button
                    type="button"
                    className="lms-btn-danger"
                    disabled={!bulkBatchId || bulkSelectedStudentIds.length === 0 || busyKey.startsWith("bulk-batch-")}
                    onClick={() => handleBulkBatchAction("remove")}
                  >
                    Remove Selected
                  </button>
                </div>
                <div className="lms-list" style={{ maxHeight: 280, overflowY: "auto" }}>
                  {students
                    .filter((s) => matchesText(bulkStudentSearch, s.name, s.email))
                    .map((s) => {
                      const checked = bulkSelectedStudentIds.includes(s.id);
                      const currentBatch = batches.find((b) => sameId(b.id, s.batch_id));
                      return (
                        <label key={s.id} className="lms-list-row" style={{ cursor: "pointer" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setBulkSelectedStudentIds((prev) =>
                                  checked ? prev.filter((id) => id !== s.id) : [...prev, s.id],
                                )
                              }
                            />
                            <div>
                              <strong>{s.name || "Student"}</strong>
                              <small>{s.email}</small>
                            </div>
                          </div>
                          <LmsBadge tone={currentBatch ? "blue" : "neutral"}>
                            {currentBatch ? currentBatch.name : "Unassigned"}
                          </LmsBadge>
                        </label>
                      );
                    })}
                </div>
              </LmsCard>
            </div>
          )}

          {activeView === "tasks" && (
            <LmsCard title="All Batch Tasks">
              {tasks.length ? (
                <div className="lms-list">
                  {tasks.map((t) => (
                    <div key={t.id} className="lms-list-row">
                      <div>
                        <strong>{t.title}</strong>
                        <small>{t.description}</small>
                      </div>
                      <LmsBadge tone="blue">{formatDate(t.due_date || t.created_at)}</LmsBadge>
                    </div>
                  ))}
                </div>
              ) : (
                <LmsEmptyState icon={ClipboardList} title="No batch tasks found" />
              )}
            </LmsCard>
          )}

          {activeView === "chat" && (
            <LmsCard title="Batch Chat Moderation">
              <div className="lms-list">
                {chats.map((c) => (
                  <div key={c.id} className="lms-list-row">
                    <div>
                      <strong>
                        {c.sender_name || "Member"} <LmsBadge tone="blue">{c.sender_role}</LmsBadge>
                      </strong>
                      <small>{c.message}</small>
                    </div>
                    <button type="button" className="lms-btn-danger" onClick={() => handleDeleteChat(c.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </LmsCard>
          )}

          {activeView === "announcements" && (
            <div className="lms-two-col">
              <LmsCard title="Publish Global Announcement">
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
                    Publish
                  </button>
                </form>
              </LmsCard>
              <LmsCard title="Announcements">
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
            <LmsCard title="Support Ticket Queue">
              {tickets.length ? (
                <div className="lms-list">
                  {tickets.map((t) => (
                    <div key={t.id} className="lms-list-row" style={{ display: "grid", gap: 8 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                        <div>
                          <strong>{t.subject}</strong>
                          <small>{t.message}</small>
                        </div>
                        <LmsBadge tone={t.status === "resolved" ? "success" : "warning"}>{t.status || "open"}</LmsBadge>
                      </div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <input
                          value={ticketReplies[t.id] || ""}
                          onChange={(e) => setTicketReplies((prev) => ({ ...prev, [t.id]: e.target.value }))}
                          placeholder="Admin reply..."
                          style={{ flex: 1, minWidth: 200, padding: "8px 10px", borderRadius: 8, border: "1px solid #c5d6ec" }}
                        />
                        <button
                          type="button"
                          className="lms-btn-primary"
                          disabled={busyKey === `tkt-${t.id}`}
                          onClick={() => handleReplyTicket(t, "resolved")}
                        >
                          Reply &amp; Resolve
                        </button>
                        {t.status === "resolved" && (
                          <button
                            type="button"
                            className="lms-btn-danger"
                            onClick={() => handleDeleteResolvedTicket(t.id)}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <LmsEmptyState icon={LifeBuoy} title="No support tickets" />
              )}
            </LmsCard>
          )}

          {activeView === "reviews" && (
            <LmsCard title="Projects & Questions">
              <div className="lms-list">
                {projects.map((p) => (
                  <div key={p.id} className="lms-list-row">
                    <div>
                      <strong>{p.title || "Item"}</strong>
                      <small>{p.description || p.review_notes}</small>
                    </div>
                    <LmsBadge tone={p.status === "answered" ? "success" : "blue"}>{p.status || "open"}</LmsBadge>
                  </div>
                ))}
              </div>
            </LmsCard>
          )}

          {activeView === "shop" && (
            <div className="lms-two-col">
              <LmsCard title="Add Shop Reward">
                <form onSubmit={handleCreateShopItem} className="lms-form-grid">
                  <label className="lms-field">
                    <span>Reward Title *</span>
                    <input
                      required
                      value={shopForm.title}
                      onChange={(e) => setShopForm({ ...shopForm, title: e.target.value })}
                    />
                  </label>
                  <label className="lms-field">
                    <span>Coins Required *</span>
                    <input
                      type="number"
                      required
                      value={shopForm.cost}
                      onChange={(e) => setShopForm({ ...shopForm, cost: e.target.value })}
                    />
                  </label>
                  <label className="lms-field">
                    <span>Description</span>
                    <textarea
                      rows={3}
                      value={shopForm.description}
                      onChange={(e) => setShopForm({ ...shopForm, description: e.target.value })}
                    />
                  </label>
                  <button type="submit" className="lms-btn-primary" disabled={busyKey === "shop"}>
                    Add Shop Item
                  </button>
                </form>
              </LmsCard>
              <LmsCard title="Active Shop Items">
                <div className="lms-list">
                  {shopItems.map((item) => (
                    <div key={item.id} className="lms-list-row">
                      <div>
                        <strong>{item.title}</strong>
                        <small>{item.cost || item.coins_required} coins</small>
                      </div>
                      <LmsBadge tone="blue">{item.status || "active"}</LmsBadge>
                    </div>
                  ))}
                </div>
              </LmsCard>
            </div>
          )}

          {activeView === "orders" && (
            <AdminOrdersPage
              orders={orders}
              payments={payments}
              users={users}
              courses={courses}
              onRefresh={() => loadAllData(true)}
            />
          )}

          {activeView === "shop-orders" && <AdminShopOrdersPage users={users} />}

          {activeView === "leads" && <AdminLeadsPage />}

          {activeView === "coupons" && <AdminCouponsPage />}

          {activeView === "profile" && (
            <div className="lms-form-grid" style={{ gap: 20 }}>
              <LmsCard title="Administrator Account" subtitle="System-wide access & overview">
                <div className="lms-list-row">
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <span className="lms-avatar" style={{ width: 48, height: 48, fontSize: 16 }}>
                      {(user?.name || user?.email || "A").slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <strong>{user?.name || "Admin"}</strong>
                      <small>{user?.email} · {users.length} users · {courses.length} courses · {orders.length} orders</small>
                    </div>
                  </div>
                  <LmsBadge tone="warning">Administrator</LmsBadge>
                </div>
              </LmsCard>

              <div className="lms-two-col">
                <LmsCard title="Admin Profile" subtitle="Update your display name, username, and phone">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await getLmsPlatformClient().rpc("lms_update_own_profile", {
                        profile_name: profileForm.name.trim() || null,
                        profile_username: profileForm.username?.trim() || null,
                        profile_phone: profileForm.phone.trim() || null,
                      });
                      await refreshProfile();
                      showToast("Admin profile updated.");
                    }}
                    className="lms-form-grid"
                  >
                    <label className="lms-field">
                      <span>Name</span>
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
                    <button type="submit" className="lms-btn-primary">
                      Save Profile
                    </button>
                  </form>
                </LmsCard>

                <LmsCard title="Admin Console Preferences" subtitle="Configure dashboard alerts & monitoring">
                  <div className="lms-form-grid">
                    <label className="lms-switch-row">
                      <div>
                        <strong>Order &amp; Payment Alerts</strong>
                        <small>Surface recent payment orders in notifications</small>
                      </div>
                      <input
                        type="checkbox"
                        checked={adminPrefs.paymentAlerts}
                        onChange={(e) => setAdminPrefs({ ...adminPrefs, paymentAlerts: e.target.checked })}
                      />
                    </label>
                    <label className="lms-switch-row">
                      <div>
                        <strong>Support Ticket Alerts</strong>
                        <small>Highlight unresolved support tickets</small>
                      </div>
                      <input
                        type="checkbox"
                        checked={adminPrefs.ticketAlerts}
                        onChange={(e) => setAdminPrefs({ ...adminPrefs, ticketAlerts: e.target.checked })}
                      />
                    </label>
                    <label className="lms-switch-row">
                      <div>
                        <strong>Compact Table Density</strong>
                        <small>Show more rows per page in User directory</small>
                      </div>
                      <input
                        type="checkbox"
                        checked={adminPrefs.autoRefresh}
                        onChange={(e) => setAdminPrefs({ ...adminPrefs, autoRefresh: e.target.checked })}
                      />
                    </label>
                  </div>
                </LmsCard>
              </div>

              <LmsCard title="Security & Password" subtitle="Update your administrator password">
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

      {/* User Modal */}
      <LmsModal
        isOpen={Boolean(userModal)}
        title={userModal?.mode === "edit" ? "Edit User" : "Add New User"}
        onClose={() => setUserModal(null)}
      >
        {userModal && (
          <form onSubmit={handleSaveUser} className="lms-form-grid">
            <label className="lms-field">
              <span>Full Name *</span>
              <input
                required
                value={userModal.data.name || ""}
                onChange={(e) =>
                  setUserModal({ ...userModal, data: { ...userModal.data, name: e.target.value } })
                }
              />
            </label>
            <label className="lms-field">
              <span>Email *</span>
              <input
                required
                type="email"
                value={userModal.data.email || ""}
                onChange={(e) =>
                  setUserModal({ ...userModal, data: { ...userModal.data, email: e.target.value } })
                }
              />
            </label>
            <label className="lms-field">
              <span>Role *</span>
              <select
                value={userModal.data.role || "student"}
                onChange={(e) =>
                  setUserModal({ ...userModal, data: { ...userModal.data, role: e.target.value } })
                }
              >
                <option value="student">Student</option>
                <option value="mentor">Mentor</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <label className="lms-field">
              <span>{userModal.mode === "edit" ? "Reset Password (optional)" : "Initial Password *"}</span>
              <input
                type="password"
                required={userModal.mode === "create"}
                minLength={8}
                value={userModal.data.password || ""}
                onChange={(e) =>
                  setUserModal({ ...userModal, data: { ...userModal.data, password: e.target.value } })
                }
              />
            </label>
            <button type="submit" className="lms-btn-primary" disabled={busyKey === "save-user"}>
              {busyKey === "save-user" ? "Saving..." : "Save User"}
            </button>
          </form>
        )}
      </LmsModal>

      {/* Course Modal */}
      <LmsModal
        isOpen={Boolean(courseModal)}
        title={courseModal?.mode === "edit" ? "Edit Course" : "Create Course"}
        onClose={() => setCourseModal(null)}
        maxWidth="680px"
      >
        {courseModal && (
          <form onSubmit={handleSaveCourse} className="lms-form-grid">
            <label className="lms-field">
              <span>Course Title *</span>
              <input
                required
                value={courseModal.data.title || ""}
                onChange={(e) =>
                  setCourseModal({ ...courseModal, data: { ...courseModal.data, title: e.target.value } })
                }
              />
            </label>
            <div className="lms-form-row">
              <label className="lms-field">
                <span>Category</span>
                <input
                  value={courseModal.data.category || ""}
                  onChange={(e) =>
                    setCourseModal({ ...courseModal, data: { ...courseModal.data, category: e.target.value } })
                  }
                />
              </label>
              <label className="lms-field">
                <span>Price (INR)</span>
                <input
                  type="number"
                  value={courseModal.data.price ?? 0}
                  onChange={(e) =>
                    setCourseModal({ ...courseModal, data: { ...courseModal.data, price: e.target.value } })
                  }
                />
              </label>
              <label className="lms-field">
                <span>Status</span>
                <select
                  value={courseModal.data.status || "active"}
                  onChange={(e) =>
                    setCourseModal({ ...courseModal, data: { ...courseModal.data, status: e.target.value } })
                  }
                >
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </label>
            </div>
            <label className="lms-field">
              <span>Thumbnail Image URL</span>
              <input
                value={courseModal.data.thumbnail_url || ""}
                onChange={(e) =>
                  setCourseModal({ ...courseModal, data: { ...courseModal.data, thumbnail_url: e.target.value } })
                }
              />
            </label>
            <label className="lms-field">
              <span>Description</span>
              <textarea
                rows={3}
                value={courseModal.data.description || ""}
                onChange={(e) =>
                  setCourseModal({ ...courseModal, data: { ...courseModal.data, description: e.target.value } })
                }
              />
            </label>
            <label className="lms-field">
              <span>Modules &amp; Lessons JSON</span>
              <textarea
                rows={5}
                value={courseModal.data.modulesText || "[]"}
                onChange={(e) =>
                  setCourseModal({ ...courseModal, data: { ...courseModal.data, modulesText: e.target.value } })
                }
                style={{ fontFamily: "monospace", fontSize: 12 }}
              />
            </label>
            <button type="submit" className="lms-btn-primary" disabled={busyKey === "save-course"}>
              {busyKey === "save-course" ? "Saving..." : "Save Course"}
            </button>
          </form>
        )}
      </LmsModal>
      {contentCourse && (
        <AdminCourseContentModal
          course={contentCourse}
          busy={busyKey === "save-curriculum"}
          onClose={() => setContentCourse(null)}
          onSave={async (targetCourse, nextModules) => {
            setBusyKey("save-curriculum");
            try {
              const client = getLmsPlatformClient();
              const answerKeyRows = [];
              const sanitizedModules = (nextModules || []).map((mod, mIdx) => {
                const modId = String(mod.id || `mod_${mIdx}`);
                if (!mod.quiz || !Array.isArray(mod.quiz.questions)) return { ...mod, id: modId };
                const passMark = Number(mod.quiz.pass_mark ?? 60);
                const publicQuestions = mod.quiz.questions.map((q, qIdx) => {
                  const qId = String(q.id || `q_${mIdx}_${qIdx}`);
                  if (q.correctIndex !== undefined && q.correctIndex !== null) {
                    answerKeyRows.push({
                      course_id: targetCourse.id,
                      module_id: modId,
                      question_id: qId,
                      correct_index: Math.max(0, Number(q.correctIndex || 0)),
                      marks: Math.max(1, Number(q.marks || 1)),
                      pass_mark: Math.min(100, Math.max(0, passMark)),
                      updated_at: new Date().toISOString(),
                    });
                  }
                  const {
                    correctIndex: _strippedCamel,
                    correct_index: _strippedSnake,
                    correctOption: _strippedOpt,
                    answer: _strippedAns,
                    ...rest
                  } = q;
                  return { ...rest, id: qId };
                });
                return { ...mod, id: modId, quiz: { ...mod.quiz, questions: publicQuestions } };
              });

              if (answerKeyRows.length > 0) {
                const { error: keyErr } = await client
                  .from("course_quiz_answer_keys")
                  .upsert(answerKeyRows, { onConflict: "course_id,module_id,question_id" });
                if (keyErr) throw keyErr;
              }

              const { error } = await client
                .from("courses")
                .update({ modules: sanitizedModules, updated_at: new Date().toISOString() })
                .eq("id", targetCourse.id);
              if (error) throw error;
              showToast(`Saved curriculum for ${targetCourse.title}.`);
              setContentCourse(null);
              await loadAllData(true);
            } catch (err) {
              showToast(userFriendlyError(err, "Unable to save curriculum."), "error");
            } finally {
              setBusyKey("");
            }
          }}
        />
      )}
    </LmsPortalLayout>
  );
}
