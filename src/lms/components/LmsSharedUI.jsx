import React, { useMemo, useState } from "react";
import { AlertCircle, ArrowUpDown, CheckCircle2, ChevronLeft, ChevronRight, Info, Search, X } from "lucide-react";
import JenovateLogo from "../../components/JenovateLogo.jsx";

export function LmsCard({ title, subtitle, actions, children, className = "" }) {
  return (
    <section className={`lms-card ${className}`.trim()}>
      {(title || subtitle || actions) && (
        <header className="lms-card-header">
          <div>
            {title && <h3>{title}</h3>}
            {subtitle && <p>{subtitle}</p>}
          </div>
          {actions && <div className="lms-card-actions">{actions}</div>}
        </header>
      )}
      <div className="lms-card-body">{children}</div>
    </section>
  );
}

export function LmsStatCard({ icon: Icon, label, value, hint, tone = "purple" }) {
  return (
    <article className={`lms-stat-card tone-${tone}`}>
      {Icon && (
        <span className="lms-stat-icon" aria-hidden="true">
          <Icon size={20} />
        </span>
      )}
      <div className="lms-stat-copy">
        <span className="lms-stat-label">{label}</span>
        <strong className="lms-stat-value">{value}</strong>
        {hint && <small className="lms-stat-hint">{hint}</small>}
      </div>
    </article>
  );
}

export function LmsBadge({ children, tone = "neutral" }) {
  return <span className={`lms-badge tone-${tone}`}>{children}</span>;
}

export function LmsAlert({ tone = "info", message, onClose }) {
  if (!message) return null;
  const Icon = tone === "error" ? AlertCircle : tone === "success" ? CheckCircle2 : Info;
  return (
    <div className={`lms-alert ${tone}`} role={tone === "error" ? "alert" : "status"}>
      <Icon size={16} />
      <span className="lms-alert-text">{message}</span>
      {onClose && (
        <button type="button" className="lms-alert-close" onClick={onClose} aria-label="Dismiss">
          <X size={14} />
        </button>
      )}
    </div>
  );
}

export function LmsEmptyState({ icon: Icon, title, detail, action }) {
  return (
    <div className="lms-empty-state">
      {Icon && (
        <div className="lms-empty-icon" aria-hidden="true">
          <Icon size={24} />
        </div>
      )}
      <strong>{title}</strong>
      {detail && <p>{detail}</p>}
      {action && <div className="lms-empty-action">{action}</div>}
    </div>
  );
}

export function LmsLoadingState({ label = "Loading Jenovate...", fullScreen = false }) {
  return (
    <div className={`lms-modern-loader ${fullScreen ? "is-fullscreen" : ""}`} role="status" aria-live="polite">
      <div className="lms-loader-minimal">
        <div className="lms-loader-logo">
          <JenovateLogo style={{ height: "38px" }} />
        </div>
        <div className="lms-loader-bar" aria-hidden="true">
          <span />
        </div>
        <p className="lms-loader-label">{label}</p>
      </div>
    </div>
  );
}

export function LmsDashboardSkeleton() {
  return (
    <div className="lms-skeleton-grid" aria-label="Loading dashboard">
      <div className="lms-skeleton-row">
        <div className="lms-skeleton-box" />
        <div className="lms-skeleton-box" />
        <div className="lms-skeleton-box" />
        <div className="lms-skeleton-box" />
      </div>
      <div className="lms-two-col">
        <div className="lms-skeleton-card" />
        <div className="lms-skeleton-card" />
      </div>
    </div>
  );
}

