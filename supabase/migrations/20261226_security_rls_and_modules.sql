-- ============================================================================
-- Jenovate LMS: Security Stabilization, Mentor RLS Scoping & New LMS Modules
-- Date: 2026-12-26
-- IMPORTANT: DO NOT RUN AUTOMATICALLY. Review and apply in Supabase SQL Editor.
-- ============================================================================

-- --------------------------------------------------------------------------
-- 1. FIX PRIVILEGE ESCALATION ON SELF-SIGNUP
-- --------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ref text;
BEGIN
  -- Always assign 'student' on public self-signup. Never trust raw_user_meta_data->>'role'.
  v_ref := 'JNV-' || upper(substr(md5(NEW.id::text), 1, 7));

  INSERT INTO public.users (id, auth_user_id, email, name, phone, role, referral_key, status)
  VALUES (
    NEW.id,
    NEW.id,
    lower(NEW.email),
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'name', ''), split_part(NEW.email, '@', 1)),
    NULLIF(NEW.raw_user_meta_data->>'phone', ''),
    'student',
    v_ref,
    'active'
  )
  ON CONFLICT (email) DO UPDATE
    SET auth_user_id = EXCLUDED.auth_user_id,
        updated_at = now();

  RETURN NEW;
END;
$$;

-- --------------------------------------------------------------------------
-- 2. NON-RECURSIVE MENTOR SCOPING HELPERS (SECURITY DEFINER + fixed search_path)
-- --------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.lms_mentor_batch_ids()
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT b.id
  FROM public.batches b
  WHERE b.deleted_at IS NULL
    AND (
      b.mentor_id = public.lms_current_user_id()
      OR COALESCE(b.mentor_ids, '[]'::jsonb) ? public.lms_current_user_id()::text
    );
$$;

CREATE OR REPLACE FUNCTION public.lms_mentor_course_ids()
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT DISTINCT cid
  FROM (
    SELECT c.id AS cid
    FROM public.courses c
    WHERE c.deleted_at IS NULL
      AND (
        c.mentor_id = public.lms_current_user_id()
        OR COALESCE(c.mentor_ids, '[]'::jsonb) ? public.lms_current_user_id()::text
      )
    UNION
    SELECT b.course_id AS cid
    FROM public.batches b
    WHERE b.id IN (SELECT public.lms_mentor_batch_ids())
      AND b.course_id IS NOT NULL
  ) scoped
  WHERE cid IS NOT NULL;
$$;

CREATE OR REPLACE FUNCTION public.lms_mentor_student_ids()
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT DISTINCT sid
  FROM (
    SELECT u.id AS sid
    FROM public.users u
    WHERE u.deleted_at IS NULL
      AND lower(u.role) = 'student'
      AND u.batch_id IN (SELECT public.lms_mentor_batch_ids())
    UNION
    SELECT uc.user_id AS sid
    FROM public.user_courses uc
    WHERE uc.status <> 'removed'
      AND (
        uc.batch_id IN (SELECT public.lms_mentor_batch_ids())
        OR uc.course_id IN (SELECT public.lms_mentor_course_ids())
      )
  ) scoped
  WHERE sid IS NOT NULL;
$$;

-- --------------------------------------------------------------------------
-- 3. TIGHTEN RLS POLICIES (Admin full, Mentor scoped, Student own only)
-- --------------------------------------------------------------------------
DROP POLICY IF EXISTS users_select_policy ON public.users;
CREATE POLICY users_select_policy ON public.users FOR SELECT TO authenticated
  USING (
    auth_user_id = auth.uid()
    OR id = auth.uid()
    OR public.lms_current_user_role() = 'admin'
    OR (
      public.lms_current_user_role() = 'mentor'
      AND id IN (SELECT public.lms_mentor_student_ids())
    )
  );

DROP POLICY IF EXISTS batches_read ON public.batches;
CREATE POLICY batches_read ON public.batches FOR SELECT TO authenticated
  USING (
    deleted_at IS NULL AND (
      public.lms_current_user_role() = 'admin'
      OR (public.lms_current_user_role() = 'mentor' AND id IN (SELECT public.lms_mentor_batch_ids()))
      OR id = (SELECT u.batch_id FROM public.users u WHERE u.id = public.lms_current_user_id())
      OR id IN (SELECT uc.batch_id FROM public.user_courses uc WHERE uc.user_id = public.lms_current_user_id() AND uc.batch_id IS NOT NULL)
    )
  );

DROP POLICY IF EXISTS batches_admin_write ON public.batches;
CREATE POLICY batches_admin_write ON public.batches FOR ALL TO authenticated
  USING (public.lms_current_user_role() = 'admin')
  WITH CHECK (public.lms_current_user_role() = 'admin');

