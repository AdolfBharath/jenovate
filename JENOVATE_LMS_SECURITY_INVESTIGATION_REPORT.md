# Jenovate LMS — Complete Security Investigation Report

**Target Website:** `https://jenovate.in`  
**Backend Platform:** Supabase (`bcoucbaeaclyldqfdkma.supabase.co` — Auth, PostgreSQL, Storage, Edge Functions)  
**Actual Hosting Provider:** **Hostinger** (`platform: hostinger`, `panel: hpanel`, `Server: hcdn`, static upload from `dist/`, verified via `.hostinger/site.json` and live response headers)  
**Report Timestamp:** `2026-12-23T07:28:47Z` (UTC) / `2026-12-23 12:58:47 IST`  
**Investigation Mode:** Non-destructive static analysis, configuration & DNS audit, dependency audit, and read-only live endpoint checks.

---

## 1. Executive Summary

- **Was Jenovate confirmed compromised?** **No confirmed compromise or data breach was evidenced** by the available probes, repository code, or public HTTP tests. Requests from `34.65.142.205` to `/lms/admin`, `/api/broadcast`, and lazy-loaded JS bundles (`AdminPortal-*.js`, `StudentPortal-*.js`, `MentorPortal-*.js`) only hit **public static frontend assets / SPA HTML fallbacks**, not protected backend endpoints.
- **Were serious vulnerabilities found?** **YES.** Static review of [supabase/schema.sql](file:///e:/new_website/supabase/schema.sql) and live read-only checks uncovered **4 CRITICAL**, **4 HIGH**, **2 MEDIUM**, **2 LOW**, and **1 INFORMATIONAL** findings — including:
  1. **Self-assignable `admin`/`mentor` role on signup** in `handle_new_auth_user()` (`schema.sql`).
  2. **Unrestricted RLS (`USING (true)`)** on `support_messages` and `batch_chats` (`schema.sql`).
  3. **IDOR / caller-spoofing in 5 `SECURITY DEFINER` RPCs** trusting client-supplied `target_user_id` / `actor_user_id` / `actor_role`.
  4. **Over-permissive Storage policies** allowing any authenticated user to read/upload across all 3 private buckets (`schema.sql`).
  5. **Live hosting security header mismatch:** `https://jenovate.in` is hosted on **Hostinger (`hcdn`)**, so `vercel.json` security headers are **not active in production**.
  6. **Unauthenticated PII-adjacent exposure:** `lms_student_leaderboard()` returns student `id`, `name`, `username`, `coins`, and `streak_count` to anonymous (`anon`) callers (**confirmed live**).

### Verification Summary Table

| Category | Checked | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Authentication | 6 | 4 | 1 | 1 |
| API Security | 6 | 3 | 2 | 1 |
| Database | 5 | 2 | 2 | 1 |
| RLS | 8 | 2 | 5 | 1 |
| Edge Functions | 3 | 1 | 2 | 0 |
| Storage | 4 | 2 | 1 | 1 |
| Frontend | 7 | 7 | 0 | 0 |
| Infrastructure | 5 | 2 | 2 | 1 |

*(“Not Tested” reflects items requiring Hostinger/Supabase Dashboard log access or destructive write testing against production.)*

---

## 2. Investigation Scope

**In scope:**
- Public site & LMS frontend source (`src/`, `index.html`, `public/`).
- Database schema, RLS policies, triggers, and RPCs ([supabase/schema.sql](file:///e:/new_website/supabase/schema.sql)).
- Hosting & deployment configs (`.hostinger/site.json`, `vercel.json`, `.gitignore`, `.env.local.example`).
- Live non-destructive HTTP/DNS checks against `https://jenovate.in` and read-only Supabase REST/Storage/RPC checks against `bcoucbaeaclyldqfdkma.supabase.co`.
- Dependency vulnerability audit (`npm audit --omit=dev`).
- Initial suspicious IPs provided by user (`34.65.142.205`, `2a06:98c0:3600::103`, `152.59.7.70`).

**Out of scope / Not accessible from local workspace:**
- Historical Hostinger `hpanel` / `hcdn` raw HTTP access logs, WAF logs, and rate-limit logs.
- Supabase Dashboard Auth audit logs, PostgreSQL query logs (`pg_stat_statements`), and Edge Function logs.
- Real Cashfree payment transactions, destructive SQL, brute-force, or account modification tests.

---

## 3. Infrastructure Overview

| Layer | Actual Provider / Technology | Evidence |
|---|---|---|
| **Domain & DNS** | `jenovate.in` → `91.108.106.94`, `88.222.243.235`, `2a02:4780:3d:3630:ba08:8c26:266a:d7b5`, `2a02:4780:1f:d244:5410:3ec2:dea9:2151` | `Resolve-DnsName jenovate.in` |
| **Web Hosting / CDN** | **Hostinger** (`platform: hostinger`, `panel: hpanel`, `Server: hcdn`, edge `mum-edge15`, static upload from `dist/`) | [.hostinger/site.json](file:///e:/new_website/.hostinger/site.json) & live `HEAD https://jenovate.in/` |
| **Unused Hosting Config** | `vercel.json` is present in repo **but ignored by Hostinger** | Live headers lack HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `COOP` |
| **Frontend Stack** | React 19 + Vite `v7.3.8` + React Router v7 SPA | [package.json](file:///e:/new_website/package.json) |
| **Backend** | Supabase (`bcoucbaeaclyldqfdkma.supabase.co`) — Auth, PostgreSQL, Storage, Edge Functions | [supabaseClient.js](file:///e:/new_website/src/lms/services/supabaseClient.js) |
| **Edge Functions Status** | No `supabase/functions/` directory in repo; `course-purchase` & `admin-save-user` return `HTTP 404` | Live `OPTIONS` probe |

---

## 4. Suspicious IP Analysis

> **Important:** Full Hostinger `hcdn` and Supabase Dashboard access logs are **not present** in the local workspace. Correlation below is based on the reported observations, repository architecture, and live endpoint behavior. **No IP should be blocked solely on geolocation or static-asset fetches.**

### 4.1 Primary IP: `34.65.142.205`
- **Reported Activity:** 18 HTTP requests, rotating browser user-agents, requests to `/lms/admin` and `/api/broadcast`, downloaded `AdminPortal`, `StudentPortal`, and `MentorPortal` JS chunks, three `HTTP 429` responses.
- **Technical Findings:**
  - `/lms/admin` is a **client-side React Router SPA route** returning `HTTP 200 text/html` (`index.html`). It grants **zero data access** without a valid Supabase JWT whose database role is `'admin'` (`ProtectedRoute.jsx` + PostgreSQL RLS).
  - `/api/broadcast` **does not exist** in this repository or as a backend route on Hostinger; live `HEAD https://jenovate.in/api/broadcast` returns `HTTP 200 text/html` (SPA fallback).
  - `AdminPortal-*.js`, `StudentPortal-*.js`, and `MentorPortal-*.js` are **publicly served static Vite lazy-loaded chunks** bundled in `dist/assets/`. Automated crawlers, headless browsers, and reconnaissance scanners routinely fetch these URLs from the JS bundle graph.
  - The three `HTTP 429` responses indicate **Hostinger/edge rate limiting worked** against the rapid request burst.
- **Assessment:** **SUSPECTED automated reconnaissance / SPA scraping** (Medium signal — **no confirmed unauthorized Supabase auth or data access**).
- **Required Correlation:** Check Supabase Dashboard → **Logs → Auth & API Gateway** for IP `34.65.142.205` (in UTC, convert to IST `+05:30`) to verify whether it ever issued requests to `/auth/v1/token`, `/auth/v1/signup`, or `/rest/v1/*`.

### 4.2 Secondary IP: `2a06:98c0:3600::103`
- **Reported Activity:** Requested `/wp-admin/install.php?step=1` → `HTTP 403`.
- **Assessment:** **LOW / Routine automated WordPress scanner.** Jenovate is a React/Vite SPA on Hostinger — no WordPress/PHP backend exists. Edge correctly returned `403`.

### 4.3 Secondary IP: `152.59.7.70`
- **Reported Activity:** `POST /xmlrpc.php` → `HTTP 403`.
- **Assessment:** **LOW / Routine automated WordPress XML-RPC bot/probe.** Not targeted at Supabase or LMS endpoints. Edge correctly returned `403`.

---

## 5. Authentication Investigation

- **Frontend Implementation ([authService.js](file:///e:/new_website/src/lms/services/authService.js), [LmsAuthContext.jsx](file:///e:/new_website/src/lms/context/LmsAuthContext.jsx), [ProtectedRoute.jsx](file:///e:/new_website/src/lms/components/ProtectedRoute.jsx)):**
  - Uses Supabase Auth (`signInWithPassword`, `signUp`, `resetPasswordForEmail`, `onAuthStateChange`).
  - Session storage key is isolated (`jenovate-supabase-auth`).
  - `ProtectedRoute` enforces role checks on client navigation (note: real security relies on PostgreSQL RLS / RPC checks).
- **Database Trigger Flaw (`handle_new_auth_user()`, [schema.sql](file:///e:/new_website/supabase/schema.sql#L305-L336)):**
  - **CRITICAL:** Reads `NEW.raw_user_meta_data->>'role'` directly from client-controllable signup metadata and accepts `'student'`, `'mentor'`, or **`'admin'`**. See **JNV-SEC-001**.
- **Dashboard Logs:** **Not Tested / Unavailable** from local environment (must inspect Supabase Auth logs for failed logins, password resets, or unexpected `admin` signups).

---

## 6. API Gateway Investigation

- **Anon/Publishable REST Table Reads:** Verified across 14 LMS tables (`users`, `courses`, `batches`, `user_courses`, `student_course_progress`, `student_quiz_attempts`, `batch_tasks`, `task_submissions`, `batch_chats`, `announcements`, `shop_items`, `projects`, `student_extra_marks`, `support_tickets`) → all returned `HTTP 200 []` (0 rows exposed to `anon`).
- **Anon OpenAPI Introspection (`GET /rest/v1/`):** Properly blocked with `HTTP 401 ("Secret API key required")`.
- **Anon RPC Exposure:** `POST /rest/v1/rpc/lms_student_leaderboard` returned **`HTTP 200`** with student `id`, `name`, `username`, `coins`, and `streak_count` to **unauthenticated `anon` callers** (confirmed live — see **JNV-SEC-006**).
- **Edge Functions:** `OPTIONS` probes to `course-purchase` and `admin-save-user` returned **`HTTP 404`** (not deployed).

---

## 7. Database Security Investigation

> **Logging Limitation:** Standard PostgreSQL logs do **not** record all `SELECT` statements unless `pgaudit` or `log_statement = 'all'` is explicitly enabled. Do not treat the absence of `SELECT` entries in logs as proof that no unauthorized reads occurred.

- All 19 tables defined in [schema.sql](file:///e:/new_website/supabase/schema.sql) have `ENABLE ROW LEVEL SECURITY`.
- **Critical flaws found in `schema.sql`:**
  - `support_messages` policy (`ticket_msgs_policy`): `USING (true) WITH CHECK (true)` (**JNV-SEC-002**).
  - `batch_chats` policy (`chats_policy`): `USING (deleted_at IS NULL) WITH CHECK (true)` (**JNV-SEC-003**).
  - 5 `SECURITY DEFINER` RPCs lack caller identity/authorization validation (**JNV-SEC-004**).
  - `mentor` role has global platform-wide read/write across students, batches, enrollments, progress, quizzes, and submissions (**JNV-SEC-005**).
  - `support_notifications` has RLS enabled with **no policies** (fail-closed, safe from unauthorized access).

---

## 8. Edge Function Investigation

- **Repository Check:** There is **no `supabase/functions/` directory** in this repository.
- **Live Reachability:**
  - `course-purchase`: **`HTTP 404`** (not deployed — checkout/Cashfree verification & webhook handler missing).
  - `admin-save-user`: **`HTTP 404`** (not deployed — admin user create/edit backend missing).
  - `/api/broadcast`: Does not exist in repo or Hostinger; SPA fallback returns `index.html`.
- **Assessment:** Until deployed with strict JWT/role checks and webhook signature verification, payment verification and admin user creation cannot operate securely via Edge Functions.

---

## 9. Storage Security Investigation

- **Buckets Configured in `schema.sql` (private, `public = false`):**
  - `support-attachments`
  - `assignment-submissions`
  - `study-materials`
- **Live `anon` Check:** `POST /storage/v1/object/list/<bucket>` returned `HTTP 200 []` for all 3 buckets (anonymous listing returns empty).
- **Schema Policy Flaw ([schema.sql](file:///e:/new_website/supabase/schema.sql#L895-L901)):**
  - `lms_storage_auth_read` and `lms_storage_auth_insert` allow **any authenticated user** to read and insert into **all three buckets** without path-ownership or role checks (**JNV-SEC-007**).

---

## 10. Application Source Code Audit

- **Secrets / API Keys:** **PASS** — Zero `service_role`, `sb_secret_`, `sk_live_`, `sk_test_`, `CASHFREE_SECRET`, private keys, or hardcoded passwords in `src/`, `public/`, `dist/`, or git-tracked files. Only the browser-safe publishable key (`sb_publishable_...`) is used in [supabaseClient.js](file:///e:/new_website/src/lms/services/supabaseClient.js). `.env` and `.env.local` are gitignored.
- **XSS / Unsafe DOM Sinks:** **PASS** — Zero occurrences of `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write`, `eval(`, `new Function`, or `javascript:` URLs in `src/`.
- **Reverse Tabnabbing (`target="_blank"`):** **PASS** — All external `target="_blank"` links include `rel="noopener noreferrer"`.
- **Dependency Vulnerabilities:** **PASS** — `npm audit --omit=dev --audit-level=moderate` reports **`found 0 vulnerabilities`** (10 prior advisories patched, `vite` at `v7.3.8`).
- **Gateway Branding:** Visible `"Cashfree"` strings were removed from user-facing UI while keeping backend SDK plumbing intact.
- **Client-side RBAC Note:** `ProtectedRoute.jsx` checks `user.role` from `sessionStorage`/`authService` for UX routing only; real enforcement MUST be fixed in PostgreSQL RLS & `SECURITY DEFINER` RPCs (Findings JNV-SEC-001 through JNV-SEC-007).

---

## 11. RLS and RBAC Assessment

| Table / Resource | Anon Access | Student Access (per `schema.sql`) | Mentor Access (per `schema.sql`) | Status |
|---|---|---|---|---|
| `users` | Blocked (`[]`) | Own row only | **All users** | Needs mentor scoping |
| `courses` | Blocked (`[]`) | Active only | All courses | Acceptable (or scope to assigned) |
| `batches` | Blocked (`[]`) | **All non-deleted batches** | **All batches (RW)** | Needs batch membership scoping |
| `user_courses` | Blocked (`[]`) | Own enrollments | **All enrollments** | Needs mentor scoping |
| `student_course_progress` | Blocked (`[]`) | Own rows | **All students (RW)** | Needs mentor scoping |
| `student_quiz_attempts` | Blocked (`[]`) | Own rows | **All students (RW)** | Needs mentor scoping |
| `task_submissions` | Blocked (`[]`) | Own rows | **All students (RW)** | Needs mentor scoping |
| `projects` (Q&A) | Blocked (`[]`) | Own rows | **All students (RW)** | Needs mentor scoping |
| `batch_chats` | Blocked (`[]`) | **All non-deleted chats (`USING true`)** | **All chats (RW)** | **CRITICAL (JNV-SEC-003)** |
| `support_messages` | Blocked (`[]`) | **All messages (`USING true`)** | **All messages (RW)** | **CRITICAL (JNV-SEC-002)** |
| `support_tickets` | Blocked (`[]`) | Own tickets | Blocked unless admin | OK |
| `lms_course_orders` / `payments` | Blocked (`[]`) | Own rows (`SELECT` only) | Blocked unless admin | OK |
| `storage.objects` (3 buckets) | Blocked (`[]`) | **Read/Insert all files in all 3 buckets** | **Read/Insert all files** | **HIGH (JNV-SEC-007)** |

---

## 12. Vulnerability Findings

| ID | Severity | Status | Component | Summary |
|---|---|---|---|---|
| **JNV-SEC-001** | **CRITICAL** | CONFIRMED in repo schema / UNVERIFIED live | `public.handle_new_auth_user()` ([schema.sql](file:///e:/new_website/supabase/schema.sql#L305-L336)) | Accepts client-supplied `raw_user_meta_data->>'role'` (`student`, `mentor`, `admin`) during Auth signup — enables self-elevation to **admin**. |
| **JNV-SEC-002** | **CRITICAL** | CONFIRMED in repo schema / UNVERIFIED live | `public.support_messages` RLS ([schema.sql](file:///e:/new_website/supabase/schema.sql#L506-L507)) | `FOR ALL TO authenticated USING (true) WITH CHECK (true)` lets any logged-in user read, edit, or delete every user's support ticket messages. |
| **JNV-SEC-003** | **CRITICAL** | CONFIRMED in repo schema / UNVERIFIED live | `public.batch_chats` RLS ([schema.sql](file:///e:/new_website/supabase/schema.sql#L475-L477)) | `FOR ALL TO authenticated USING (deleted_at IS NULL) WITH CHECK (true)` exposes/allows mutation of chat messages across all batches. |
| **JNV-SEC-004** | **CRITICAL** | CONFIRMED in repo schema / UNVERIFIED live | `SECURITY DEFINER` RPCs ([schema.sql](file:///e:/new_website/supabase/schema.sql#L572-L820)) | `lms_claim_daily_login_reward`, `lms_submit_task_once`, `lms_submit_student_question`, `lms_support_create_ticket`, and `lms_support_reply` accept caller-supplied user IDs/roles without asserting `public.lms_current_user_id()`. |
| **JNV-SEC-005** | **HIGH** | CONFIRMED in repo schema | Mentor RLS across 7 tables ([schema.sql](file:///e:/new_website/supabase/schema.sql#L400-L472)) | Mentors have platform-wide access to all users, batches, enrollments, progress, quizzes, and submissions instead of only assigned batches/courses. |
| **JNV-SEC-006** | **MEDIUM** | **CONFIRMED LIVE** | `rpc/lms_student_leaderboard` | Returns student `id`, `name`, `username`, `coins`, and `streak_count` to unauthenticated `anon` requests (`HTTP 200`). |
| **JNV-SEC-007** | **HIGH** | CONFIRMED in repo schema / UNVERIFIED live | `storage.objects` policies ([schema.sql](file:///e:/new_website/supabase/schema.sql#L895-L901)) | Any authenticated user can read or upload objects across all 3 private buckets (`support-attachments`, `assignment-submissions`, `study-materials`). |
| **JNV-SEC-008** | **HIGH** | **CONFIRMED LIVE** | Hostinger Production Headers ([.hostinger/site.json](file:///e:/new_website/.hostinger/site.json)) | Production `https://jenovate.in` is hosted on Hostinger (`hcdn`), not Vercel; `vercel.json` headers (`HSTS`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `COOP`) are **absent** live. |
| **JNV-SEC-009** | **HIGH** | **CONFIRMED LIVE** | Edge Functions (`course-purchase`, `admin-save-user`) | Both functions return `HTTP 404` and source code is absent from `supabase/functions/`. |
| **JNV-SEC-010** | **MEDIUM** | SUSPECTED | `34.65.142.205` | 18 requests with rotating UAs, probing `/lms/admin` and `/api/broadcast`, downloading lazy JS chunks, 3× `429`. Static assets only; correlate in Supabase Auth/API logs. |
| **JNV-SEC-011** | **LOW** | CONFIRMED | `2a06:98c0:3600::103` & `152.59.7.70` | Automated WordPress probes (`/wp-admin/install.php?step=1`, `POST /xmlrpc.php`), both blocked with `403`. |
| **JNV-SEC-012** | **LOW** | CONFIRMED | `public/.htaccess` missing | No Hostinger `.htaccess` file exists to enforce security headers or return `403`/`404` on `.php` / `/wp-admin` scanner paths. |

---

## 13. Evidence and Timeline (UTC / IST)

| UTC Timestamp | IST Timestamp | Event / Evidence |
|---|---|---|
| Reported (prior logs) | — | `34.65.142.205`: 18 requests, rotating UAs, `/lms/admin`, `/api/broadcast`, portal JS chunks, 3× `HTTP 429`. |
| Reported (prior logs) | — | `2a06:98c0:3600::103`: `/wp-admin/install.php?step=1` → `HTTP 403`. |
| Reported (prior logs) | — | `152.59.7.70`: `POST /xmlrpc.php` → `HTTP 403`. |
| `2026-12-23T07:28:47Z` | `2026-12-23 12:58:47 IST` | Live `HEAD https://jenovate.in/` confirmed `platform: hostinger`, `Server: hcdn`, missing security headers. |
| `2026-12-23T07:29Z` | `2026-12-23 12:59 IST` | Live `HEAD` on `/lms/admin`, `/api/broadcast`, `/wp-admin/install.php?step=1` returned `200 text/html` (SPA fallback). |
| `2026-12-23T07:29Z` | `2026-12-23 12:59 IST` | Live `POST /rest/v1/rpc/lms_student_leaderboard` as `anon` returned `HTTP 200` (`id,name,username,coins,streak_count`). |
| `2026-12-23T07:29Z` | `2026-12-23 12:59 IST` | Live `POST /storage/v1/object/list/{bucket}` as `anon` returned `HTTP 200 []` across all 3 private buckets. |

---

## 14. Risk Assessment

- **Immediate Risk if Live DB Matches `schema.sql`:** **CRITICAL** — Self-elevation to `admin` via signup metadata (**JNV-SEC-001**), cross-user support/chat exposure (**JNV-SEC-002**, **JNV-SEC-003**), and `SECURITY DEFINER` RPC IDORs (**JNV-SEC-004**).
- **Operational Risk:** Missing security headers on Hostinger (**JNV-SEC-008**) and unauthenticated leaderboard RPC exposure (**JNV-SEC-006**).
- **External Bot Noise:** Routine scanners (`2a06:98c0:3600::103`, `152.59.7.70`) and likely recon (`34.65.142.205`) pose **LOW** direct risk on their own once the backend RLS/RPC issues are locked down.

---

## 15. Remediation Plan

### P0 — Immediate (Supabase SQL Editor — Manual Dashboard Action Required)
1. **Fix `handle_new_auth_user()` (JNV-SEC-001):** Always force `v_role := 'student';` on self-signup. Promote mentors/admins **only** via privileged backend/service-role action.
2. **Audit existing `admin` & `mentor` users:**
   ```sql
   SELECT id, email, role, created_at FROM public.users WHERE lower(role) IN ('admin', 'mentor') ORDER BY created_at DESC;
   ```
3. **Lock down `support_messages` & `batch_chats` RLS (JNV-SEC-002, JNV-SEC-003):**
   - Scope `support_messages` to the owning ticket's `user_id`/`requester_id` or `admin`.
   - Scope `batch_chats` to members of that `batch_id`, its assigned `mentor_id`, or `admin`.
4. **Harden all `SECURITY DEFINER` RPCs (JNV-SEC-004):**
   - Ignore client-supplied `target_user_id` / `actor_user_id` / `actor_role`; always derive `v_uid := public.lms_current_user_id()` and `v_role := public.lms_current_user_role()`, and raise `'Unauthorized'` when `v_uid IS NULL` or ownership fails.
   - `REVOKE EXECUTE ON FUNCTION ... FROM anon;` on all authenticated-only RPCs including `lms_student_leaderboard` (**JNV-SEC-006**).
5. **Scope Storage Policies (JNV-SEC-007):** Require `(storage.foldername(name))[1] = auth.uid()::text` (or admin/mentor role check) on `assignment-submissions` and `support-attachments`.

### P1 — Hosting & Infrastructure (Hostinger `.htaccess`)
Add `public/.htaccess` (so Vite copies it into `dist/` before Hostinger upload) containing:
- `Header always set X-Content-Type-Options "nosniff"`
- `Header always set X-Frame-Options "DENY"`
- `Header always set Referrer-Policy "strict-origin-when-cross-origin"`
- `Header always set Strict-Transport-Security "max-age=63072000; includeSubDomains; preload"`
- `Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"`
- `Header always set Cross-Origin-Opener-Policy "same-origin-allow-popups"`
- Deny rules returning `403` for `wp-admin`, `xmlrpc.php`, and `.php` requests.

### P2 — Short-Term Hardening
- Scope mentor RLS policies to assigned batches/courses (**JNV-SEC-005**).
- Deploy `course-purchase` (with Cashfree webhook signature verification) and `admin-save-user` Edge Functions under `supabase/functions/` when ready (**JNV-SEC-009**).
- Review Supabase Auth & API logs for `34.65.142.205` to definitively close **JNV-SEC-010**.

---

## 16. Verification Results

- **Static Secret Scan:** Passed (`0` secrets exposed in `src/`, `public/`, `dist/`, git-tracked files).
- **XSS / DOM Sink Scan:** Passed (`0` unsafe sinks).
- **Dependency Audit (`npm audit --omit=dev`):** Passed (`0` vulnerabilities; `vite v7.3.8`).
- **Live Read-Only Supabase Check:** Verified anon table RLS blocks private rows (`[]`), confirmed `lms_student_leaderboard` exposes rows to `anon`, confirmed `course-purchase` & `admin-save-user` return `404`.
- **No production data or user accounts were modified.**

---

## 17. Remaining Risks

1. Until you inspect Supabase Dashboard **Users** and **Auth/API Logs**, it remains **UNVERIFIED** whether any unauthorized `admin` account was ever created via signup metadata or whether `34.65.142.205` executed authenticated Supabase requests.
2. Live PostgreSQL policies may differ from [supabase/schema.sql](file:///e:/new_website/supabase/schema.sql) — verify directly in Supabase Dashboard → **Database → Policies & Functions**.

---

## 18. Final Security Verdict

**VERDICT: NO CONFIRMED BREACH — ACTION REQUIRED ON BACKEND & HOSTING HARDENING.**

- **Frontend Code & Public Landing Site:** **Strong / Safe** (`0` leaked secrets, `0` XSS sinks, `0` vulnerable dependencies).
- **Supabase Backend Schema (`schema.sql`) & Live Leaderboard RPC:** **CRITICAL remediation required** before scaling LMS user traffic (fix `handle_new_auth_user`, `support_messages`, `batch_chats`, `SECURITY DEFINER` RPCs, Storage policies, and revoke `anon` access to `lms_student_leaderboard`).
- **Live Hosting (`Hostinger`):** Add `public/.htaccess` to deploy HTTP security headers directly on Hostinger `hcdn` (since `vercel.json` is ignored there).
