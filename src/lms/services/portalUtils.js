export function cleanText(value) {
  return String(value ?? "")
    .replace(/\u00c2[\u00a0-\u00bf]?/g, "")
    .replace(/\u00e2[\u0080-\u00bf]{1,2}/g, " ")
    .replace(/\u00ef\u00bf\u00bd/g, "")
    .replace(/\uFFFD/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function sameId(a, b, { strictPresent = false } = {}) {
  if (strictPresent && (a === undefined || a === null || b === undefined || b === null)) return false;
  return String(a || "") === String(b || "");
}

export function parseJson(value, fallback = null) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function parseJsonDeep(value, depth = 2) {
  let parsed = value;
  for (let index = 0; index < depth && typeof parsed === "string"; index += 1) {
    const next = parseJson(parsed, null);
    if (next === null) break;
    parsed = next;
  }
  return parsed;
}

export function parseIdList(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  const parsed = typeof value === "string" ? parseJson(value, null) : value;
  if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function isSchemaShapeError(error) {
  return /column|schema|does not exist|could not find|relation/i.test(error?.message || "");
}

export function isMissingRpcError(error) {
  return /could not find the function|does not exist|42883|PGRST202/i.test(
    `${error?.code || ""} ${error?.message || ""}`
  );
}

export function userFriendlyError(error, fallback = "Something went wrong.") {
  const message = error?.message || String(error || "");
  if (/failed to fetch|networkerror|load failed/i.test(message)) {
    return "Could not reach the learning server. Check your internet connection and try again.";
  }
  if (/permission denied|row-level security|rls/i.test(message)) {
    return "This action is blocked by current permissions. Please contact support.";
  }
  if (/schema cache|could not find|column/i.test(message)) {
    return "The learning server schema is updating. Refresh the page and try again.";
  }
  return message || fallback;
}

export function formatNumber(value) {
  return new Intl.NumberFormat("en-IN").format(Number(value || 0));
}

export function formatMoney(amount, currency = "INR") {
  return `${currency || "INR"} ${Number(amount || 0).toLocaleString("en-IN")}`;
}

export function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return String(value);
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return String(value);
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function relativeActivityTime(value) {
  if (!value) return "recently";
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return "recently";
  const elapsed = Math.max(0, Date.now() - date.getTime());
  const minutes = Math.floor(elapsed / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  return formatDate(value);
}

export function initialsFor(value, fallback = "J") {
  return (
    String(value || fallback)
      .split(/[\s@._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((item) => item[0]?.toUpperCase())
      .join("") || fallback
  );
}

export function formatFileSize(bytes) {
  const value = Number(bytes || 0);
  if (value >= 1024 * 1024) return `${(value / 1024 / 1024).toFixed(1)} MB`;
  if (value >= 1024) return `${Math.round(value / 1024)} KB`;
  return `${value} B`;
}

export function matchesText(query, ...values) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return true;
  return values.some((value) => String(value ?? "").toLowerCase().includes(q));
}

export async function safeSelect(client, table, select = "*", options = {}) {
  const {
    fallbackSelect = null,
    order = null,
    ascending = false,
    limit = 500,
    filter = null,
  } = options;

  async function run(columns) {
    let query = client.from(table).select(columns);
    if (filter) query = filter(query);
    if (order) query = query.order(order, { ascending });
    if (limit) query = query.limit(limit);
    return query;
  }

  let { data, error } = await run(select);
  if (error && fallbackSelect && isSchemaShapeError(error)) {
    ({ data, error } = await run(fallbackSelect));
  }
  if (error) {
    if (/does not exist|schema cache|404/i.test(error.message || "")) return [];
    throw error;
  }
  return data || [];
}
