-- ==========================================================================
-- Jenovate LMS Complete Database Schema for New Supabase Project
-- Run this entire script in Supabase Dashboard -> SQL Editor -> New Query
-- ==========================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- --------------------------------------------------------------------------
-- 1. CORE TABLES
-- --------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  name text,
  full_name text,
  display_name text,
  email text UNIQUE NOT NULL,
  role text NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'mentor', 'admin')),
  username text,
  phone text,
  batch_id uuid,
  course_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  expertise jsonb NOT NULL DEFAULT '[]'::jsonb,
  coins integer NOT NULL DEFAULT 0,
  coin_balance integer NOT NULL DEFAULT 0,
  streak_count integer NOT NULL DEFAULT 0,
  last_active_date date,
  last_login_reward_date date,
  referral text,
  referral_key text UNIQUE,
  referral_count integer NOT NULL DEFAULT 0,
  referral_coins_earned integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active',
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE,
  title text NOT NULL,
  description text DEFAULT '',
  category text DEFAULT 'Computer Science & IT',
  duration text DEFAULT '12 Weeks',
  difficulty text DEFAULT 'Beginner to Pro',
  module_type text DEFAULT 'Guided',
  instructor_name text,
  mentor_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  mentor_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  thumbnail_url text DEFAULT '',
  price numeric(10, 2) NOT NULL DEFAULT 5999,
  modules jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'active',
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  course_id uuid REFERENCES public.courses(id) ON DELETE SET NULL,
  mentor_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  mentor_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  schedule text,
  timing text,
  status text NOT NULL DEFAULT 'active',
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  student_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  learner_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  batch_id uuid REFERENCES public.batches(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'active',
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS user_courses_user_course_active_unique_idx
  ON public.user_courses (user_id, course_id)
  WHERE status <> 'removed';

CREATE TABLE IF NOT EXISTS public.student_course_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  completed_lessons jsonb NOT NULL DEFAULT '[]'::jsonb,
  completed_modules jsonb NOT NULL DEFAULT '[]'::jsonb,
  module_quiz_state jsonb NOT NULL DEFAULT '{}'::jsonb,
  quiz_completed boolean NOT NULL DEFAULT false,
  quiz_score integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, course_id)
);

CREATE TABLE IF NOT EXISTS public.student_quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  module_id text,
  quiz_id text,
  module_order integer,
  module_title text,
  score numeric(10, 2) NOT NULL DEFAULT 0,
  total numeric(10, 2) NOT NULL DEFAULT 0,
  max_score numeric(10, 2),
  pass_score numeric(10, 2) NOT NULL DEFAULT 0,
  passed boolean NOT NULL DEFAULT false,
  attempt_number integer NOT NULL DEFAULT 1,
  answers jsonb DEFAULT '{}'::jsonb,
  time_taken_seconds integer,
  duration_seconds integer,
  question_count integer,
  selected_question_ids jsonb,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.batch_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid REFERENCES public.batches(id) ON DELETE CASCADE,
  course_id uuid REFERENCES public.courses(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text DEFAULT '',
  due_date date,
  created_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'active',
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.task_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL REFERENCES public.batch_tasks(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  submission_url text,
  drive_link text,
  status text NOT NULL DEFAULT 'pending',
  marks numeric(10, 2),
  feedback text,
  reviewed_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (task_id, student_id)
);

CREATE TABLE IF NOT EXISTS public.student_extra_marks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  mentor_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  marks numeric(10, 2) NOT NULL DEFAULT 0,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, course_id)
);

CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  student_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  course_id uuid REFERENCES public.courses(id) ON DELETE SET NULL,
  type text DEFAULT 'question',
  title text NOT NULL,
  description text DEFAULT '',
  details text,
  link text,
  status text NOT NULL DEFAULT 'open',
  review_notes text,
  feedback text,
  reviewed_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.batch_chats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid NOT NULL REFERENCES public.batches(id) ON DELETE CASCADE,
  user_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  sender_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  sender_name text,
  sender_role text DEFAULT 'student',
  parent_id uuid,
  message text NOT NULL,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS batch_chats_batch_created_idx ON public.batch_chats (batch_id, created_at);

