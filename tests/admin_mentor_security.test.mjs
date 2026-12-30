import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("Phase 1 migration hardens signup role, mentor RLS scoping, chats, support messages, and storage", () => {
  const sql = fs.readFileSync("supabase/migrations/20261226_security_rls_and_modules.sql", "utf8");

  // Self-signup must NEVER accept role from raw_user_meta_data (ignoring SQL comments)
  const sqlNoComments = sql.replace(/--.*$/gm, "");
  assert.doesNotMatch(sqlNoComments, /raw_user_meta_data->>'role'/);
  assert.match(sql, /'student',\s*\n\s*v_ref,/);

  // Mentor non-recursive scoping helpers
  assert.match(sql, /FUNCTION public\.lms_mentor_batch_ids\(\)/);
  assert.match(sql, /FUNCTION public\.lms_mentor_course_ids\(\)/);
  assert.match(sql, /FUNCTION public\.lms_mentor_student_ids\(\)/);

  // Revoke anon leaderboard exposure
  assert.match(sql, /REVOKE EXECUTE ON FUNCTION public\.lms_student_leaderboard\(\) FROM anon;/);

  // New module tables + RLS enabled
  for (const tbl of ["lms_admin_audit_logs", "lms_refunds", "program_applications", "live_sessions", "session_attendance", "student_mentor_notes"]) {
    assert.match(sql, new RegExp(`CREATE TABLE IF NOT EXISTS public\\.${tbl}`));
    assert.match(sql, new RegExp(`ALTER TABLE public\\.${tbl} ENABLE ROW LEVEL SECURITY`));
  }

  // Transactional admin RPCs
  assert.match(sql, /FUNCTION public\.lms_admin_update_shop_purchase/);
  assert.match(sql, /FUNCTION public\.lms_admin_bulk_assign_batch/);
});

test("admin-save-user and admin-refund-order Edge Functions enforce admin RBAC and audit without secrets", () => {
  const saveUser = fs.readFileSync("supabase/functions/admin-save-user/index.ts", "utf8");
  assert.match(saveUser, /requireAdmin\(req\)/);
  assert.match(saveUser, /auth\.admin\.createUser/);
  assert.match(saveUser, /password_changed: Boolean\(password\)/);
  assert.match(saveUser, /lms_admin_audit_logs/);

  const refundFn = fs.readFileSync("supabase/functions/admin-refund-order/index.ts", "utf8");
  assert.match(refundFn, /requireAdmin\(req\)/);
  assert.match(refundFn, /lms_refunds/);
  assert.match(refundFn, /coupon_reverse_redemption/);
  assert.match(refundFn, /already pending for this order/);
});