DROP POLICY IF EXISTS user_courses_read ON public.user_courses;
CREATE POLICY user_courses_read ON public.user_courses FOR SELECT TO authenticated
  USING (
    user_id = public.lms_current_user_id()
    OR student_id = public.lms_current_user_id()
    OR public.lms_current_user_role() = 'admin'
    OR (
      public.lms_current_user_role() = 'mentor'
      AND (course_id IN (SELECT public.lms_mentor_course_ids()) OR batch_id IN (SELECT public.lms_mentor_batch_ids()))
    )
  );

DROP POLICY IF EXISTS progress_own_or_staff ON public.student_course_progress;
CREATE POLICY progress_own_or_staff ON public.student_course_progress FOR ALL TO authenticated
  USING (
    student_id = public.lms_current_user_id()
    OR public.lms_current_user_role() = 'admin'
    OR (public.lms_current_user_role() = 'mentor' AND student_id IN (SELECT public.lms_mentor_student_ids()))
  )
  WITH CHECK (
    student_id = public.lms_current_user_id()
    OR public.lms_current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS quiz_own_or_staff ON public.student_quiz_attempts;
CREATE POLICY quiz_own_or_staff ON public.student_quiz_attempts FOR ALL TO authenticated
  USING (
    student_id = public.lms_current_user_id()
    OR public.lms_current_user_role() = 'admin'
    OR (public.lms_current_user_role() = 'mentor' AND student_id IN (SELECT public.lms_mentor_student_ids()))
  )
  WITH CHECK (
    student_id = public.lms_current_user_id()
    OR public.lms_current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS batch_tasks_read ON public.batch_tasks;
CREATE POLICY batch_tasks_read ON public.batch_tasks FOR SELECT TO authenticated
  USING (
    deleted_at IS NULL AND (
      public.lms_current_user_role() = 'admin'
      OR (public.lms_current_user_role() = 'mentor' AND batch_id IN (SELECT public.lms_mentor_batch_ids()))
      OR batch_id = (SELECT u.batch_id FROM public.users u WHERE u.id = public.lms_current_user_id())
      OR batch_id IN (SELECT uc.batch_id FROM public.user_courses uc WHERE uc.user_id = public.lms_current_user_id() AND uc.batch_id IS NOT NULL)
    )
  );

DROP POLICY IF EXISTS batch_tasks_staff_write ON public.batch_tasks;
CREATE POLICY batch_tasks_staff_write ON public.batch_tasks FOR ALL TO authenticated
  USING (
    public.lms_current_user_role() = 'admin'
    OR (public.lms_current_user_role() = 'mentor' AND batch_id IN (SELECT public.lms_mentor_batch_ids()))
  )
  WITH CHECK (
    public.lms_current_user_role() = 'admin'
    OR (public.lms_current_user_role() = 'mentor' AND batch_id IN (SELECT public.lms_mentor_batch_ids()))
  );

DROP POLICY IF EXISTS task_sub_policy ON public.task_submissions;
CREATE POLICY task_sub_policy ON public.task_submissions FOR ALL TO authenticated
  USING (
    student_id = public.lms_current_user_id()
    OR public.lms_current_user_role() = 'admin'
    OR (public.lms_current_user_role() = 'mentor' AND student_id IN (SELECT public.lms_mentor_student_ids()))
  )
  WITH CHECK (
    student_id = public.lms_current_user_id()
    OR public.lms_current_user_role() = 'admin'
    OR (public.lms_current_user_role() = 'mentor' AND student_id IN (SELECT public.lms_mentor_student_ids()))
  );

DROP POLICY IF EXISTS chats_policy ON public.batch_chats;
CREATE POLICY chats_policy ON public.batch_chats FOR ALL TO authenticated
  USING (
    deleted_at IS NULL AND (
      public.lms_current_user_role() = 'admin'
      OR (public.lms_current_user_role() = 'mentor' AND batch_id IN (SELECT public.lms_mentor_batch_ids()))
      OR batch_id = (SELECT u.batch_id FROM public.users u WHERE u.id = public.lms_current_user_id())
      OR batch_id IN (SELECT uc.batch_id FROM public.user_courses uc WHERE uc.user_id = public.lms_current_user_id() AND uc.batch_id IS NOT NULL)
    )
  )
  WITH CHECK (
    sender_id = public.lms_current_user_id()
    AND (
      public.lms_current_user_role() = 'admin'
      OR (public.lms_current_user_role() = 'mentor' AND batch_id IN (SELECT public.lms_mentor_batch_ids()))
      OR batch_id = (SELECT u.batch_id FROM public.users u WHERE u.id = public.lms_current_user_id())
      OR batch_id IN (SELECT uc.batch_id FROM public.user_courses uc WHERE uc.user_id = public.lms_current_user_id() AND uc.batch_id IS NOT NULL)
    )
  );

DROP POLICY IF EXISTS ticket_msgs_policy ON public.support_messages;
CREATE POLICY ticket_msgs_policy ON public.support_messages FOR ALL TO authenticated
  USING (
    public.lms_current_user_role() = 'admin'
    OR EXISTS (
      SELECT 1 FROM public.support_tickets t
      WHERE t.id = support_messages.ticket_id
        AND (t.user_id = public.lms_current_user_id() OR t.requester_id = public.lms_current_user_id())
    )
  )
  WITH CHECK (
    sender_id = public.lms_current_user_id()
    AND (
      public.lms_current_user_role() = 'admin'
      OR EXISTS (
        SELECT 1 FROM public.support_tickets t
        WHERE t.id = support_messages.ticket_id
          AND (t.user_id = public.lms_current_user_id() OR t.requester_id = public.lms_current_user_id())
      )
    )
  );

-- Storage policies are consolidated in Section 8 below (single authoritative definition).

-- Revoke anon access on student leaderboard RPC
REVOKE EXECUTE ON FUNCTION public.lms_student_leaderboard() FROM anon;

-- --------------------------------------------------------------------------
-- 4. NEW ADDITIVE TABLES FOR ADMIN & MENTOR MODULES
-- --------------------------------------------------------------------------

-- Admin audit log (never stores passwords or tokens)
CREATE TABLE IF NOT EXISTS public.lms_admin_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  action text NOT NULL,
  target_table text,
  target_id text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.lms_admin_audit_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS admin_audit_read ON public.lms_admin_audit_logs;
CREATE POLICY admin_audit_read ON public.lms_admin_audit_logs FOR SELECT TO authenticated
  USING (public.lms_current_user_role() = 'admin');

-- Immutable refund audit trail
CREATE TABLE IF NOT EXISTS public.lms_refunds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.lms_course_orders(id) ON DELETE RESTRICT,
  payment_id uuid REFERENCES public.lms_course_payments(id) ON DELETE SET NULL,
  provider_refund_id text UNIQUE,
  amount numeric(10, 2) NOT NULL CHECK (amount > 0),
  currency text NOT NULL DEFAULT 'INR',
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'failed')),
  provider_response jsonb,
  requested_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.lms_refunds ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS refunds_admin_only ON public.lms_refunds;
