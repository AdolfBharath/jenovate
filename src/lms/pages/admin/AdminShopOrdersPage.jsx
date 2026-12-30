import React, { useEffect, useMemo, useState } from "react";
import { Download, ShoppingBag } from "lucide-react";
import { LmsAlert, LmsBadge, LmsCard, LmsEmptyState } from "../../components/LmsSharedUI.jsx";
import { escapeCsvCell } from "../../services/couponMath.js";
import { formatDateTime, safeSelect, sameId } from "../../services/portalUtils.js";
import { getLmsPlatformClient } from "../../services/supabaseClient.js";

export default function AdminShopOrdersPage({ users = [] }) {
  const [purchases, setPurchases] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [alert, setAlert] = useState({ tone: "info", message: "" });
  const [busyId, setBusyId] = useState("");

  async function loadPurchases() {
    const client = getLmsPlatformClient();
    const rows = await safeSelect(client, "shop_purchases", "*", { order: "created_at", limit: 200 });
    setPurchases(rows);
  }

  useEffect(() => {
    loadPurchases();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return purchases.filter((p) => {
      const st = String(p.status || "processing").toLowerCase();
      if (statusFilter !== "all" && st !== statusFilter) return false;
      if (!q) return true;
      const stu = users.find((u) => sameId(u.id, p.user_id));
      return (
        String(p.item_title || "").toLowerCase().includes(q) ||
        String(stu?.name || "").toLowerCase().includes(q) ||
        String(stu?.email || "").toLowerCase().includes(q)
      );
    });
  }, [purchases, users, statusFilter, search]);

  async function updateStatus(purchaseId, nextStatus) {
    setBusyId(purchaseId);
    setAlert({ tone: "info", message: "" });
    try {
      const { error } = await getLmsPlatformClient().rpc("lms_admin_update_shop_purchase", {
        p_purchase_id: purchaseId,
        p_status: nextStatus,
        p_admin_notes: `Updated by admin to ${nextStatus}`,
      });
      if (error) throw error;
      setAlert({ tone: "success", message: `Order marked ${nextStatus}.` });
      await loadPurchases();
    } catch (err) {
      setAlert({ tone: "error", message: err?.message || "Apply the phase 1 security migration to enable transactional fulfillment." });
    } finally {
      setBusyId("");
    }
  }

  function exportCsv() {
    const header = ["Date", "Student", "Item", "Coins Spent", "Status"];
    const rows = filtered.map((p) => {
      const stu = users.find((u) => sameId(u.id, p.user_id));
      return [p.created_at, stu?.name || stu?.email || p.user_id, p.item_title, p.coins_spent, p.status || "processing"];
    });
    const csv = [header, ...rows].map((r) => r.map(escapeCsvCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "jenovate-shop-orders.csv";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {alert.message && (
        <LmsAlert tone={alert.tone} message={alert.message} onClose={() => setAlert({ tone: "info", message: "" })} />
      )}
      <LmsCard
        title="Shop Orders & Fulfillment"
        subtitle="Student coin-redemption orders"
        actions={<button type="button" className="lms-btn-secondary" onClick={exportCsv}><Download size={14} /> Export CSV</button>}
      >
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
          <input type="search" placeholder="Search student or item..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ flex: "1 1 220px", padding: "8px 12px", borderRadius: 10, border: "1px solid #c5d6ec", fontSize: 13 }} />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: "8px 12px", borderRadius: 10, border: "1px solid #c5d6ec", fontSize: 13 }}>
            <option value="all">All statuses</option>
            <option value="processing">Processing</option>
            <option value="fulfilled">Fulfilled</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        {filtered.length === 0 ? (
          <LmsEmptyState icon={ShoppingBag} title="No shop orders yet" detail="Student coin redemptions will appear here." />
        ) : (
          <div className="lms-table-wrap">
            <table className="lms-table">
              <thead><tr><th>Date</th><th>Student</th><th>Item</th><th>Coins</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {filtered.map((p) => {
                  const stu = users.find((u) => sameId(u.id, p.user_id));
                  const st = String(p.status || "processing").toLowerCase();
                  return (
                    <tr key={p.id}>
                      <td>{formatDateTime(p.created_at)}</td>
                      <td><strong>{stu?.name || "Student"}</strong><div className="lms-muted" style={{ fontSize: 11 }}>{stu?.email}</div></td>
                      <td>{p.item_title}</td>
                      <td>{p.coins_spent} coins</td>
                      <td><LmsBadge tone={st === "fulfilled" ? "success" : st === "cancelled" ? "danger" : "warning"}>{st}</LmsBadge></td>
                      <td>
                        <div style={{ display: "flex", gap: 6 }}>
                          {st !== "fulfilled" && <button type="button" className="lms-btn-secondary" disabled={busyId === p.id} onClick={() => updateStatus(p.id, "fulfilled")}>Fulfill</button>}
                          {st === "processing" && <button type="button" className="lms-btn-secondary" disabled={busyId === p.id} onClick={() => updateStatus(p.id, "cancelled")}>Cancel</button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </LmsCard>
    </div>
  );
}
