-- Set all active courses to INR 8,999 and remove the empty old "Full Stack development" course
BEGIN;

-- 1. Set price = 8999 for all active courses
UPDATE public.courses
SET price = 8999,
    updated_at = now()
WHERE deleted_at IS NULL;

-- 2. Soft-delete the old empty "Full Stack development" course (0 modules)
UPDATE public.courses
SET status = 'archived',
    deleted_at = now(),
    updated_at = now()
WHERE lower(trim(title)) = 'full stack development'
  AND jsonb_array_length(COALESCE(modules, '[]'::jsonb)) = 0;

-- Optional: uncomment the lines below ONLY if you also want to remove "Full-Stack Web Development" (with modules)
-- UPDATE public.courses
-- SET status = 'archived',
--     deleted_at = now(),
--     updated_at = now()
-- WHERE id = '64196d35-ed32-4573-8437-7de2f3d10d2b';

COMMIT;

-- Verify prices & remaining courses
SELECT title, price, status, jsonb_array_length(COALESCE(modules, '[]'::jsonb)) AS sections
FROM public.courses
WHERE deleted_at IS NULL
ORDER BY title;
