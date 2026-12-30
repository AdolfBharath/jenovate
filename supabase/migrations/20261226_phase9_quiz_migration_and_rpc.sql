-- ============================================================================
-- Jenovate LMS: Phase 9 — Quiz Answer-Key Migration & Safe Admin Enrollment
-- Date: 2026-12-26
-- IMPORTANT: DO NOT RUN AUTOMATICALLY. Review and apply on staging first.
--   Requires 20261226_security_rls_and_modules.sql to be applied first.
-- ============================================================================

-- --------------------------------------------------------------------------
-- 1. BACKFILL course_quiz_answer_keys & STRIP ANSWERS FROM courses.modules
-- --------------------------------------------------------------------------
DO $$
DECLARE
  v_course record;
  v_modules jsonb;
  v_new_modules jsonb;
  v_mod jsonb;
  v_mod_idx integer;
  v_mod_id text;
  v_quiz jsonb;
  v_questions jsonb;
  v_new_questions jsonb;
  v_q jsonb;
  v_q_idx integer;
  v_q_id text;
  v_raw_ans text;
  v_correct_idx integer;
  v_marks numeric(10, 2);
  v_pass_mark numeric(10, 2);
  v_opts jsonb;
  v_opt_idx integer;
BEGIN
  FOR v_course IN
    SELECT id, modules
    FROM public.courses
    WHERE jsonb_typeof(modules) = 'array'
  LOOP
    v_modules := v_course.modules;
    v_new_modules := '[]'::jsonb;

    FOR v_mod_idx IN 0 .. jsonb_array_length(v_modules) - 1 LOOP
      v_mod := v_modules -> v_mod_idx;
      v_mod_id := COALESCE(NULLIF(trim(v_mod ->> 'id'), ''), 'mod_' || v_mod_idx::text);
      v_quiz := v_mod -> 'quiz';

      IF v_quiz IS NOT NULL AND jsonb_typeof(v_quiz -> 'questions') = 'array' THEN
        v_questions := v_quiz -> 'questions';
        v_new_questions := '[]'::jsonb;
        v_pass_mark := LEAST(100, GREATEST(0, COALESCE(
          NULLIF(v_quiz ->> 'pass_mark', '')::numeric,
          CASE
            WHEN NULLIF(v_quiz ->> 'total_marks', '')::numeric > 0 AND NULLIF(v_quiz ->> 'pass_marks', '')::numeric IS NOT NULL
              THEN round((NULLIF(v_quiz ->> 'pass_marks', '')::numeric / NULLIF(v_quiz ->> 'total_marks', '')::numeric) * 100, 2)
            ELSE NULL
          END,
          60
        )));

        FOR v_q_idx IN 0 .. jsonb_array_length(v_questions) - 1 LOOP
          v_q := v_questions -> v_q_idx;
          v_q_id := COALESCE(NULLIF(trim(v_q ->> 'id'), ''), 'q_' || v_mod_idx::text || '_' || v_q_idx::text);
          v_marks := GREATEST(1, COALESCE(NULLIF(v_q ->> 'marks', '')::numeric, 1));
          v_correct_idx := NULL;

          IF NULLIF(v_q ->> 'correctIndex', '') ~ '^[0-9]+$' THEN
            v_correct_idx := (v_q ->> 'correctIndex')::integer;
          ELSIF NULLIF(v_q ->> 'correct_index', '') ~ '^[0-9]+$' THEN
            v_correct_idx := (v_q ->> 'correct_index')::integer;
          ELSIF NULLIF(v_q ->> 'correctOption', '') ~ '^[0-9]+$' THEN
            v_correct_idx := (v_q ->> 'correctOption')::integer;
          ELSIF NULLIF(trim(v_q ->> 'answer'), '') IS NOT NULL THEN
            v_raw_ans := upper(trim(v_q ->> 'answer'));
            IF v_raw_ans IN ('A', 'B', 'C', 'D') THEN
              v_correct_idx := ascii(v_raw_ans) - ascii('A');
            ELSE
              v_opts := COALESCE(v_q -> 'options', '[]'::jsonb);
              IF jsonb_typeof(v_opts) = 'array' THEN
                FOR v_opt_idx IN 0 .. jsonb_array_length(v_opts) - 1 LOOP
                  IF lower(trim(v_opts ->> v_opt_idx)) = lower(trim(v_q ->> 'answer')) THEN
                    v_correct_idx := v_opt_idx;
                    EXIT;
                  END IF;
                END LOOP;
              END IF;
            END IF;
          END IF;

          IF v_correct_idx IS NOT NULL THEN
            INSERT INTO public.course_quiz_answer_keys (
              course_id, module_id, question_id, correct_index, marks, pass_mark, updated_at
            ) VALUES (
              v_course.id, v_mod_id, v_q_id, v_correct_idx, v_marks, v_pass_mark, now()
            )
            ON CONFLICT (course_id, module_id, question_id) DO NOTHING;
          END IF;

          -- Strip all answer fields from student-readable course JSONB
          v_q := (v_q - 'correctIndex' - 'correct_index' - 'correctOption' - 'answer')
            || jsonb_build_object('id', v_q_id);
          v_new_questions := v_new_questions || jsonb_build_array(v_q);
        END LOOP;

        v_mod := jsonb_set(
          v_mod || jsonb_build_object('id', v_mod_id),
          '{quiz,questions}',
          v_new_questions,
          true
        );
      ELSE
        v_mod := v_mod || jsonb_build_object('id', v_mod_id);
      END IF;

      v_new_modules := v_new_modules || jsonb_build_array(v_mod);
    END LOOP;

    UPDATE public.courses
    SET modules = v_new_modules, updated_at = now()
    WHERE id = v_course.id
      AND modules IS DISTINCT FROM v_new_modules;
  END LOOP;
END $$;

-- --------------------------------------------------------------------------
-- 2. UPDATE lms_grade_module_quiz TO ALSO UPDATE PROGRESS SERVER-SIDE
-- --------------------------------------------------------------------------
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

  -- Record progress server-side so students cannot spoof quiz completion
  INSERT INTO public.student_course_progress (student_id, course_id, quiz_completed, quiz_score, updated_at)
  VALUES (v_uid, p_course_id, v_passed, round(v_pct)::integer, now())
  ON CONFLICT (student_id, course_id) DO UPDATE
    SET quiz_completed = student_course_progress.quiz_completed OR EXCLUDED.quiz_completed,
        quiz_score = GREATEST(COALESCE(student_course_progress.quiz_score, 0), EXCLUDED.quiz_score),
        updated_at = now();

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

-- --------------------------------------------------------------------------
-- 3. ADMIN WRAPPER OVER CONCURRENCY-SAFE lms_safe_enroll_student
-- --------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.lms_admin_enroll_student(
  p_user_id uuid,
  p_course_id uuid,
  p_batch_id uuid DEFAULT NULL
)
RETURNS public.user_courses
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.lms_current_user_role() <> 'admin' THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  RETURN public.lms_safe_enroll_student(p_user_id, p_course_id, p_batch_id);
END;
$$;

-- Keep legacy lms_enroll_student safe by delegating to lms_safe_enroll_student
CREATE OR REPLACE FUNCTION public.lms_enroll_student(target_user_id uuid, target_course_id uuid)
RETURNS public.user_courses
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.lms_current_user_role() <> 'admin' THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  RETURN public.lms_safe_enroll_student(target_user_id, target_course_id, NULL);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.lms_admin_enroll_student(uuid, uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.lms_admin_enroll_student(uuid, uuid, uuid) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.lms_enroll_student(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.lms_enroll_student(uuid, uuid) TO authenticated;