CREATE POLICY refunds_admin_only ON public.lms_refunds FOR ALL TO authenticated
  USING (public.lms_current_user_role() = 'admin')
  WITH CHECK (public.lms_current_user_role() = 'admin');

-- Shop order fulfillment columns (additive on existing shop_purchases)
ALTER TABLE public.shop_purchases
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'processing' CHECK (status IN ('processing', 'fulfilled', 'cancelled')),
  ADD COLUMN IF NOT EXISTS fulfilled_at timestamptz,
  ADD COLUMN IF NOT EXISTS admin_notes text,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

-- Leads / Program Applications
CREATE TABLE IF NOT EXISTS public.program_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id text NOT NULL,
  program_title text NOT NULL,
  plan_name text,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  college text,
  goal text,
  source text NOT NULL DEFAULT 'website',
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'interested', 'follow_up', 'converted', 'rejected')),
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.program_applications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS program_apps_public_insert ON public.program_applications;
CREATE POLICY program_apps_public_insert ON public.program_applications FOR INSERT TO anon, authenticated
  WITH CHECK (true);
DROP POLICY IF EXISTS program_apps_admin_all ON public.program_applications;
CREATE POLICY program_apps_admin_all ON public.program_applications FOR ALL TO authenticated
  USING (public.lms_current_user_role() = 'admin')
  WITH CHECK (public.lms_current_user_role() = 'admin');

-- Live Sessions & Attendance
CREATE TABLE IF NOT EXISTS public.live_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  course_id uuid REFERENCES public.courses(id) ON DELETE SET NULL,
  batch_id uuid REFERENCES public.batches(id) ON DELETE CASCADE,
  mentor_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  meeting_url text NOT NULL,
  scheduled_at timestamptz NOT NULL,
  duration_minutes integer NOT NULL DEFAULT 60 CHECK (duration_minutes > 0),
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'live', 'completed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.live_sessions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS live_sessions_read ON public.live_sessions;
CREATE POLICY live_sessions_read ON public.live_sessions FOR SELECT TO authenticated
  USING (
    public.lms_current_user_role() = 'admin'
    OR mentor_id = public.lms_current_user_id()
    OR batch_id IN (SELECT public.lms_mentor_batch_ids())
    OR batch_id = (SELECT u.batch_id FROM public.users u WHERE u.id = public.lms_current_user_id())
    OR batch_id IN (SELECT uc.batch_id FROM public.user_courses uc WHERE uc.user_id = public.lms_current_user_id() AND uc.batch_id IS NOT NULL)
  );
