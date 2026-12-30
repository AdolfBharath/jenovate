import React, { useMemo, useState } from "react";
import { CreditCard, Download, RefreshCw, Search } from "lucide-react";
import { LmsAlert, LmsBadge, LmsCard, LmsEmptyState, LmsModal } from "../../components/LmsSharedUI.jsx";
import { escapeCsvCell } from "../../services/couponMath.js";
import { formatDateTime, formatMoney, sameId } from "../../services/portalUtils.js";
import { getLmsPlatformClient } from "../../services/supabaseClient.js";

export default function AdminOrdersPage({ orders = [], payments = [], users = [], courses = [], onRefresh }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [courseFilter, setCourseFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [refundReason, setRefundReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [alert, setAlert] = useState({ tone: "info", message: "" });

  const paymentByOrder = useMemo(
    () => new Map(payments.map((p) => [String(p.order_id), p])),
    [payments],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const stu = users.find((u) => sameId(u.id, o.user_id));
      const p = paymentByOrder.get(String(o.id));
      const st = String(p?.status || o.status || "pending").toLowerCase();
      if (statusFilter !== "all" && st !== statusFilter) return false;
      if (courseFilter !== "all" && !sameId(o.course_id, courseFilter)) return false;
      if (!q) return true;
      return (
        String(o.provider_order_id || o.id).toLowerCase().includes(q) ||
        String(stu?.name || "").toLowerCase().includes(q) ||
        String(stu?.email || "").toLowerCase().includes(q)
      );
    });
  }, [orders, users, paymentByOrder, search, statusFilter, courseFilter]);

  async function handleRefund(order) {
    if (!order) return;
    setBusy(true);
    setAlert({ tone: "info", message: "" });
    try {
      const client = getLmsPlatformClient();
      const { data, error } = await client.functions.invoke("admin-refund-order", {
        body: {
          order_id: order.id,
          amount: Number(order.amount),
          reason: refundReason.trim() || "Admin initiated refund",
        },
      });
      if (error) throw error;
      setAlert({ tone: "success", message: `Refund submitted (${data?.refund?.status || "pending"}).` });
      setSelectedOrder(null);
      setRefundReason("");
      await onRefresh?.();
    } catch (err) {
      setAlert({ tone: "error", message: err?.message || "Refund Edge Function not deployed or Cashfree credentials missing." });
    } finally {
      setBusy(false);
    }
  }

  function exportCsv() {
    const header = ["Order ID", "Student", "Email", "Course", "Coupon", "Original", "Discount", "Paid", "Status", "Date"];
    const rows = filtered.map((o) => {
      const stu = users.find((u) => sameId(u.id, o.user_id));
      const course = courses.find((c) => sameId(c.id, o.course_id));
      const p = paymentByOrder.get(String(o.id));
      return [
        o.provider_order_id || o.id,
        stu?.name || "",
        stu?.email || "",
        course?.title || o.product_ref || "",
        o.coupon_code || "",
        o.original_amount ?? o.amount,
        o.discount_amount ?? 0,
        o.amount,
        p?.status || o.status,
        o.created_at,
      ];
    });
    const csv = [header, ...rows].map((r) => r.map(escapeCsvCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "jenovate-orders-report.csv";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {alert.message && (
        <LmsAlert tone={alert.tone} message={alert.message} onClose={() => setAlert({ tone: "info", message: "" })} />
      )}
      <LmsCard
        title="Orders & Refunds"
        subtitle={`${filtered.length} matching orders`}
        actions={
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="lms-btn-secondary" onClick={exportCsv}><Download size={14} /> Export CSV</button>
            <button type="button" className="lms-btn-secondary" onClick={onRefresh}><RefreshCw size={14} /> Refresh</button>
          </div>
        }
      >
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
          <div style={{ position: "relative", flex: "1 1 220px" }}>
            <Search size={14} style={{ position: "absolute", left: 10, top: 11, color: "#64748b" }} />
            <input
              type="search"
              placeholder="Search student, email, or order ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: "100%", padding: "8px 12px 8px 32px", borderRadius: 10, border: "1px solid #c5d6ec", fontSize: 13 }}
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: "8px 12px", borderRadius: 10, border: "1px solid #c5d6ec", fontSize: 13 }}>
            <option value="all">All statuses</option>
            <option value="paid">Paid</option>
            <option value="success">Success</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
          <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} style={{ padding: "8px 12px", borderRadius: 10, border: "1px solid #c5d6ec", fontSize: 13 }}>
            <option value="all">All courses</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>

        {filtered.length === 0 ? (
          <LmsEmptyState icon={CreditCard} title="No orders found" detail="Course and Launchpad orders will appear here." />
        ) : (
          <div className="lms-table-wrap">
            <table className="lms-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Student</th>
                  <th>Course / Plan</th>
                  <th>Coupon</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 100).map((o) => {
                  const stu = users.find((u) => sameId(u.id, o.user_id));
                  const course = courses.find((c) => sameId(c.id, o.course_id));
                  const p = paymentByOrder.get(String(o.id));
                  const status = p?.status || o.status || "pending";
                  return (
                    <tr key={o.id}>
                      <td><code>{String(o.provider_order_id || o.id).slice(0, 18)}</code></td>
                      <td><strong>{stu?.name || "Student"}</strong><div className="lms-muted" style={{ fontSize: 11 }}>{stu?.email}</div></td>
                      <td>{course?.title || o.product_ref || "Program"}</td>
                      <td>{o.coupon_code || "—"}</td>
                      <td><strong>{formatMoney(o.amount, o.currency)}</strong></td>
                      <td><LmsBadge tone={status === "paid" || status === "success" ? "success" : status === "failed" ? "danger" : "warning"}>{status}</LmsBadge></td>
                      <td>{formatDateTime(p?.verified_at || o.created_at)}</td>
                      <td><button type="button" className="lms-btn-secondary" onClick={() => setSelectedOrder(o)}>Details</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </LmsCard>

      {selectedOrder && (
        <LmsModal title={`Order ${selectedOrder.provider_order_id || selectedOrder.id}`} onClose={() => setSelectedOrder(null)}>
          <div style={{ display: "grid", gap: 10 }}>
            <p className="lms-muted">Amount: <strong>{formatMoney(selectedOrder.amount, selectedOrder.currency)}</strong> · Status: <strong>{selectedOrder.status}</strong></p>
            {["paid", "success", "completed"].includes(String(selectedOrder.status || "").toLowerCase()) && (
              <>
                <label className="lms-field">
                  <span>Refund Reason</span>
                  <input value={refundReason} onChange={(e) => setRefundReason(e.target.value)} placeholder="Customer requested refund per policy" />
                </label>
                <button type="button" className="lms-btn-primary" disabled={busy} onClick={() => handleRefund(selectedOrder)}>
                  {busy ? "Processing..." : "Initiate Verified Refund"}
                </button>
              </>
            )}
          </div>
        </LmsModal>
      )}
    </div>
  );
}