CREATE TABLE IF NOT EXISTS public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  message text NOT NULL,
  content text,
  batch_id uuid REFERENCES public.batches(id) ON DELETE SET NULL,
  course_id uuid REFERENCES public.courses(id) ON DELETE SET NULL,
  author_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  published_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.shop_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  name text,
  description text DEFAULT '',
  cost integer NOT NULL DEFAULT 100,
  coins_required integer,
  image_url text,
  status text NOT NULL DEFAULT 'active',
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.shop_purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES public.shop_items(id) ON DELETE CASCADE,
  item_title text,
  coins_spent integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'redeemed',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, item_id)
);

CREATE TABLE IF NOT EXISTS public.support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  requester_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  requester_role text DEFAULT 'student',
  category text DEFAULT 'General',
  subject text NOT NULL,
  message text NOT NULL,
  attachment_url text,
  status text NOT NULL DEFAULT 'open',
  priority text DEFAULT 'normal',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.support_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
  sender_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  sender_role text DEFAULT 'student',
  message text NOT NULL,
  attachment_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.support_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  ticket_id uuid REFERENCES public.support_tickets(id) ON DELETE CASCADE,
  message text,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.lms_course_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  course_id uuid REFERENCES public.courses(id) ON DELETE CASCADE,
  product_type text NOT NULL DEFAULT 'course' CHECK (product_type IN ('course', 'launchpad')),
  product_ref text,
  original_amount numeric(10, 2),
  discount_amount numeric(10, 2) NOT NULL DEFAULT 0,
  refunded_amount numeric(10, 2) NOT NULL DEFAULT 0,
  amount numeric(10, 2) NOT NULL,
  currency text NOT NULL DEFAULT 'INR',
  status text NOT NULL DEFAULT 'pending',
  provider text NOT NULL DEFAULT 'cashfree',
  provider_order_id text UNIQUE,
  payment_session_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT lms_course_orders_product_ref_check CHECK (
    (product_type = 'course' AND course_id IS NOT NULL)
    OR (product_type = 'launchpad' AND product_ref IS NOT NULL)
  )
);

CREATE TABLE IF NOT EXISTS public.lms_course_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.lms_course_orders(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  course_id uuid REFERENCES public.courses(id) ON DELETE CASCADE,
  amount numeric(10, 2) NOT NULL,
  currency text NOT NULL DEFAULT 'INR',
  status text NOT NULL DEFAULT 'pending',
  provider text NOT NULL DEFAULT 'cashfree',
  provider_payment_id text,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- --------------------------------------------------------------------------
-- 2. AUTH SYNC TRIGGER (auto-create public.users row on Auth signup)
-- --------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role text;
  v_ref text;
BEGIN
  v_role := COALESCE(NULLIF(lower(NEW.raw_user_meta_data->>'role'), ''), 'student');
  IF v_role NOT IN ('student', 'mentor', 'admin') THEN
    v_role := 'student';
  END IF;
  v_ref := 'JNV-' || upper(substr(md5(NEW.id::text), 1, 7));

  INSERT INTO public.users (id, auth_user_id, email, name, phone, role, referral_key, status)
  VALUES (
    NEW.id,
    NEW.id,
    lower(NEW.email),
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'name', ''), split_part(NEW.email, '@', 1)),
    NULLIF(NEW.raw_user_meta_data->>'phone', ''),
    v_role,
    v_ref,
    'active'
  )
  ON CONFLICT (email) DO UPDATE
    SET auth_user_id = EXCLUDED.auth_user_id,
        updated_at = now();

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- --------------------------------------------------------------------------
-- 3. HELPER FUNCTIONS & ROW LEVEL SECURITY (RLS)
-- --------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.lms_current_user_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.users
  WHERE auth_user_id = auth.uid() OR id = auth.uid()
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.lms_current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(lower(role), 'student')
  FROM public.users
  WHERE auth_user_id = auth.uid() OR id = auth.uid()
  LIMIT 1;
$$;

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_course_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batch_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_extra_marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batch_chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shop_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shop_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lms_course_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lms_course_payments ENABLE ROW LEVEL SECURITY;