DROP POLICY IF EXISTS live_sessions_write ON public.live_sessions;
CREATE POLICY live_sessions_write ON public.live_sessions FOR ALL TO authenticated
  USING (
    public.lms_current_user_role() = 'admin'
    OR (public.lms_current_user_role() = 'mentor' AND batch_id IN (SELECT public.lms_mentor_batch_ids()))
  )
  WITH CHECK (
    public.lms_current_user_role() = 'admin'
    OR (public.lms_current_user_role() = 'mentor' AND batch_id IN (SELECT public.lms_mentor_batch_ids()))
  );

CREATE TABLE IF NOT EXISTS public.session_attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.live_sessions(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status text NOT NULL CHECK (status IN ('present', 'absent', 'late')),
  marked_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  marked_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (session_id, student_id)
);
ALTER TABLE public.session_attendance ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS session_attendance_read ON public.session_attendance;
CREATE POLICY session_attendance_read ON public.session_attendance FOR SELECT TO authenticated
  USING (
    student_id = public.lms_current_user_id()
    OR public.lms_current_user_role() = 'admin'
    OR (public.lms_current_user_role() = 'mentor' AND student_id IN (SELECT public.lms_mentor_student_ids()))
  );
DROP POLICY IF EXISTS session_attendance_write ON public.session_attendance;
CREATE POLICY session_attendance_write ON public.session_attendance FOR ALL TO authenticated
  USING (
    public.lms_current_user_role() = 'admin'
    OR (public.lms_current_user_role() = 'mentor' AND student_id IN (SELECT public.lms_mentor_student_ids()))
  )
  WITH CHECK (
    public.lms_current_user_role() = 'admin'
    OR (public.lms_current_user_role() = 'mentor' AND student_id IN (SELECT public.lms_mentor_student_ids()))
  );

-- Private mentor notes (strictly hidden from students!)
CREATE TABLE IF NOT EXISTS public.student_mentor_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  mentor_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  note text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.student_mentor_notes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS mentor_notes_staff_only ON public.student_mentor_notes;
CREATE POLICY mentor_notes_staff_only ON public.student_mentor_notes FOR ALL TO authenticated
  USING (
    public.lms_current_user_role() = 'admin'
    OR (public.lms_current_user_role() = 'mentor' AND student_id IN (SELECT public.lms_mentor_student_ids()))
  )
  WITH CHECK (
    public.lms_current_user_role() = 'admin'
    OR (public.lms_current_user_role() = 'mentor' AND student_id IN (SELECT public.lms_mentor_student_ids()))
  );

