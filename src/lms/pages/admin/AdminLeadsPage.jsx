import React, { useEffect, useMemo, useState } from "react";
import { Download, Users } from "lucide-react";
import { LmsAlert, LmsBadge, LmsCard, LmsEmptyState } from "../../components/LmsSharedUI.jsx";
import { escapeCsvCell } from "../../services/couponMath.js";
import { formatDateTime, safeSelect } from "../../services/portalUtils.js";
import { getLmsPlatformClient } from "../../services/supabaseClient.js";

const STATUSES = ["new", "contacted", "interested", "follow_up", "converted", "rejected"];

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [alert, setAlert] = useState({ tone: "info", message: "" });

  async function loadLeads() {
    const rows = await safeSelect(getLmsPlatformClient(), "program_applications", "*", { order: "created_at", limit: 250 });
    setLeads(rows);
  }

  useEffect(() => {
    loadLeads();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== "all" && l.status !== statusFilter) return false;
      if (!q) return true;
      return (
        String(l.full_name || "").toLowerCase().includes(q) ||
        String(l.email || "").toLowerCase().includes(q) ||
        String(l.phone || "").toLowerCase().includes(q) ||
        String(l.program_title || "").toLowerCase().includes(q)
      );
    });
  }, [leads, search, statusFilter]);

  async function updateLeadStatus(id, status) {
    try {
      const { error } = await getLmsPlatformClient()
        .from("program_applications")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
      setAlert({ tone: "success", message: `Lead marked as ${status}.` });
      await loadLeads();
    } catch (err) {
      setAlert({ tone: "error", message: err?.message || "Unable to update lead status." });
    }
  }

  function exportCsv() {
    const header = ["Date", "Name", "Email", "Phone", "Program", "Plan", "Status", "Source"];
    const rows = filtered.map((l) => [l.created_at, l.full_name, l.email, l.phone, l.program_title, l.plan_name || "", l.status, l.source || "website"]);
    const csv = [header, ...rows].map((r) => r.map(escapeCsvCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "jenovate-leads.csv";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {alert.message && (
        <LmsAlert tone={alert.tone} message={alert.message} onClose={() => setAlert({ tone: "info", message: "" })} />
      )}
      <LmsCard
        title="Leads & Program Applications"
        subtitle={`${filtered.length} applications`}
        actions={<button type="button" className="lms-btn-secondary" onClick={exportCsv}><Download size={14} /> Export CSV</button>}
      >
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
          <input type="search" placeholder="Search name, email, phone, or program..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ flex: "1 1 220px", padding: "8px 12px", borderRadius: 10, border: "1px solid #c5d6ec", fontSize: 13 }} />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: "8px 12px", borderRadius: 10, border: "1px solid #c5d6ec", fontSize: 13 }}>
            <option value="all">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
          </select>
        </div>
        {filtered.length === 0 ? (
          <LmsEmptyState icon={Users} title="No applications yet" detail="Apply 20261226_security_rls_and_modules.sql to enable database storage for program applications." />
        ) : (
          <div className="lms-table-wrap">
            <table className="lms-table">
              <thead><tr><th>Date</th><th>Applicant</th><th>Contact</th><th>Program</th><th>Status</th><th>Update</th></tr></thead>
              <tbody>
                {filtered.map((l) => (
                  <tr key={l.id}>
                    <td>{formatDateTime(l.created_at)}</td>
                    <td><strong>{l.full_name}</strong><div className="lms-muted" style={{ fontSize: 11 }}>{l.college || ""}</div></td>
                    <td><div>{l.email}</div><small className="lms-muted">{l.phone}</small></td>
                    <td>{l.program_title}<div className="lms-muted" style={{ fontSize: 11 }}>{l.plan_name || ""}</div></td>
                    <td><LmsBadge tone={l.status === "converted" ? "success" : l.status === "rejected" ? "danger" : "blue"}>{l.status}</LmsBadge></td>
                    <td>
                      <select value={l.status} onChange={(e) => updateLeadStatus(l.id, e.target.value)} style={{ padding: "6px 8px", borderRadius: 8, border: "1px solid #c5d6ec", fontSize: 12 }}>
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </LmsCard>
    </div>
  );
}