-- Users policies
DROP POLICY IF EXISTS users_select_policy ON public.users;
CREATE POLICY users_select_policy ON public.users FOR SELECT TO authenticated
  USING (
    auth_user_id = auth.uid()
    OR id = auth.uid()
    OR public.lms_current_user_role() IN ('admin', 'mentor')
  );

DROP POLICY IF EXISTS users_admin_write ON public.users;
CREATE POLICY users_admin_write ON public.users FOR ALL TO authenticated
  USING (public.lms_current_user_role() = 'admin')
  WITH CHECK (public.lms_current_user_role() = 'admin');

-- Courses policies (students see active non-deleted courses; mentors/admins see all)
DROP POLICY IF EXISTS courses_read_policy ON public.courses;
CREATE POLICY courses_read_policy ON public.courses FOR SELECT TO authenticated
  USING (
    (lower(status) = 'active' AND deleted_at IS NULL)
    OR public.lms_current_user_role() IN ('admin', 'mentor')
  );

DROP POLICY IF EXISTS courses_admin_write ON public.courses;
CREATE POLICY courses_admin_write ON public.courses FOR ALL TO authenticated
  USING (public.lms_current_user_role() = 'admin')
  WITH CHECK (public.lms_current_user_role() = 'admin');

-- Batches policies
DROP POLICY IF EXISTS batches_read ON public.batches;
CREATE POLICY batches_read ON public.batches FOR SELECT TO authenticated USING (deleted_at IS NULL);
DROP POLICY IF EXISTS batches_admin_write ON public.batches;
CREATE POLICY batches_admin_write ON public.batches FOR ALL TO authenticated
  USING (public.lms_current_user_role() IN ('admin', 'mentor'))
  WITH CHECK (public.lms_current_user_role() IN ('admin', 'mentor'));

-- Enrollments (user_courses)
DROP POLICY IF EXISTS user_courses_read ON public.user_courses;
CREATE POLICY user_courses_read ON public.user_courses FOR SELECT TO authenticated
  USING (
    user_id = public.lms_current_user_id()
    OR student_id = public.lms_current_user_id()
    OR public.lms_current_user_role() IN ('admin', 'mentor')
  );
DROP POLICY IF EXISTS user_courses_admin_write ON public.user_courses;
CREATE POLICY user_courses_admin_write ON public.user_courses FOR ALL TO authenticated
  USING (public.lms_current_user_role() = 'admin')
  WITH CHECK (public.lms_current_user_role() = 'admin');

-- Progress & Quizzes
DROP POLICY IF EXISTS progress_own_or_staff ON public.student_course_progress;
CREATE POLICY progress_own_or_staff ON public.student_course_progress FOR ALL TO authenticated
  USING (student_id = public.lms_current_user_id() OR public.lms_current_user_role() IN ('admin', 'mentor'))
  WITH CHECK (student_id = public.lms_current_user_id() OR public.lms_current_user_role() IN ('admin', 'mentor'));

DROP POLICY IF EXISTS quiz_own_or_staff ON public.student_quiz_attempts;
CREATE POLICY quiz_own_or_staff ON public.student_quiz_attempts FOR ALL TO authenticated
  USING (student_id = public.lms_current_user_id() OR public.lms_current_user_role() IN ('admin', 'mentor'))
  WITH CHECK (student_id = public.lms_current_user_id() OR public.lms_current_user_role() IN ('admin', 'mentor'));

-- Tasks & Submissions
DROP POLICY IF EXISTS batch_tasks_read ON public.batch_tasks;
CREATE POLICY batch_tasks_read ON public.batch_tasks FOR SELECT TO authenticated USING (deleted_at IS NULL);
DROP POLICY IF EXISTS batch_tasks_staff_write ON public.batch_tasks;
CREATE POLICY batch_tasks_staff_write ON public.batch_tasks FOR ALL TO authenticated
  USING (public.lms_current_user_role() IN ('admin', 'mentor'))
  WITH CHECK (public.lms_current_user_role() IN ('admin', 'mentor'));

DROP POLICY IF EXISTS task_sub_policy ON public.task_submissions;
CREATE POLICY task_sub_policy ON public.task_submissions FOR ALL TO authenticated
  USING (student_id = public.lms_current_user_id() OR public.lms_current_user_role() IN ('admin', 'mentor'))
  WITH CHECK (student_id = public.lms_current_user_id() OR public.lms_current_user_role() IN ('admin', 'mentor'));