-- --------------------------------------------------------------------------
-- 5. TRANSACTIONAL ADMIN RPCs (SHOP FULFILLMENT & BULK BATCH ASSIGNMENT)
-- --------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.lms_admin_update_shop_purchase(
  p_purchase_id uuid,
  p_status text,
  p_admin_notes text DEFAULT NULL
)
RETURNS public.shop_purchases
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.shop_purchases;
BEGIN
  IF public.lms_current_user_role() <> 'admin' THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  IF p_status NOT IN ('processing', 'fulfilled', 'cancelled') THEN
    RAISE EXCEPTION 'Invalid fulfillment status';
  END IF;

  SELECT * INTO v_row FROM public.shop_purchases WHERE id = p_purchase_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Order not found'; END IF;
  IF v_row.status = 'fulfilled' AND p_status = 'fulfilled' THEN
    RAISE EXCEPTION 'Order is already fulfilled';
  END IF;

  UPDATE public.shop_purchases
  SET status = p_status,
      fulfilled_at = CASE WHEN p_status = 'fulfilled' THEN now() ELSE fulfilled_at END,
      admin_notes = COALESCE(p_admin_notes, admin_notes),
      updated_at = now()
  WHERE id = p_purchase_id
  RETURNING * INTO v_row;

  -- Refund coins once if cancelled
  IF p_status = 'cancelled' THEN
    UPDATE public.users
    SET coins = coins + COALESCE(v_row.coins_spent, 0),
        coin_balance = coin_balance + COALESCE(v_row.coins_spent, 0),
        updated_at = now()
    WHERE id = v_row.user_id;
  END IF;

  INSERT INTO public.lms_admin_audit_logs (actor_user_id, action, target_table, target_id, metadata)
  VALUES (public.lms_current_user_id(), 'shop_order_status_updated', 'shop_purchases', p_purchase_id::text, jsonb_build_object('status', p_status));

  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.lms_admin_bulk_assign_batch(
  p_batch_id uuid,
  p_student_ids uuid[],
  p_action text DEFAULT 'assign'
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer := 0;
BEGIN
  IF public.lms_current_user_role() <> 'admin' THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  IF p_action = 'assign' THEN
    UPDATE public.users
    SET batch_id = p_batch_id, updated_at = now()
    WHERE id = ANY(p_student_ids) AND lower(role) = 'student' AND deleted_at IS NULL;
    GET DIAGNOSTICS v_count = ROW_COUNT;

    -- Scope enrollment batch update to the batch's own course (avoids clobbering unrelated courses)
    UPDATE public.user_courses uc
    SET batch_id = p_batch_id, updated_at = now()
    FROM public.batches b
    WHERE b.id = p_batch_id
      AND uc.user_id = ANY(p_student_ids)
      AND uc.status <> 'removed'
      AND (b.course_id IS NULL OR uc.course_id = b.course_id);
  ELSIF p_action = 'remove' THEN
    UPDATE public.users
    SET batch_id = NULL, updated_at = now()
    WHERE id = ANY(p_student_ids) AND batch_id = p_batch_id;
    GET DIAGNOSTICS v_count = ROW_COUNT;

    UPDATE public.user_courses
    SET batch_id = NULL, updated_at = now()
    WHERE user_id = ANY(p_student_ids) AND batch_id = p_batch_id;
  ELSE
    RAISE EXCEPTION 'Invalid bulk action';
  END IF;

  INSERT INTO public.lms_admin_audit_logs (actor_user_id, action, target_table, target_id, metadata)
  VALUES (public.lms_current_user_id(), 'batch_bulk_' || p_action, 'batches', p_batch_id::text, jsonb_build_object('count', v_count));

  RETURN v_count;
END;
$$;

-- --------------------------------------------------------------------------
-- 6. CONCURRENCY-SAFE ENROLLMENT RPC (fixes BLK-2 partial unique index upsert)
-- --------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.lms_safe_enroll_student(
  p_user_id uuid,
  p_course_id uuid,
  p_batch_id uuid DEFAULT NULL
)
RETURNS public.user_courses
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing public.user_courses%ROWTYPE;
BEGIN
  -- Serialize concurrent enrollments for the same (user, course) pair (64-bit hash)
  PERFORM pg_advisory_xact_lock(hashtextextended(p_user_id::text || ':' || p_course_id::text, 0));

  SELECT * INTO v_existing
  FROM public.user_courses
  WHERE user_id = p_user_id
    AND course_id = p_course_id
    AND status <> 'removed'
  LIMIT 1
  FOR UPDATE;

  IF FOUND THEN
    IF p_batch_id IS NOT NULL AND v_existing.batch_id IS DISTINCT FROM p_batch_id THEN
      UPDATE public.user_courses
      SET batch_id = p_batch_id, updated_at = now()
      WHERE id = v_existing.id
      RETURNING * INTO v_existing;
    END IF;
    RETURN v_existing;
  END IF;

  INSERT INTO public.user_courses (user_id, student_id, learner_id, course_id, batch_id, status)
  VALUES (p_user_id, p_user_id, p_user_id, p_course_id, p_batch_id, 'active')
  RETURNING * INTO v_existing;

  RETURN v_existing;
END;
$$;

-- --------------------------------------------------------------------------
-- 7. PARTIAL REFUND ACCOUNTING & CONCURRENT REFUND GUARD
-- --------------------------------------------------------------------------
ALTER TABLE public.lms_course_orders
  ADD COLUMN IF NOT EXISTS refunded_amount numeric(10, 2) NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX IF NOT EXISTS idx_lms_refunds_one_pending_per_order
  ON public.lms_refunds (order_id)
  WHERE status = 'pending';

-- --------------------------------------------------------------------------
-- 8. TIGHTEN STORAGE RLS (prevents cross-batch mentor submission reads)
-- --------------------------------------------------------------------------
DROP POLICY IF EXISTS lms_storage_auth_read ON storage.objects;
CREATE POLICY lms_storage_auth_read ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id IN ('support-attachments', 'assignment-submissions', 'study-materials')
    AND (
      public.lms_current_user_role() = 'admin'
      OR (storage.foldername(name))[1] = auth.uid()::text
      OR (
        public.lms_current_user_role() = 'mentor'
        AND bucket_id = 'assignment-submissions'
        AND EXISTS (
          SELECT 1 FROM public.users su
          WHERE su.auth_user_id::text = (storage.foldername(storage.objects.name))[1]
            AND su.id IN (SELECT public.lms_mentor_student_ids())
        )
      )
      OR (
        bucket_id = 'study-materials'
        AND (
          public.lms_current_user_role() = 'mentor'
          OR EXISTS (
            SELECT 1 FROM public.user_courses uc
            WHERE uc.user_id = public.lms_current_user_id()
              AND uc.status <> 'removed'
              AND (storage.foldername(storage.objects.name))[1] IN (uc.course_id::text, 'course-' || uc.course_id::text)
          )
        )
      )
    )
  );

