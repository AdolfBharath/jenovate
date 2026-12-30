import React, { useEffect, useMemo, useState } from "react";
import { Download, Edit3, Percent, Plus, Power, Search, Tag, TrendingUp, Users } from "lucide-react";
import {
  LmsAlert,
  LmsBadge,
  LmsCard,
  LmsEmptyState,
  LmsModal,
  LmsStatCard,
} from "../../components/LmsSharedUI.jsx";
import { escapeCsvCell, normalizeCouponCode } from "../../services/couponMath.js";
import {
  adminCreateCoupon,
  adminToggleCoupon,
  adminUpdateCoupon,
  fetchAdminCouponAnalytics,
} from "../../services/couponService.js";
import { formatDate, formatMoney } from "../../services/portalUtils.js";

const EMPTY_FORM = {
  id: "",
  code: "",
  title: "",
  description: "",
  discount_percent: 10,
  max_discount_amount: "",
  min_purchase_amount: 0,
  starts_at: "",
  expires_at: "",
  global_usage_limit: "",
  per_user_usage_limit: 1,
  applies_to: "all",
  first_time_only: false,
  is_active: true,
};

export default function AdminCouponsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [summary, setSummary] = useState({
    total_coupons: 0,
    active_coupons: 0,
    total_redemptions: 0,
    total_discount_given: 0,
    total_revenue_generated: 0,
  });
  const [coupons, setCoupons] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all"); // all | active | disabled | courses | launchpad
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const data = await fetchAdminCouponAnalytics();
      setSummary(data?.summary || summary);
      setCoupons(data?.coupons || []);
      setRedemptions(data?.redemptions || []);
    } catch (err) {
      setError(
        err?.message ||
          "Coupon Edge Functions are not deployed yet. Apply supabase/migrations/20261226_coupon_management.sql and deploy the coupon functions.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredCoupons = useMemo(() => {
    const q = search.trim().toLowerCase();
    return coupons.filter((c) => {
      const matchQ =
        !q ||
        String(c.code || "").toLowerCase().includes(q) ||
        String(c.title || "").toLowerCase().includes(q);
      if (!matchQ) return false;
      if (filterStatus === "active") return c.is_active;
      if (filterStatus === "disabled") return !c.is_active;
      if (filterStatus === "courses") return c.applies_to === "courses" || c.applies_to === "all";
      if (filterStatus === "launchpad") return c.applies_to === "launchpad" || c.applies_to === "all";
      return true;
    });
  }, [coupons, search, filterStatus]);

  function openCreate() {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(c) {
    setForm({
      id: c.id,
      code: c.code || "",
      title: c.title || "",
      description: c.description || "",
      discount_percent: Number(c.discount_percent || 10),
      max_discount_amount: c.max_discount_amount ?? "",
      min_purchase_amount: Number(c.min_purchase_amount || 0),
      starts_at: c.starts_at ? String(c.starts_at).slice(0, 16) : "",
      expires_at: c.expires_at ? String(c.expires_at).slice(0, 16) : "",
      global_usage_limit: c.global_usage_limit ?? "",
      per_user_usage_limit: Number(c.per_user_usage_limit || 1),
      applies_to: c.applies_to || "all",
      first_time_only: Boolean(c.first_time_only),
      is_active: Boolean(c.is_active),
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setToast("");
    try {
      const payload = {
        ...form,
        code: normalizeCouponCode(form.code),
        discount_percent: Number(form.discount_percent),
        max_discount_amount: form.max_discount_amount === "" ? null : Number(form.max_discount_amount),
        min_purchase_amount: Number(form.min_purchase_amount || 0),
        global_usage_limit: form.global_usage_limit === "" ? null : Number(form.global_usage_limit),
        per_user_usage_limit: Number(form.per_user_usage_limit || 1),
        starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : undefined,
        expires_at: form.expires_at ? new Date(form.expires_at).toISOString() : null,
      };
      if (form.id) {
        await adminUpdateCoupon(payload);
        setToast(`Updated coupon ${payload.code}.`);
      } else {
        await adminCreateCoupon(payload);
        setToast(`Created coupon ${payload.code}.`);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err?.message || "Failed to save coupon.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(c) {
    setError("");
    setToast("");
    try {
      await adminToggleCoupon(c.id, !c.is_active);
      setToast(`${c.code} ${c.is_active ? "disabled" : "enabled"}.`);
      await loadData();
    } catch (err) {
      setError(err?.message || "Unable to update coupon status.");
    }
  }

  function exportCsv() {
    const header = ["Code", "Title", "Discount %", "Max Cap", "Min Purchase", "Applies To", "Used", "Revenue", "Discount Given", "Status"];
    const rows = filteredCoupons.map((c) => [
      c.code,
      c.title,
      c.discount_percent,
      c.max_discount_amount ?? "",
      c.min_purchase_amount ?? 0,
      c.applies_to,
      c.redemption_count ?? c.used_count ?? 0,
      c.revenue_total ?? 0,
      c.discount_total ?? 0,
      c.is_active ? "Active" : "Disabled",
    ]);
    const csv = [header, ...rows].map((row) => row.map(escapeCsvCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "jenovate-coupons-report.csv";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div style={{ display: "grid", gap: 18 }}>
      {error && <LmsAlert tone="error" onDismiss={() => setError("")}>{error}</LmsAlert>}
      {toast && <LmsAlert tone="success" onDismiss={() => setToast("")}>{toast}</LmsAlert>}

      <div className="lms-kpi-grid">
        <LmsStatCard icon={Tag} label="Active Coupons" value={summary.active_coupons} hint={`${summary.total_coupons} total`} tone="blue" />
        <LmsStatCard icon={Users} label="Redemptions" value={summary.total_redemptions} hint="Verified paid orders" tone="green" />
        <LmsStatCard icon={Percent} label="Discount Given" value={formatMoney(summary.total_discount_given)} hint="Cumulative savings" tone="amber" />
        <LmsStatCard icon={TrendingUp} label="Coupon Revenue" value={formatMoney(summary.total_revenue_generated)} hint="Verified net revenue" tone="navy" />
      </div>

      <LmsCard
        title="Coupons & Offers"
        subtitle="Percentage-only discount management for Courses & Launchpad"
        actions={
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="lms-btn-secondary" onClick={exportCsv}>
              <Download size={14} /> Export CSV
            </button>
            <button type="button" className="lms-btn-primary" onClick={openCreate}>
              <Plus size={14} /> Create Coupon
            </button>
          </div>
        }
      >
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
          <div style={{ position: "relative", flex: "1 1 220px" }}>
            <Search size={14} style={{ position: "absolute", left: 10, top: 11, color: "#64748b" }} />
            <input
              type="search"
              placeholder="Search coupon code or title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: "100%", padding: "8px 12px 8px 32px", borderRadius: 10, border: "1px solid #c5d6ec", fontSize: 13 }}
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ padding: "8px 12px", borderRadius: 10, border: "1px solid #c5d6ec", fontSize: 13 }}
          >
            <option value="all">All coupons</option>
            <option value="active">Active only</option>
            <option value="disabled">Disabled only</option>
            <option value="courses">Courses eligible</option>
            <option value="launchpad">Launchpad eligible</option>
          </select>
        </div>

        {loading ? (
          <p className="lms-muted">Loading coupon analytics...</p>
        ) : filteredCoupons.length === 0 ? (
          <LmsEmptyState icon={Tag} title="No coupons found" detail="Create a percentage-based coupon for courses or Launchpad plans." />
        ) : (
          <div className="lms-table-wrap">
            <table className="lms-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Eligibility</th>
                  <th>Usage</th>
                  <th>Revenue</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCoupons.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.code}</strong>
                      <div className="lms-muted" style={{ fontSize: 11 }}>{c.title}</div>
                    </td>
                    <td>
                      <strong>{c.discount_percent}%</strong>
                      {c.max_discount_amount && <div className="lms-muted" style={{ fontSize: 11 }}>Cap: {formatMoney(c.max_discount_amount)}</div>}
                    </td>
                    <td>
                      <span style={{ textTransform: "capitalize" }}>{c.applies_to}</span>
                      {c.first_time_only && <div className="lms-muted" style={{ fontSize: 11 }}>First purchase only</div>}
                    </td>
                    <td>
                      {c.redemption_count ?? c.used_count ?? 0}
                      {c.global_usage_limit ? ` / ${c.global_usage_limit}` : ""}
                    </td>
                    <td>{formatMoney(c.revenue_total ?? 0)}</td>
                    <td><LmsBadge tone={c.is_active ? "success" : "neutral"}>{c.is_active ? "Active" : "Disabled"}</LmsBadge></td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button type="button" className="lms-btn-secondary" onClick={() => openEdit(c)} aria-label={`Edit ${c.code}`}>
                          <Edit3 size={13} />
                        </button>
                        <button type="button" className="lms-btn-secondary" onClick={() => handleToggle(c)} aria-label={`Toggle ${c.code}`}>
                          <Power size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </LmsCard>

      <LmsCard title="Recent Redemption History" subtitle="Finalized only after verified payment">
        {redemptions.length === 0 ? (
          <LmsEmptyState icon={Percent} title="No redemptions yet" detail="Verified coupon redemptions will appear here automatically." />
        ) : (
          <div className="lms-table-wrap">
            <table className="lms-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Product</th>
                  <th>Original</th>
                  <th>Discount</th>
                  <th>Paid</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {redemptions.slice(0, 25).map((r) => (
                  <tr key={r.id}>
                    <td>{formatDate(r.redeemed_at)}</td>
                    <td>{r.product_type} · {r.product_id}</td>
                    <td>{formatMoney(r.original_amount)}</td>
                    <td>-{formatMoney(r.discount_amount)} ({r.discount_percent}%)</td>
                    <td><strong>{formatMoney(r.final_amount)}</strong></td>
                    <td><LmsBadge tone={r.status === "redeemed" ? "success" : "danger"}>{r.status}</LmsBadge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </LmsCard>

      {modalOpen && (
        <LmsModal title={form.id ? `Edit Coupon: ${form.code}` : "Create Coupon"} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSave} className="lms-form-grid">
            <label className="lms-field">
              <span>Coupon Code *</span>
              <input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="FESTIVE20" />
            </label>
            <label className="lms-field">
              <span>Title *</span>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Festive 20% Off" />
            </label>
            <label className="lms-field">
              <span>Discount Percentage (1–100%) *</span>
              <input required type="number" min="1" max="100" step="0.01" value={form.discount_percent} onChange={(e) => setForm({ ...form, discount_percent: e.target.value })} />
            </label>
            <label className="lms-field">
              <span>Max Discount Cap (₹, optional)</span>
              <input type="number" min="1" value={form.max_discount_amount} onChange={(e) => setForm({ ...form, max_discount_amount: e.target.value })} />
            </label>
            <label className="lms-field">
              <span>Min Purchase Amount (₹)</span>
              <input type="number" min="0" value={form.min_purchase_amount} onChange={(e) => setForm({ ...form, min_purchase_amount: e.target.value })} />
            </label>
            <label className="lms-field">
              <span>Applies To</span>
              <select value={form.applies_to} onChange={(e) => setForm({ ...form, applies_to: e.target.value })}>
                <option value="all">All (Courses &amp; Launchpad)</option>
                <option value="courses">Courses Only</option>
                <option value="launchpad">Launchpad Only</option>
                <option value="specific">Specific Products</option>
              </select>
            </label>
            <label className="lms-field">
              <span>Global Usage Limit (optional)</span>
              <input type="number" min="1" value={form.global_usage_limit} onChange={(e) => setForm({ ...form, global_usage_limit: e.target.value })} />
            </label>
            <label className="lms-field">
              <span>Per-User Usage Limit *</span>
              <input required type="number" min="1" value={form.per_user_usage_limit} onChange={(e) => setForm({ ...form, per_user_usage_limit: e.target.value })} />
            </label>
            <label className="lms-field">
              <span>Start Date</span>
              <input type="datetime-local" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
            </label>
            <label className="lms-field">
              <span>Expiry Date</span>
              <input type="datetime-local" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} />
            </label>
            <label className="lms-switch-row">
              <div>
                <strong>First-time purchase only</strong>
                <small>Restrict coupon to learners with no prior paid orders</small>
              </div>
              <input type="checkbox" checked={form.first_time_only} onChange={(e) => setForm({ ...form, first_time_only: e.target.checked })} />
            </label>
            <button type="submit" className="lms-btn-primary" disabled={saving}>
              {saving ? "Saving..." : form.id ? "Save Changes" : "Create Coupon"}
            </button>
          </form>
        </LmsModal>
      )}
    </div>
  );
}
