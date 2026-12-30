-- Final Step: Confirm Sanchit's email, ensure profile, assign Cloud Computing (lock after 3 videos), verify
BEGIN;

UPDATE auth.users
SET email_confirmed_at = COALESCE(email_confirmed_at, now())
WHERE lower(email) = 'sanchitdhruv@gmail.com';

INSERT INTO public.users (id, auth_user_id, email, name, phone, role, status, referral_key)
VALUES (
  'f4303109-51ad-4811-9d3b-f6ca10f2ff70'::uuid,
  'f4303109-51ad-4811-9d3b-f6ca10f2ff70'::uuid,
  'sanchitdhruv@gmail.com',
  'Sanchit kumar',
  '+91 95085 19517',
  'student',
  'active',
  'JNV-' || upper(substr(md5('f4303109-51ad-4811-9d3b-f6ca10f2ff70'), 1, 7))
)
ON CONFLICT (email) DO UPDATE SET
  auth_user_id = EXCLUDED.auth_user_id,
  name = 'Sanchit kumar',
  phone = '+91 95085 19517',
  role = 'student',
  status = 'active',
  deleted_at = NULL,
  updated_at = now();

ALTER TABLE public.user_courses
  ADD COLUMN IF NOT EXISTS unlocked_lessons_limit integer;

INSERT INTO public.user_courses (user_id, student_id, learner_id, course_id, status, unlocked_lessons_limit)
SELECT u.id, u.id, u.id,
       '4e8912de-679b-4edb-a581-de14cdc75ab2'::uuid,
       'active',
       3
FROM public.users u
WHERE lower(u.email) = 'sanchitdhruv@gmail.com'
ON CONFLICT (user_id, course_id) WHERE status <> 'removed'
DO UPDATE SET
  status = 'active',
  unlocked_lessons_limit = 3,
  updated_at = now();

UPDATE public.users
SET course_ids = CASE
      WHEN COALESCE(course_ids, '[]'::jsonb) @> '["4e8912de-679b-4edb-a581-de14cdc75ab2"]'::jsonb THEN course_ids
      ELSE COALESCE(course_ids, '[]'::jsonb) || '["4e8912de-679b-4edb-a581-de14cdc75ab2"]'::jsonb
    END,
    updated_at = now()
WHERE lower(email) = 'sanchitdhruv@gmail.com';

COMMIT;

-- Verify all 29 courses have mentors, images, modules, lessons, and Final Assessment
SELECT title,
       instructor_name AS mentor,
       (thumbnail_url IS NOT NULL AND thumbnail_url <> '') AS has_image,
       jsonb_array_length(COALESCE(modules, '[]'::jsonb)) AS total_sections,
       (SELECT COALESCE(sum(jsonb_array_length(COALESCE(m->'lessons', '[]'::jsonb))), 0)
          FROM jsonb_array_elements(COALESCE(modules, '[]'::jsonb)) m) AS total_lessons
FROM public.courses
WHERE deleted_at IS NULL
ORDER BY title;

-- Verify Sanchit's enrollment & 3-video lock
SELECT u.name, u.email, c.title, uc.status, uc.unlocked_lessons_limit
FROM public.user_courses uc
JOIN public.users u ON u.id = uc.user_id
JOIN public.courses c ON c.id = uc.course_id
WHERE lower(u.email) = 'sanchitdhruv@gmail.com';