export function LmsProgressBar({ value = 0, label }) {
  const pct = Math.min(100, Math.max(0, Math.round(Number(value) || 0)));
  return (
    <div className="lms-progress-wrap">
      {label !== undefined && (
        <div className="lms-progress-meta">
          <span>{label}</span>
          <strong>{pct}%</strong>
        </div>
      )}
      <div className="lms-progress-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="lms-progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function LmsBarChart({ items = [], emptyLabel = "No activity recorded yet." }) {
  if (!items.length) {
    return <p className="lms-muted">{emptyLabel}</p>;
  }
  return (
    <div className="lms-bar-chart">
      {items.map((item, idx) => {
        const pct = Math.min(100, Math.max(0, Math.round(Number(item.value) || 0)));
        return (
          <div key={item.id || idx} className="lms-bar-row">
            <div className="lms-bar-meta">
              <span>{item.label}</span>
              <span>{item.displayValue ?? `${pct}%`}</span>
            </div>
            <div className="lms-bar-track">
              <div className="lms-bar-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function LmsDonutChart({ segments = [], centerLabel = "Total", centerValue = "0" }) {
  const total = segments.reduce((sum, s) => sum + Math.max(0, Number(s.value) || 0), 0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="lms-donut-wrap">
      <svg width="136" height="136" viewBox="0 0 136 136" role="img" aria-label={`${centerLabel}: ${centerValue}`}>
        <circle cx="68" cy="68" r={radius} fill="none" stroke="#ECEFF6" strokeWidth="16" />
        {total > 0 &&
          segments.map((seg, idx) => {
            const val = Math.max(0, Number(seg.value) || 0);
            const dash = (val / total) * circumference;
            const currentOffset = offset;
            offset += dash;
            return (
              <circle
                key={seg.label || idx}
                cx="68"
                cy="68"
                r={radius}
                fill="none"
                stroke={seg.color || "#6D4AFF"}
                strokeWidth="16"
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-currentOffset}
                transform="rotate(-90 68 68)"
              />
            );
          })}
        <text x="68" y="64" textAnchor="middle" fontSize="20" fontWeight="800" fill="#172033">
          {centerValue}
        </text>
        <text x="68" y="82" textAnchor="middle" fontSize="11" fontWeight="600" fill="#8992A5">
          {centerLabel}
        </text>
      </svg>

      <div className="lms-donut-legend">
        {segments.map((seg, idx) => (
          <div key={seg.label || idx} className="lms-legend-item">
            <span>
              <i className="lms-legend-dot" style={{ background: seg.color || "#6D4AFF" }} />
              {seg.label}
            </span>
            <strong>{seg.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LmsDataTable({
  rows = [],
  columns = [],
  searchPlaceholder = "Search...",
  pageSize = 8,
  emptyTitle = "No records found",
  emptyDetail = "",
  extraFilters = null,
  compactPagination = false,
}) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState("");
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? rows.filter((row) =>
          columns.some((col) => {
            const val = col.accessor ? col.accessor(row) : row[col.key];
            return String(val ?? "").toLowerCase().includes(q);
          })
        )
      : rows;

    if (!sortKey) return list;
    const col = columns.find((c) => c.key === sortKey);
    return [...list].sort((a, b) => {
      const av = col?.accessor ? col.accessor(a) : a[sortKey];
      const bv = col?.accessor ? col.accessor(b) : b[sortKey];
      const cmp = String(av ?? "").localeCompare(String(bv ?? ""), undefined, { numeric: true });
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [rows, columns, query, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  function toggleSort(key) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  return (
    <div>
      <div className="lms-table-controls">
        <div className="lms-topbar-search" style={{ display: "flex" }}>
          <Search size={15} />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={searchPlaceholder}
            style={{ width: 220 }}
          />
        </div>
        {extraFilters}
      </div>

      {paged.length ? (
        <>
          <div className="lms-table-wrap">
            <table className="lms-table">
              <thead>
                <tr>
                  {columns.map((col) => (
                    <th key={col.key}>
                      {col.sortable ? (
                        <button type="button" className="lms-sort-btn" onClick={() => toggleSort(col.key)}>
                          {col.label}
                          <ArrowUpDown size={12} />
                        </button>
                      ) : (
                        col.label
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paged.map((row, idx) => (
                  <tr key={row.id || idx}>
                    {columns.map((col) => (
                      <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {(compactPagination || totalPages > 1) && (
            <div className="lms-pagination">
              <span>
                Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filtered.length)} of{" "}
                {filtered.length}{compactPagination ? " users" : ""}
              </span>
              <div style={{ display: "flex", gap: 6 }}>
                <button
                  type="button"
                  className="lms-btn-secondary"
                  disabled={safePage <= 1}
                  onClick={() => setPage(Math.max(1, safePage - 1))}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={14} />{!compactPagination && " Prev"}
                </button>
                {compactPagination && <span className="lms-current-page" aria-label={`Page ${safePage} of ${totalPages}`} aria-current="page">{safePage}</span>}
                <button
                  type="button"
                  className="lms-btn-secondary"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage(Math.min(totalPages, safePage + 1))}
                  aria-label="Next page"
                >
                  {!compactPagination && "Next "}<ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <LmsEmptyState title={emptyTitle} detail={emptyDetail} />
      )}
    </div>
  );
}

export function LmsModal({ isOpen, title, subtitle, onClose, children, maxWidth = "640px" }) {
  if (!isOpen) return null;
  return (
    <div className="lms-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <section className="lms-modal-dialog" style={{ maxWidth }} role="dialog" aria-modal="true" aria-label={title}>
        <header className="lms-modal-header">
          <div>
            <h3>{title}</h3>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" className="lms-modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </header>
        <div className="lms-modal-body">{children}</div>
      </section>
    </div>
  );
}

export function LmsConfirmModal({ isOpen, title, message, confirmLabel = "Confirm", onConfirm, onCancel, busy = false }) {
  return (
    <LmsModal isOpen={isOpen} title={title} onClose={onCancel} maxWidth="420px">
      <p style={{ margin: "0 0 18px", fontSize: 14, color: "#4B5568" }}>{message}</p>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button type="button" className="lms-btn-secondary" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
        <button type="button" className="lms-btn-danger" onClick={onConfirm} disabled={busy}>
          {busy ? "Please wait..." : confirmLabel}
        </button>
      </div>
    </LmsModal>
  );
}