-- Extra marks, Projects/Questions, Chats, Announcements, Shop, Support, Orders
DROP POLICY IF EXISTS extra_marks_policy ON public.student_extra_marks;
CREATE POLICY extra_marks_policy ON public.student_extra_marks FOR ALL TO authenticated
  USING (student_id = public.lms_current_user_id() OR public.lms_current_user_role() IN ('admin', 'mentor'))
  WITH CHECK (public.lms_current_user_role() IN ('admin', 'mentor'));

DROP POLICY IF EXISTS projects_policy ON public.projects;
CREATE POLICY projects_policy ON public.projects FOR ALL TO authenticated
  USING (user_id = public.lms_current_user_id() OR student_id = public.lms_current_user_id() OR public.lms_current_user_role() IN ('admin', 'mentor'))
  WITH CHECK (user_id = public.lms_current_user_id() OR student_id = public.lms_current_user_id() OR public.lms_current_user_role() IN ('admin', 'mentor'));

DROP POLICY IF EXISTS chats_policy ON public.batch_chats;
CREATE POLICY chats_policy ON public.batch_chats FOR ALL TO authenticated
  USING (deleted_at IS NULL)
  WITH CHECK (true);

DROP POLICY IF EXISTS announcements_read ON public.announcements;
CREATE POLICY announcements_read ON public.announcements FOR SELECT TO authenticated USING (deleted_at IS NULL);
DROP POLICY IF EXISTS announcements_staff_write ON public.announcements;
CREATE POLICY announcements_staff_write ON public.announcements FOR ALL TO authenticated
  USING (public.lms_current_user_role() IN ('admin', 'mentor'))
  WITH CHECK (public.lms_current_user_role() IN ('admin', 'mentor'));

DROP POLICY IF EXISTS shop_items_read ON public.shop_items;
CREATE POLICY shop_items_read ON public.shop_items FOR SELECT TO authenticated USING (deleted_at IS NULL);
DROP POLICY IF EXISTS shop_items_admin_write ON public.shop_items;
CREATE POLICY shop_items_admin_write ON public.shop_items FOR ALL TO authenticated
  USING (public.lms_current_user_role() = 'admin')
  WITH CHECK (public.lms_current_user_role() = 'admin');

DROP POLICY IF EXISTS shop_purchases_own ON public.shop_purchases;
CREATE POLICY shop_purchases_own ON public.shop_purchases FOR SELECT TO authenticated
  USING (user_id = public.lms_current_user_id() OR public.lms_current_user_role() = 'admin');

DROP POLICY IF EXISTS tickets_policy ON public.support_tickets;
CREATE POLICY tickets_policy ON public.support_tickets FOR ALL TO authenticated
  USING (user_id = public.lms_current_user_id() OR requester_id = public.lms_current_user_id() OR public.lms_current_user_role() = 'admin')
  WITH CHECK (user_id = public.lms_current_user_id() OR requester_id = public.lms_current_user_id() OR public.lms_current_user_role() = 'admin');

DROP POLICY IF EXISTS ticket_msgs_policy ON public.support_messages;
CREATE POLICY ticket_msgs_policy ON public.support_messages FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS orders_policy ON public.lms_course_orders;
CREATE POLICY orders_policy ON public.lms_course_orders FOR SELECT TO authenticated
  USING (user_id = public.lms_current_user_id() OR public.lms_current_user_role() = 'admin');

DROP POLICY IF EXISTS payments_policy ON public.lms_course_payments;
CREATE POLICY payments_policy ON public.lms_course_payments FOR SELECT TO authenticated
  USING (user_id = public.lms_current_user_id() OR public.lms_current_user_role() = 'admin');

-- --------------------------------------------------------------------------
-- 4. RPC FUNCTIONS USED BY THE REACT FRONTEND
-- --------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.lms_course_catalog()
RETURNS SETOF public.courses
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM public.courses
  WHERE lower(status) = 'active' AND deleted_at IS NULL
  ORDER BY created_at DESC;
$$;