test("remediation regressions: BLK-1..4, partial refunds, 5 RPC IDORs, webhook replay, CORS, and UI wiring", () => {
  const couponMig = fs.readFileSync("supabase/migrations/20261226_coupon_management.sql", "utf8");
  assert.match(couponMig, /ALTER COLUMN course_id DROP NOT NULL/);
  assert.match(couponMig, /lms_course_orders_product_ref_check/);

  const secMig = fs.readFileSync("supabase/migrations/20261226_security_rls_and_modules.sql", "utf8");
  assert.match(secMig, /FUNCTION public\.lms_safe_enroll_student/);
  assert.match(secMig, /pg_advisory_xact_lock/);
  assert.match(secMig, /idx_lms_refunds_one_pending_per_order/);
  assert.match(secMig, /REVOKE EXECUTE ON FUNCTION public\.lms_admin_update_shop_purchase/);
  assert.match(secMig, /REVOKE EXECUTE ON FUNCTION public\.lms_admin_bulk_assign_batch/);
  assert.match(secMig, /cannot claim reward for another user/);
  assert.match(secMig, /cannot submit task for another student/);
  assert.match(secMig, /cannot submit question for another user/);
  assert.match(secMig, /cannot reply to another user ticket/);

  const utils = fs.readFileSync("supabase/functions/_shared/couponUtils.ts", "utf8");
  assert.doesNotMatch(utils, /\.or\(`id\.eq\.\$\{productId\}/);
  assert.match(utils, /ALLOWED_ORIGINS/);
  assert.match(utils, /maxSkewSeconds/);

  const webhook = fs.readFileSync("supabase/functions/cashfree-webhook/index.ts", "utf8");
  assert.match(webhook, /lms_safe_enroll_student/);
  assert.doesNotMatch(webhook, /onConflict: "user_id,course_id"/);

  const saveUser = fs.readFileSync("supabase/functions/admin-save-user/index.ts", "utf8");
  assert.match(saveUser, /lms_safe_enroll_student/);
  assert.match(saveUser, /authPatch\.email = email/);

  const refund = fs.readFileSync("supabase/functions/admin-refund-order/index.ts", "utf8");
  assert.match(refund, /partially_refunded/);
  assert.match(refund, /remainingRefundable/);

  const updateCoupon = fs.readFileSync("supabase/functions/admin-update-coupon/index.ts", "utf8");
  assert.match(updateCoupon, /\^\[A-Z0-9_-\]\{3,32\}\$/);

  const adminPortal = fs.readFileSync("src/lms/pages/admin/AdminPortal.jsx", "utf8");
  assert.match(adminPortal, /<AdminCourseContentModal/);
  assert.match(adminPortal, /setContentCourse\(c\)/);

  const mentorPortal = fs.readFileSync("src/lms/pages/mentor/MentorPortal.jsx", "utf8");
  assert.match(mentorPortal, /<MentorStudentDrawer/);
  assert.match(mentorPortal, /setSelectedStudent\(stu\)/);
});

test("phase 8 remediation: Launchpad payments, webhook retries, modal rendering, quiz keys, storage RLS, CORS, and legacy RPCs", () => {
  // C-2: lms_course_payments.course_id nullable + schema product ref constraint
  const couponMig = fs.readFileSync("supabase/migrations/20261226_coupon_management.sql", "utf8");
  assert.match(couponMig, /ALTER TABLE public\.lms_course_payments\s+ALTER COLUMN course_id DROP NOT NULL/);
  assert.match(couponMig, /usage_limit_exceeded_after_expiry/);

  const schemaSql = fs.readFileSync("supabase/schema.sql", "utf8");
  assert.match(schemaSql, /lms_course_orders_product_ref_check/);
  assert.match(schemaSql, /CREATE TABLE IF NOT EXISTS public\.lms_course_payments[\s\S]*course_id uuid REFERENCES public\.courses\(id\)/);

  // H-5, H-6, H-7, M-7, M-8 in security migration
  const secMig = fs.readFileSync("supabase/migrations/20261226_security_rls_and_modules.sql", "utf8");
  assert.match(secMig, /hashtextextended/);
  assert.match(secMig, /course-\|\| uc\.course_id::text|course-' \|\| uc\.course_id::text/);
  assert.match(secMig, /DROP POLICY IF EXISTS lms_storage_auth_insert ON storage\.objects;/);
  assert.match(secMig, /REVOKE EXECUTE ON FUNCTION public\.lms_mentor_reply_student_question/);
  assert.match(secMig, /REVOKE EXECUTE ON FUNCTION public\.lms_mentor_delete_batch_chat/);
  assert.match(secMig, /REVOKE EXECUTE ON FUNCTION public\.lms_purchase_shop_item/);
  assert.match(secMig, /CREATE TABLE IF NOT EXISTS public\.course_quiz_answer_keys/);
  assert.match(secMig, /FUNCTION public\.lms_grade_module_quiz/);
  assert.match(secMig, /AND \(b\.course_id IS NULL OR uc\.course_id = b\.course_id\)/);

  // M-2 & M-3 in couponUtils.ts
  const utils = fs.readFileSync("supabase/functions/_shared/couponUtils.ts", "utf8");
  assert.match(utils, /Account is inactive or archived/);
  assert.match(utils, /if \(!Number\.isFinite\(tsNum\) \|\| tsNum <= 0\) \{\s*return false;/);

  // H-2 & M-1 in cashfree-webhook
  const webhook = fs.readFileSync("supabase/functions/cashfree-webhook/index.ts", "utf8");
  assert.match(webhook, /getCorsHeaders\(req\)/);
  assert.match(webhook, /if \(payErr\) throw payErr;/);
  assert.match(webhook, /if \(enrollErr\) throw enrollErr;/);
  assert.match(webhook, /\.from\("webhook_events"\)\s*\.delete\(\)/);

  // H-1 & M-1 in admin-save-user
  const saveUser = fs.readFileSync("supabase/functions/admin-save-user/index.ts", "utf8");
  assert.match(saveUser, /auth\.admin\.deleteUser\(authCreated\.user\.id\)/);
  assert.match(saveUser, /Another account already uses this email address/);
  assert.match(saveUser, /if \(enrollErr\)/);

  // M-4 & M-1 in validate-coupon
  const validateCoupon = fs.readFileSync("supabase/functions/validate-coupon/index.ts", "utf8");
  assert.match(validateCoupon, /\.eq\("code", code\)/);
  assert.doesNotMatch(validateCoupon, /\.ilike\("code", code\)/);
  assert.match(validateCoupon, /coupon_reservations/);

  // C-3 & H-7 in frontend modals
  const contentModal = fs.readFileSync("src/lms/pages/admin/AdminCourseContentModal.jsx", "utf8");
  assert.match(contentModal, /<LmsModal isOpen=\{Boolean\(course\)\}/);
  assert.match(contentModal, /type="radio"/);
  assert.match(contentModal, /Delete question/);

  const studentDrawer = fs.readFileSync("src/lms/pages/mentor/MentorStudentDrawer.jsx", "utf8");
  assert.match(studentDrawer, /<LmsModal isOpen=\{Boolean\(student\)\}/);

  const adminPortal = fs.readFileSync("src/lms/pages/admin/AdminPortal.jsx", "utf8");
  assert.match(adminPortal, /course_quiz_answer_keys/);
  assert.match(adminPortal, /correctIndex: _stripped/);

  // M-6 in MentorPortal
  const mentorPortal = fs.readFileSync("src/lms/pages/mentor/MentorPortal.jsx", "utf8");
  assert.doesNotMatch(mentorPortal, /return filtered\.length \? filtered : courses\.filter/);
  assert.doesNotMatch(mentorPortal, /return filtered\.length \? filtered : batches;/);
});

test("phase 9 integration: server-side quiz grading, answer key migration, safe admin enroll, bulk batch UI, task edit/delete", () => {
  const phase9Sql = fs.readFileSync("supabase/migrations/20261226_phase9_quiz_migration_and_rpc.sql", "utf8");
  assert.match(phase9Sql, /INSERT INTO public\.course_quiz_answer_keys/);
  assert.match(phase9Sql, /'correctIndex' - 'correct_index' - 'correctOption' - 'answer'/);
  assert.match(phase9Sql, /INSERT INTO public\.student_course_progress/);
  assert.match(phase9Sql, /FUNCTION public\.lms_admin_enroll_student/);
  assert.match(phase9Sql, /REVOKE EXECUTE ON FUNCTION public\.lms_admin_enroll_student/);
  assert.match(phase9Sql, /RETURN public\.lms_safe_enroll_student/);

  const studentPortal = fs.readFileSync("src/lms/pages/student/StudentPortal.jsx", "utf8");
  assert.match(studentPortal, /rpc\("lms_grade_module_quiz"/);
  assert.doesNotMatch(studentPortal, /function isCorrectChoice/);
  assert.doesNotMatch(studentPortal, /q\.correct_index/);
  assert.doesNotMatch(studentPortal, /q\.correctOption/);

  const adminPortal = fs.readFileSync("src/lms/pages/admin/AdminPortal.jsx", "utf8");
  assert.match(adminPortal, /rpc\("lms_admin_enroll_student"/);
  assert.doesNotMatch(adminPortal, /rpc\("lms_enroll_student"/);
  assert.match(adminPortal, /rpc\("lms_admin_bulk_assign_batch"/);
  assert.match(adminPortal, /Bulk Assign \/ Remove Students/);
  assert.match(adminPortal, /correct_index: _strippedSnake/);
  assert.match(adminPortal, /answer: _strippedAns/);

  const mentorPortal = fs.readFileSync("src/lms/pages/mentor/MentorPortal.jsx", "utf8");
  assert.match(mentorPortal, /Manage Assigned Tasks/);
  assert.match(mentorPortal, /handleUpdateTask/);
  assert.match(mentorPortal, /handleDeleteTask/);
  assert.match(mentorPortal, /title="Edit Assignment"/);
});