DROP POLICY IF EXISTS lms_storage_auth_insert ON storage.objects;
CREATE POLICY lms_storage_auth_insert ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id IN ('support-attachments', 'assignment-submissions', 'study-materials')
    AND (
      public.lms_current_user_role() = 'admin'
      OR (
        bucket_id IN ('support-attachments', 'assignment-submissions')
        AND (storage.foldername(name))[1] = auth.uid()::text
      )
      OR (
        public.lms_current_user_role() = 'mentor'
        AND bucket_id = 'study-materials'
        AND EXISTS (
          SELECT 1 FROM public.lms_mentor_course_ids() mc(cid)
          WHERE (storage.foldername(storage.objects.name))[1] IN (mc.cid::text, 'course-' || mc.cid::text)
        )
      )
    )
  );

-- --------------------------------------------------------------------------
-- 9. FIX ALL 5 LEGACY SECURITY DEFINER RPC IDORs (derive identity from auth.uid())
-- --------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.lms_claim_daily_login_reward(target_user_id uuid DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := public.lms_current_user_id();
  v_user public.users%ROWTYPE;
  v_today date := current_date;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  IF target_user_id IS NOT NULL AND target_user_id <> v_uid AND public.lms_current_user_role() <> 'admin' THEN
    RAISE EXCEPTION 'Unauthorized: cannot claim reward for another user';
  END IF;

  SELECT * INTO v_user FROM public.users WHERE id = COALESCE(target_user_id, v_uid) FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('claimed', false); END IF;
  IF v_user.last_login_reward_date = v_today THEN
    RETURN jsonb_build_object('claimed', false, 'coins', v_user.coins, 'streak_count', v_user.streak_count);
  END IF;

  UPDATE public.users
  SET coins = coins + 10,
      coin_balance = coin_balance + 10,
      streak_count = CASE WHEN last_login_reward_date = v_today - 1 THEN streak_count + 1 ELSE 1 END,
      last_active_date = v_today,
      last_login_reward_date = v_today,
      updated_at = now()
  WHERE id = v_user.id
  RETURNING * INTO v_user;

  RETURN jsonb_build_object('claimed', true, 'coins', v_user.coins, 'streak_count', v_user.streak_count);
END;
$$;

CREATE OR REPLACE FUNCTION public.lms_submit_task_once(
  target_task_id uuid,
  target_student_id uuid,
  submission_drive_link text
)
RETURNS public.task_submissions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := public.lms_current_user_id();
  v_sub public.task_submissions;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  IF target_student_id <> v_uid AND public.lms_current_user_role() <> 'admin' THEN
    RAISE EXCEPTION 'Unauthorized: cannot submit task for another student';
  END IF;

  INSERT INTO public.task_submissions (task_id, student_id, submission_url, drive_link, status)
  VALUES (target_task_id, v_uid, submission_drive_link, submission_drive_link, 'pending')
  ON CONFLICT (task_id, student_id) DO UPDATE
    SET submission_url = EXCLUDED.submission_url,
        drive_link = EXCLUDED.drive_link,
        submitted_at = now()
  RETURNING * INTO v_sub;
  RETURN v_sub;
END;
$$;

CREATE OR REPLACE FUNCTION public.lms_submit_student_question(
  target_user_id uuid,
  target_course_id uuid,
  question_title text,
  question_description text,
  question_link text DEFAULT NULL
)
RETURNS public.projects
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := public.lms_current_user_id();
  v_row public.projects;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  IF target_user_id <> v_uid AND public.lms_current_user_role() <> 'admin' THEN
    RAISE EXCEPTION 'Unauthorized: cannot submit question for another user';
  END IF;

  INSERT INTO public.projects (user_id, student_id, course_id, type, title, description, link, status)
  VALUES (v_uid, v_uid, target_course_id, 'question', question_title, question_description, question_link, 'open')
  RETURNING * INTO v_row;
  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.lms_support_create_ticket(
  requester_user_id uuid,
  requester_role text,
  ticket_category text,
  ticket_subject text,
  ticket_message text,
  ticket_attachment_url text DEFAULT NULL
)
RETURNS public.support_tickets
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := public.lms_current_user_id();
  v_role text := public.lms_current_user_role();
  v_ticket public.support_tickets;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  -- Always trust server-derived identity and role
  INSERT INTO public.support_tickets (user_id, requester_id, requester_role, category, subject, message, attachment_url)
  VALUES (v_uid, v_uid, v_role, ticket_category, ticket_subject, ticket_message, ticket_attachment_url)
  RETURNING * INTO v_ticket;

  INSERT INTO public.support_messages (ticket_id, sender_id, sender_role, message, attachment_url)
  VALUES (v_ticket.id, v_uid, v_role, ticket_message, ticket_attachment_url);

  RETURN v_ticket;
END;
$$;

CREATE OR REPLACE FUNCTION public.lms_support_reply(
  actor_user_id uuid,
  actor_role text,
  target_ticket_id uuid,
  reply_message text,
  reply_attachment_url text DEFAULT NULL,
  next_status text DEFAULT NULL,
  next_priority text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := public.lms_current_user_id();
  v_role text := public.lms_current_user_role();
  v_ticket public.support_tickets%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  SELECT * INTO v_ticket FROM public.support_tickets WHERE id = target_ticket_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Ticket not found'; END IF;

  IF v_role <> 'admin' AND v_ticket.user_id <> v_uid AND v_ticket.requester_id <> v_uid THEN
    RAISE EXCEPTION 'Unauthorized: cannot reply to another user ticket';
  END IF;

  INSERT INTO public.support_messages (ticket_id, sender_id, sender_role, message, attachment_url)
  VALUES (target_ticket_id, v_uid, v_role, reply_message, reply_attachment_url);

  UPDATE public.support_tickets
  SET status = CASE WHEN v_role = 'admin' THEN COALESCE(next_status, status) ELSE status END,
      priority = CASE WHEN v_role = 'admin' THEN COALESCE(next_priority, priority) ELSE priority END,
      updated_at = now()
  WHERE id = target_ticket_id;
END;
$$;

-- --------------------------------------------------------------------------
-- 10. EXPLICIT RPC EXECUTE GRANTS / REVOKES (fixes BLK-4)
-- --------------------------------------------------------------------------
REVOKE EXECUTE ON FUNCTION public.lms_safe_enroll_student(uuid, uuid, uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.lms_admin_update_shop_purchase(uuid, text, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.lms_admin_bulk_assign_batch(uuid, uuid[], text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.lms_admin_update_shop_purchase(uuid, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.lms_admin_bulk_assign_batch(uuid, uuid[], text) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.lms_claim_daily_login_reward(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.lms_submit_task_once(uuid, uuid, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.lms_submit_student_question(uuid, uuid, text, text, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.lms_support_create_ticket(uuid, text, text, text, text, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.lms_support_reply(uuid, text, uuid, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.lms_claim_daily_login_reward(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.lms_submit_task_once(uuid, uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.lms_submit_student_question(uuid, uuid, text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.lms_support_create_ticket(uuid, text, text, text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.lms_support_reply(uuid, text, uuid, text, text, text, text) TO authenticated;

-- --------------------------------------------------------------------------
-- 11. PATCH & REVOKE REMAINING LEGACY PRIVILEGED RPCs (H-5)
-- --------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.lms_mentor_reply_student_question(
  actor_user_id uuid,
  target_question_id uuid,
  reply_text text,
  reply_status text DEFAULT 'answered'
)
RETURNS public.projects
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := public.lms_current_user_id();
  v_role text := public.lms_current_user_role();
  v_row public.projects;
BEGIN
  IF v_uid IS NULL OR v_role NOT IN ('mentor', 'admin') THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  SELECT * INTO v_row FROM public.projects WHERE id = target_question_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Question not found'; END IF;
  IF v_role = 'mentor'
     AND v_row.course_id IS NOT NULL
     AND v_row.course_id NOT IN (SELECT public.lms_mentor_course_ids())
     AND COALESCE(v_row.student_id, v_row.user_id) NOT IN (SELECT public.lms_mentor_student_ids()) THEN
    RAISE EXCEPTION 'Unauthorized: question is outside your assigned courses/batches';
  END IF;

  UPDATE public.projects
  SET review_notes = reply_text,
      feedback = reply_text,
      status = COALESCE(reply_status, 'answered'),
      reviewed_by = v_uid,
      reviewed_at = now()
  WHERE id = target_question_id
  RETURNING * INTO v_row;
  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.lms_mentor_delete_batch_chat(actor_user_id uuid, target_message_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := public.lms_current_user_id();
  v_role text := public.lms_current_user_role();
  v_batch_id uuid;
BEGIN
  IF v_uid IS NULL OR v_role NOT IN ('mentor', 'admin') THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  SELECT batch_id INTO v_batch_id FROM public.batch_chats WHERE id = target_message_id;
  IF NOT FOUND THEN RETURN; END IF;
  IF v_role = 'mentor' AND v_batch_id NOT IN (SELECT public.lms_mentor_batch_ids()) THEN
    RAISE EXCEPTION 'Unauthorized: message is outside your assigned batches';
  END IF;
  UPDATE public.batch_chats SET deleted_at = now() WHERE id = target_message_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.lms_purchase_shop_item(target_item_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := public.lms_current_user_id();
  v_item public.shop_items%ROWTYPE;
  v_user public.users%ROWTYPE;
  v_cost integer;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  SELECT * INTO v_item FROM public.shop_items WHERE id = target_item_id AND deleted_at IS NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'Shop item not found'; END IF;
  v_cost := COALESCE(v_item.cost, v_item.coins_required, 0);

  SELECT * INTO v_user FROM public.users WHERE id = v_uid FOR UPDATE;
  IF GREATEST(v_user.coins, v_user.coin_balance) < v_cost THEN
    RAISE EXCEPTION 'Insufficient coins';
  END IF;

  INSERT INTO public.shop_purchases (user_id, item_id, item_title, coins_spent)
  VALUES (v_uid, target_item_id, v_item.title, v_cost);

  UPDATE public.users
  SET coins = GREATEST(0, coins - v_cost),
      coin_balance = GREATEST(0, coin_balance - v_cost),
      updated_at = now()
  WHERE id = v_uid
  RETURNING * INTO v_user;

  RETURN jsonb_build_object('coins', v_user.coins, 'item_id', target_item_id);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.lms_mentor_reply_student_question(uuid, uuid, text, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.lms_mentor_delete_batch_chat(uuid, uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.lms_purchase_shop_item(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.lms_enroll_student(uuid, uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.lms_admin_delete_user(uuid, uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.lms_soft_delete(uuid, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.lms_mentor_reply_student_question(uuid, uuid, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.lms_mentor_delete_batch_chat(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.lms_purchase_shop_item(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.lms_enroll_student(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.lms_admin_delete_user(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.lms_soft_delete(uuid, text, uuid) TO authenticated;

-- --------------------------------------------------------------------------
-- 12. QUIZ ANSWER KEY CONFIDENTIALITY & SERVER-SIDE GRADING (H-7)
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.course_quiz_answer_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  module_id text NOT NULL,
  question_id text NOT NULL,
  correct_index integer NOT NULL CHECK (correct_index >= 0),
  marks numeric(10, 2) NOT NULL DEFAULT 1 CHECK (marks > 0),
  pass_mark numeric(10, 2) NOT NULL DEFAULT 60 CHECK (pass_mark >= 0 AND pass_mark <= 100),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (course_id, module_id, question_id)
);

ALTER TABLE public.course_quiz_answer_keys ENABLE ROW LEVEL SECURITY;

-- Strictly staff-only: students can NEVER read answer keys directly
DROP POLICY IF EXISTS quiz_answer_keys_staff_only ON public.course_quiz_answer_keys;
CREATE POLICY quiz_answer_keys_staff_only ON public.course_quiz_answer_keys FOR ALL TO authenticated
  USING (
    public.lms_current_user_role() = 'admin'
    OR (public.lms_current_user_role() = 'mentor' AND course_id IN (SELECT public.lms_mentor_course_ids()))
  )
  WITH CHECK (
    public.lms_current_user_role() = 'admin'
    OR (public.lms_current_user_role() = 'mentor' AND course_id IN (SELECT public.lms_mentor_course_ids()))
  );

CREATE OR REPLACE FUNCTION public.lms_grade_module_quiz(
  p_course_id uuid,
  p_module_id text,
  p_answers jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := public.lms_current_user_id();
  v_role text := public.lms_current_user_role();
  v_enrolled boolean := false;
  v_key record;
  v_score numeric(10, 2) := 0;
  v_total numeric(10, 2) := 0;
  v_pass_mark numeric(10, 2) := 60;
  v_pct numeric(10, 2) := 0;
  v_passed boolean := false;
  v_chosen text;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  IF v_role = 'student' THEN
    SELECT EXISTS (
      SELECT 1 FROM public.user_courses uc
      WHERE uc.user_id = v_uid AND uc.course_id = p_course_id AND uc.status <> 'removed'
    ) INTO v_enrolled;
    IF NOT v_enrolled THEN
      RAISE EXCEPTION 'Unauthorized: not enrolled in this course';
    END IF;
  END IF;

  FOR v_key IN
    SELECT question_id, correct_index, marks, pass_mark
    FROM public.course_quiz_answer_keys
    WHERE course_id = p_course_id AND module_id = p_module_id
  LOOP
    v_total := v_total + v_key.marks;
    v_pass_mark := v_key.pass_mark;
    v_chosen := p_answers->>v_key.question_id;
    IF v_chosen IS NOT NULL AND v_chosen ~ '^[0-9]+$' AND v_chosen::integer = v_key.correct_index THEN
      v_score := v_score + v_key.marks;
    END IF;
  END LOOP;

  IF v_total = 0 THEN
    RAISE EXCEPTION 'Quiz answer key not configured for this module';
  END IF;

  v_pct := round((v_score / v_total) * 100.0, 2);
  v_passed := v_pct >= v_pass_mark;

  INSERT INTO public.student_quiz_attempts (
    student_id, course_id, module_id, score, total, max_score, pass_score, passed, answers, submitted_at
  ) VALUES (
    v_uid, p_course_id, p_module_id, v_score, v_total, v_total, v_pass_mark, v_passed, COALESCE(p_answers, '{}'::jsonb), now()
  );

  RETURN jsonb_build_object(
    'score', v_score,
    'total', v_total,
    'percentage', v_pct,
    'pass_mark', v_pass_mark,
    'passed', v_passed
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.lms_grade_module_quiz(uuid, text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.lms_grade_module_quiz(uuid, text, jsonb) TO authenticated;