CREATE OR REPLACE FUNCTION public.lms_student_wallet_summary()
RETURNS TABLE (
  coins integer,
  referral_key text,
  referral_code text,
  referral_count integer,
  successful_referrals integer,
  referral_coins_earned integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    GREATEST(u.coins, u.coin_balance) AS coins,
    u.referral_key,
    u.referral_key AS referral_code,
    u.referral_count,
    u.referral_count AS successful_referrals,
    u.referral_coins_earned
  FROM public.users u
  WHERE u.id = public.lms_current_user_id();
$$;

CREATE OR REPLACE FUNCTION public.lms_student_leaderboard()
RETURNS TABLE (id uuid, name text, username text, coins integer, streak_count integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT u.id, u.name, u.username, GREATEST(u.coins, u.coin_balance) AS coins, u.streak_count
  FROM public.users u
  WHERE lower(u.role) = 'student' AND u.deleted_at IS NULL AND lower(u.status) = 'active'
  ORDER BY GREATEST(u.coins, u.coin_balance) DESC, u.streak_count DESC
  LIMIT 50;
$$;

CREATE OR REPLACE FUNCTION public.lms_claim_daily_login_reward(target_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user public.users%ROWTYPE;
  v_today date := current_date;
BEGIN
  SELECT * INTO v_user FROM public.users WHERE id = target_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('claimed', false);
  END IF;

  IF v_user.last_login_reward_date = v_today THEN
    RETURN jsonb_build_object('claimed', false, 'coins', v_user.coins, 'streak_count', v_user.streak_count);
  END IF;

  UPDATE public.users
  SET coins = coins + 10,
      coin_balance = coin_balance + 10,
      streak_count = CASE
        WHEN last_login_reward_date = v_today - 1 THEN streak_count + 1
        ELSE 1
      END,
      last_active_date = v_today,
      last_login_reward_date = v_today,
      updated_at = now()
  WHERE id = target_user_id
  RETURNING * INTO v_user;

  RETURN jsonb_build_object('claimed', true, 'coins', v_user.coins, 'streak_count', v_user.streak_count);
END;
$$;

CREATE OR REPLACE FUNCTION public.lms_update_own_profile(
  profile_name text DEFAULT NULL,
  profile_username text DEFAULT NULL,
  profile_phone text DEFAULT NULL
)
RETURNS public.users
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.users;
BEGIN
  UPDATE public.users
  SET name = COALESCE(NULLIF(trim(profile_name), ''), name),
      username = COALESCE(NULLIF(trim(profile_username), ''), username),
      phone = COALESCE(NULLIF(trim(profile_phone), ''), phone),
      updated_at = now()
  WHERE id = public.lms_current_user_id()
  RETURNING * INTO v_row;
  RETURN v_row;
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
  v_sub public.task_submissions;
BEGIN
  INSERT INTO public.task_submissions (task_id, student_id, submission_url, drive_link, status)
  VALUES (target_task_id, target_student_id, submission_drive_link, submission_drive_link, 'pending')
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
  v_row public.projects;
BEGIN
  INSERT INTO public.projects (user_id, student_id, course_id, type, title, description, link, status)
  VALUES (target_user_id, target_user_id, target_course_id, 'question', question_title, question_description, question_link, 'open')
  RETURNING * INTO v_row;
  RETURN v_row;
END;
$$;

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
  v_row public.projects;
BEGIN
  IF public.lms_current_user_role() NOT IN ('mentor', 'admin') THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  UPDATE public.projects
  SET review_notes = reply_text,
      feedback = reply_text,
      status = COALESCE(reply_status, 'answered'),
      reviewed_by = actor_user_id,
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
BEGIN
  IF public.lms_current_user_role() NOT IN ('mentor', 'admin') THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  UPDATE public.batch_chats SET deleted_at = now() WHERE id = target_message_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.lms_admin_delete_batch_chat(actor_user_id uuid, target_message_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.lms_current_user_role() <> 'admin' THEN
    RAISE EXCEPTION 'Unauthorized';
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
  v_ticket public.support_tickets;
BEGIN
  INSERT INTO public.support_tickets (user_id, requester_id, requester_role, category, subject, message, attachment_url)
  VALUES (requester_user_id, requester_user_id, requester_role, ticket_category, ticket_subject, ticket_message, ticket_attachment_url)
  RETURNING * INTO v_ticket;

  INSERT INTO public.support_messages (ticket_id, sender_id, sender_role, message, attachment_url)
  VALUES (v_ticket.id, requester_user_id, requester_role, ticket_message, ticket_attachment_url);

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
BEGIN
  INSERT INTO public.support_messages (ticket_id, sender_id, sender_role, message, attachment_url)
  VALUES (target_ticket_id, actor_user_id, actor_role, reply_message, reply_attachment_url);

  UPDATE public.support_tickets
  SET status = COALESCE(next_status, status),
      priority = COALESCE(next_priority, priority),
      updated_at = now()
  WHERE id = target_ticket_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.lms_delete_resolved_support_ticket(target_ticket_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.lms_current_user_role() <> 'admin' THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  DELETE FROM public.support_tickets WHERE id = target_ticket_id AND status = 'resolved';
END;
$$;

CREATE OR REPLACE FUNCTION public.lms_enroll_student(target_user_id uuid, target_course_id uuid)
RETURNS public.user_courses
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.user_courses;
BEGIN
  IF public.lms_current_user_role() <> 'admin' THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  INSERT INTO public.user_courses (user_id, student_id, learner_id, course_id, status)
  VALUES (target_user_id, target_user_id, target_user_id, target_course_id, 'active')
  ON CONFLICT (user_id, course_id) WHERE status <> 'removed'
  DO UPDATE SET status = 'active', updated_at = now()
  RETURNING * INTO v_row;
  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.lms_admin_delete_user(admin_user_id uuid, target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.lms_current_user_role() <> 'admin' THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  UPDATE public.users SET status = 'archived', deleted_at = now(), updated_at = now() WHERE id = target_user_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.lms_soft_delete(actor_user_id uuid, target_table text, target_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.lms_current_user_role() <> 'admin' THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  IF target_table = 'courses' THEN
    UPDATE public.courses SET status = 'archived', deleted_at = now() WHERE id = target_id;
  ELSIF target_table = 'batches' THEN
    UPDATE public.batches SET status = 'archived', deleted_at = now() WHERE id = target_id;
  ELSIF target_table = 'announcements' THEN
    UPDATE public.announcements SET deleted_at = now() WHERE id = target_id;
  END IF;
END;
$$;

-- --------------------------------------------------------------------------
-- 5. PRIVATE STORAGE BUCKETS
-- --------------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('support-attachments', 'support-attachments', false),
  ('assignment-submissions', 'assignment-submissions', false),
  ('study-materials', 'study-materials', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS lms_storage_auth_read ON storage.objects;
CREATE POLICY lms_storage_auth_read ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id IN ('support-attachments', 'assignment-submissions', 'study-materials'));

DROP POLICY IF EXISTS lms_storage_auth_insert ON storage.objects;
CREATE POLICY lms_storage_auth_insert ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id IN ('support-attachments', 'assignment-submissions', 'study-materials'));


-- --------------------------------------------------------------------------
-- 6. JENOVATE WRAPPED 2026 SERVER-SIDE AGGREGATION RPC (ANONYMIZED)
-- --------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.jenovate_wrapped_2026()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_months jsonb := '[]'::jsonb;
  v_m integer;
  v_start timestamptz;
  v_end timestamptz;
  v_new_regs integer;
  v_active_students integer;
  v_active_mentors integer;
  v_new_batches integer;
  v_active_batches integer;
  v_new_courses integer;
  v_total_courses integer;
  v_course_enrollments integer;
  v_top_course_title text;
  v_top_course_enrollments integer;
  v_lessons_completed integer;
  v_modules_completed integer;
  v_assignments_submitted integer;
  v_quizzes_attempted integer;
  v_announcements_published integer;
  v_milestones integer;
BEGIN
  FOR v_m IN 1..12 LOOP
    v_start := make_timestamptz(2026, v_m, 1, 0, 0, 0, 'UTC');
    v_end := v_start + interval '1 month';

    SELECT count(*)::integer INTO v_new_regs
    FROM public.users u
    WHERE u.deleted_at IS NULL
      AND lower(u.email) NOT LIKE '%test%'
      AND u.created_at >= v_start AND u.created_at < v_end;

    -- Active students: distinct non-test students with real activity in the month
    SELECT count(DISTINCT s_id)::integer INTO v_active_students
    FROM (
      SELECT uc.user_id AS s_id FROM public.user_courses uc
        JOIN public.users u ON u.id = uc.user_id
        WHERE u.deleted_at IS NULL AND u.role = 'student' AND lower(u.email) NOT LIKE '%test%'
          AND uc.status <> 'removed'
          AND COALESCE(uc.enrolled_at, uc.created_at) >= v_start
          AND COALESCE(uc.enrolled_at, uc.created_at) < v_end
      UNION
      SELECT qa.student_id AS s_id FROM public.student_quiz_attempts qa
        JOIN public.users u ON u.id = qa.student_id
        WHERE u.deleted_at IS NULL AND lower(u.email) NOT LIKE '%test%'
          AND COALESCE(qa.submitted_at, qa.created_at) >= v_start
          AND COALESCE(qa.submitted_at, qa.created_at) < v_end
      UNION
      SELECT ts.student_id AS s_id FROM public.task_submissions ts
        JOIN public.users u ON u.id = ts.student_id
        WHERE u.deleted_at IS NULL AND lower(u.email) NOT LIKE '%test%'
          AND COALESCE(ts.submitted_at, ts.created_at) >= v_start
          AND COALESCE(ts.submitted_at, ts.created_at) < v_end
      UNION
      SELECT scp.student_id AS s_id FROM public.student_course_progress scp
        JOIN public.users u ON u.id = scp.student_id
        WHERE u.deleted_at IS NULL AND lower(u.email) NOT LIKE '%test%'
          AND scp.updated_at >= v_start AND scp.updated_at < v_end
      UNION
      SELECT u.id AS s_id FROM public.users u
        WHERE u.deleted_at IS NULL AND u.role = 'student' AND lower(u.email) NOT LIKE '%test%'
          AND u.last_active_date >= v_start::date AND u.last_active_date < v_end::date
    ) active_s;

    -- Active mentors: distinct mentors assigned to active batches, courses, or reviewing/announcing in month
    SELECT count(DISTINCT m_id)::integer INTO v_active_mentors
    FROM (
      SELECT b.mentor_id AS m_id FROM public.batches b
        WHERE b.deleted_at IS NULL AND b.mentor_id IS NOT NULL
          AND b.created_at < v_end AND b.status = 'active'
      UNION
      SELECT a.author_id AS m_id FROM public.announcements a
        JOIN public.users u ON u.id = a.author_id
        WHERE a.deleted_at IS NULL AND u.role = 'mentor'
          AND COALESCE(a.published_at, a.created_at) >= v_start
          AND COALESCE(a.published_at, a.created_at) < v_end
      UNION
      SELECT ts.reviewed_by AS m_id FROM public.task_submissions ts
        WHERE ts.reviewed_by IS NOT NULL
          AND ts.reviewed_at >= v_start AND ts.reviewed_at < v_end
    ) active_m;

    SELECT count(*)::integer INTO v_new_batches
    FROM public.batches b
    WHERE b.deleted_at IS NULL AND b.created_at >= v_start AND b.created_at < v_end;

    SELECT count(*)::integer INTO v_active_batches
    FROM public.batches b
    WHERE b.deleted_at IS NULL AND b.status = 'active' AND b.created_at < v_end;

    SELECT count(*)::integer INTO v_new_courses
    FROM public.courses c
    WHERE c.deleted_at IS NULL AND c.created_at >= v_start AND c.created_at < v_end;

    SELECT count(*)::integer INTO v_total_courses
    FROM public.courses c
    WHERE c.deleted_at IS NULL AND c.status = 'active' AND c.created_at < v_end;

    SELECT count(*)::integer INTO v_course_enrollments
    FROM public.user_courses uc
    JOIN public.users u ON u.id = uc.user_id
    WHERE u.deleted_at IS NULL AND lower(u.email) NOT LIKE '%test%'
      AND uc.status <> 'removed'
      AND COALESCE(uc.enrolled_at, uc.created_at) >= v_start
      AND COALESCE(uc.enrolled_at, uc.created_at) < v_end;

    SELECT c.title, count(*)::integer
    INTO v_top_course_title, v_top_course_enrollments
    FROM public.user_courses uc
    JOIN public.courses c ON c.id = uc.course_id
    JOIN public.users u ON u.id = uc.user_id
    WHERE u.deleted_at IS NULL AND lower(u.email) NOT LIKE '%test%'
      AND c.deleted_at IS NULL AND uc.status <> 'removed'
      AND COALESCE(uc.enrolled_at, uc.created_at) >= v_start
      AND COALESCE(uc.enrolled_at, uc.created_at) < v_end
    GROUP BY c.id, c.title
    ORDER BY count(*) DESC, c.title ASC
    LIMIT 1;

    SELECT COALESCE(sum(jsonb_array_length(COALESCE(scp.completed_lessons, '[]'::jsonb))), 0)::integer,
           COALESCE(sum(jsonb_array_length(COALESCE(scp.completed_modules, '[]'::jsonb))), 0)::integer
    INTO v_lessons_completed, v_modules_completed
    FROM public.student_course_progress scp
    JOIN public.users u ON u.id = scp.student_id
    WHERE u.deleted_at IS NULL AND lower(u.email) NOT LIKE '%test%'
      AND scp.updated_at >= v_start AND scp.updated_at < v_end;

    SELECT count(*)::integer INTO v_assignments_submitted
    FROM public.task_submissions ts
    JOIN public.users u ON u.id = ts.student_id
    WHERE u.deleted_at IS NULL AND lower(u.email) NOT LIKE '%test%'
      AND COALESCE(ts.submitted_at, ts.created_at) >= v_start
      AND COALESCE(ts.submitted_at, ts.created_at) < v_end;

    SELECT count(*)::integer INTO v_quizzes_attempted
    FROM public.student_quiz_attempts qa
    JOIN public.users u ON u.id = qa.student_id
    WHERE u.deleted_at IS NULL AND lower(u.email) NOT LIKE '%test%'
      AND COALESCE(qa.submitted_at, qa.created_at) >= v_start
      AND COALESCE(qa.submitted_at, qa.created_at) < v_end;

    SELECT count(*)::integer INTO v_announcements_published
    FROM public.announcements a
    WHERE a.deleted_at IS NULL
      AND COALESCE(a.published_at, a.created_at) >= v_start
      AND COALESCE(a.published_at, a.created_at) < v_end;

    SELECT count(*)::integer INTO v_milestones
    FROM public.student_quiz_attempts qa
    JOIN public.users u ON u.id = qa.student_id
    WHERE u.deleted_at IS NULL AND lower(u.email) NOT LIKE '%test%'
      AND qa.passed = true
      AND COALESCE(qa.submitted_at, qa.created_at) >= v_start
      AND COALESCE(qa.submitted_at, qa.created_at) < v_end;

    v_months := v_months || jsonb_build_array(jsonb_build_object(
      'monthIndex', v_m,
      'newRegistrations', v_new_regs,
      'activeStudents', v_active_students,
      'activeMentors', v_active_mentors,
      'newBatches', v_new_batches,
      'activeBatches', v_active_batches,
      'topCourseTitle', v_top_course_title,
      'topCourseEnrollments', COALESCE(v_top_course_enrollments, 0),
      'courseEnrollments', v_course_enrollments,
      'newCoursesLaunched', v_new_courses,
      'totalCoursesAvailable', v_total_courses,
      'sessionsConducted', NULL,
      'sessionsCompleted', NULL,
      'mentorshipActivities', NULL,
      'learningHours', NULL,
      'lessonsCompleted', v_lessons_completed,
      'modulesCompleted', v_modules_completed,
      'assignmentsSubmitted', v_assignments_submitted,
      'quizzesAttempted', v_quizzes_attempted,
      'certificatesIssued', NULL,
      'badgesAwarded', NULL,
      'announcementsPublished', v_announcements_published,
      'milestonesCount', v_milestones
    ));
  END LOOP;

  RETURN jsonb_build_object(
    'year', 2026,
    'source', 'supabase_rpc',
    'months', v_months
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.jenovate_wrapped_2026() TO anon, authenticated;
