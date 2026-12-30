-- ============================================================================
-- Jenovate LMS: Coupon & Discount Management Module Migration
-- Date: 2026-12-26
-- Description:
--   Creates coupons, coupon_products, coupon_reservations, coupon_redemptions,
--   coupon_audit_logs, and webhook_events with RLS, indexes, FK constraints,
--   and atomic row-locking RPCs. Reuses existing lms_course_orders / payments.
-- ============================================================================

-- 1. Extend existing orders & payments tables safely (non-breaking additive columns + Launchpad NULL course_id)
ALTER TABLE public.lms_course_orders
  ALTER COLUMN course_id DROP NOT NULL;

ALTER TABLE public.lms_course_payments
  ALTER COLUMN course_id DROP NOT NULL;

ALTER TABLE public.lms_course_orders
  ADD COLUMN IF NOT EXISTS product_type text NOT NULL DEFAULT 'course' CHECK (product_type IN ('course', 'launchpad')),
  ADD COLUMN IF NOT EXISTS product_ref text,
  ADD COLUMN IF NOT EXISTS original_amount numeric(10, 2),
  ADD COLUMN IF NOT EXISTS discount_amount numeric(10, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS refunded_amount numeric(10, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS coupon_id uuid,
  ADD COLUMN IF NOT EXISTS coupon_code text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'lms_course_orders_product_ref_check'
  ) THEN
    ALTER TABLE public.lms_course_orders
      ADD CONSTRAINT lms_course_orders_product_ref_check CHECK (
        (product_type = 'course' AND course_id IS NOT NULL)
        OR (product_type = 'launchpad' AND product_ref IS NOT NULL)
      );
  END IF;
END $$;

UPDATE public.lms_course_orders
SET original_amount = amount
WHERE original_amount IS NULL;

-- 2. Coupons master table (Percentage-only discounts)
CREATE TABLE IF NOT EXISTS public.coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL,
  title text NOT NULL,
  description text,
  discount_type text NOT NULL DEFAULT 'percentage' CHECK (discount_type = 'percentage'),
  discount_percent numeric(5, 2) NOT NULL CHECK (discount_percent > 0 AND discount_percent <= 100),
  max_discount_amount numeric(10, 2) CHECK (max_discount_amount IS NULL OR max_discount_amount > 0),
  min_purchase_amount numeric(10, 2) NOT NULL DEFAULT 0 CHECK (min_purchase_amount >= 0),
  starts_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  global_usage_limit integer CHECK (global_usage_limit IS NULL OR global_usage_limit > 0),
  per_user_usage_limit integer NOT NULL DEFAULT 1 CHECK (per_user_usage_limit > 0),
  applies_to text NOT NULL DEFAULT 'all' CHECK (applies_to IN ('all', 'courses', 'launchpad', 'specific')),
  first_time_only boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  used_count integer NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  reserved_count integer NOT NULL DEFAULT 0 CHECK (reserved_count >= 0),
  created_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT coupons_valid_date_window CHECK (expires_at IS NULL OR expires_at > starts_at)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_coupons_code_upper ON public.coupons (upper(code));
CREATE INDEX IF NOT EXISTS idx_coupons_active_dates ON public.coupons (is_active, starts_at, expires_at);

-- Add FK on lms_course_orders once coupons exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'lms_course_orders_coupon_id_fkey'
  ) THEN
    ALTER TABLE public.lms_course_orders
      ADD CONSTRAINT lms_course_orders_coupon_id_fkey
      FOREIGN KEY (coupon_id) REFERENCES public.coupons(id) ON DELETE SET NULL;
  END IF;
END $$;

-- 3. Product-specific coupon eligibility
CREATE TABLE IF NOT EXISTS public.coupon_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id uuid NOT NULL REFERENCES public.coupons(id) ON DELETE CASCADE,
  product_type text NOT NULL CHECK (product_type IN ('course', 'launchpad')),
  product_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (coupon_id, product_type, product_id)
);

CREATE INDEX IF NOT EXISTS idx_coupon_products_lookup ON public.coupon_products (coupon_id, product_type, product_id);

-- 4. Coupon reservations (hold quota during checkout to prevent over-redemption)
CREATE TABLE IF NOT EXISTS public.coupon_reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id uuid NOT NULL REFERENCES public.coupons(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  order_id uuid NOT NULL UNIQUE REFERENCES public.lms_course_orders(id) ON DELETE CASCADE,
  product_type text NOT NULL CHECK (product_type IN ('course', 'launchpad')),
  product_id text NOT NULL,
  original_amount numeric(10, 2) NOT NULL CHECK (original_amount >= 0),
  discount_amount numeric(10, 2) NOT NULL CHECK (discount_amount >= 0),
  final_amount numeric(10, 2) NOT NULL CHECK (final_amount >= 0),
  status text NOT NULL DEFAULT 'reserved' CHECK (status IN ('reserved', 'redeemed', 'released', 'expired')),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '20 minutes'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_coupon_reservations_coupon_status ON public.coupon_reservations (coupon_id, status, expires_at);
CREATE INDEX IF NOT EXISTS idx_coupon_reservations_user ON public.coupon_reservations (user_id, coupon_id, status);

-- 5. Finalized coupon redemptions (written strictly after verified payment)
CREATE TABLE IF NOT EXISTS public.coupon_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id uuid NOT NULL REFERENCES public.coupons(id) ON DELETE RESTRICT,
  reservation_id uuid UNIQUE REFERENCES public.coupon_reservations(id) ON DELETE SET NULL,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  order_id uuid NOT NULL UNIQUE REFERENCES public.lms_course_orders(id) ON DELETE RESTRICT,
  provider_payment_id text,
  product_type text NOT NULL CHECK (product_type IN ('course', 'launchpad')),
  product_id text NOT NULL,
  original_amount numeric(10, 2) NOT NULL CHECK (original_amount >= 0),
  discount_percent numeric(5, 2) NOT NULL,
  discount_amount numeric(10, 2) NOT NULL CHECK (discount_amount >= 0),
  final_amount numeric(10, 2) NOT NULL CHECK (final_amount >= 0),
  status text NOT NULL DEFAULT 'redeemed' CHECK (status IN ('redeemed', 'reversed')),
  reversed_at timestamptz,
  reversal_reason text,
  redeemed_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_coupon_redemptions_coupon ON public.coupon_redemptions (coupon_id, status, redeemed_at DESC);
CREATE INDEX IF NOT EXISTS idx_coupon_redemptions_user ON public.coupon_redemptions (user_id, coupon_id, status);

-- 6. Admin audit logs
CREATE TABLE IF NOT EXISTS public.coupon_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id uuid REFERENCES public.coupons(id) ON DELETE SET NULL,
  actor_user_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  action text NOT NULL,
  previous_state jsonb,
  new_state jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_coupon_audit_logs_coupon ON public.coupon_audit_logs (coupon_id, created_at DESC);

-- 7. Payment webhook idempotency log
CREATE TABLE IF NOT EXISTS public.webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL DEFAULT 'cashfree',
  event_id text NOT NULL,
  event_type text NOT NULL,
  provider_order_id text,
  payload jsonb,
  processed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, event_id)
);

-- ============================================================================
-- 8. ROW LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS coupons_admin_all ON public.coupons;
CREATE POLICY coupons_admin_all ON public.coupons FOR ALL TO authenticated
  USING (public.lms_current_user_role() = 'admin')
  WITH CHECK (public.lms_current_user_role() = 'admin');

DROP POLICY IF EXISTS coupon_products_admin_all ON public.coupon_products;
CREATE POLICY coupon_products_admin_all ON public.coupon_products FOR ALL TO authenticated
  USING (public.lms_current_user_role() = 'admin')
  WITH CHECK (public.lms_current_user_role() = 'admin');

DROP POLICY IF EXISTS coupon_reservations_own_or_admin ON public.coupon_reservations;
CREATE POLICY coupon_reservations_own_or_admin ON public.coupon_reservations FOR SELECT TO authenticated
  USING (user_id = public.lms_current_user_id() OR public.lms_current_user_role() = 'admin');

DROP POLICY IF EXISTS coupon_redemptions_own_or_admin ON public.coupon_redemptions;
CREATE POLICY coupon_redemptions_own_or_admin ON public.coupon_redemptions FOR SELECT TO authenticated
  USING (user_id = public.lms_current_user_id() OR public.lms_current_user_role() = 'admin');

DROP POLICY IF EXISTS coupon_audit_logs_admin_read ON public.coupon_audit_logs;
CREATE POLICY coupon_audit_logs_admin_read ON public.coupon_audit_logs FOR SELECT TO authenticated
  USING (public.lms_current_user_role() = 'admin');

-- webhook_events intentionally has NO client policies (service_role only)

-- ============================================================================
-- 9. ATOMIC TRANSACTIONAL RPCs (service_role ONLY)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.coupon_release_expired_reservations()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_released integer := 0;
BEGIN
  WITH expired AS (
    UPDATE public.coupon_reservations
    SET status = 'expired', updated_at = now()
    WHERE status = 'reserved' AND expires_at < now()
    RETURNING coupon_id
  ),
  counts AS (
    SELECT coupon_id, count(*)::integer AS cnt FROM expired GROUP BY coupon_id
  )
  UPDATE public.coupons c
  SET reserved_count = GREATEST(0, c.reserved_count - counts.cnt),
      updated_at = now()
  FROM counts
  WHERE c.id = counts.coupon_id;

  GET DIAGNOSTICS v_released = ROW_COUNT;
  RETURN v_released;
END;
$$;

CREATE OR REPLACE FUNCTION public.coupon_reserve_for_order(
  p_coupon_code text,
  p_user_id uuid,
  p_order_id uuid,
  p_product_type text,
  p_product_id text,
  p_original_amount numeric
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_coupon public.coupons%ROWTYPE;
  v_user_uses integer;
  v_prior_orders integer;
  v_eligible boolean;
  v_raw_discount numeric;
  v_discount numeric;
  v_final numeric;
  v_reservation public.coupon_reservations%ROWTYPE;
BEGIN
  -- Release stale holds first
  PERFORM public.coupon_release_expired_reservations();

  -- Lock coupon row to prevent concurrent over-redemption
  SELECT * INTO v_coupon
  FROM public.coupons
  WHERE upper(code) = upper(trim(p_coupon_code))
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid coupon code.';
  END IF;
  IF NOT v_coupon.is_active THEN
    RAISE EXCEPTION 'This coupon is currently disabled.';
  END IF;
  IF now() < v_coupon.starts_at THEN
    RAISE EXCEPTION 'This coupon is not active yet.';
  END IF;
  IF v_coupon.expires_at IS NOT NULL AND now() > v_coupon.expires_at THEN
    RAISE EXCEPTION 'This coupon has expired.';
  END IF;
  IF p_original_amount < v_coupon.min_purchase_amount THEN
    RAISE EXCEPTION 'Minimum purchase amount of ₹% is required for this coupon.', v_coupon.min_purchase_amount;
  END IF;

  -- Product eligibility
  IF v_coupon.applies_to = 'courses' AND p_product_type <> 'course' THEN
    RAISE EXCEPTION 'This coupon is only valid for courses.';
  ELSIF v_coupon.applies_to = 'launchpad' AND p_product_type <> 'launchpad' THEN
    RAISE EXCEPTION 'This coupon is only valid for Launchpad plans.';
  ELSIF v_coupon.applies_to = 'specific' THEN
    SELECT EXISTS (
      SELECT 1 FROM public.coupon_products cp
      WHERE cp.coupon_id = v_coupon.id
        AND cp.product_type = p_product_type
        AND cp.product_id = p_product_id
    ) INTO v_eligible;
    IF NOT v_eligible THEN
      RAISE EXCEPTION 'This coupon is not eligible for the selected product.';
    END IF;
  END IF;

  -- First-time buyer check
  IF v_coupon.first_time_only THEN
    SELECT count(*)::integer INTO v_prior_orders
    FROM public.lms_course_orders
    WHERE user_id = p_user_id AND status IN ('paid', 'success', 'completed');
    IF v_prior_orders > 0 THEN
      RAISE EXCEPTION 'This coupon is valid only for first-time purchases.';
    END IF;
  END IF;

  -- Global usage limit check (redeemed + active reservations)
  IF v_coupon.global_usage_limit IS NOT NULL AND (v_coupon.used_count + v_coupon.reserved_count) >= v_coupon.global_usage_limit THEN
    RAISE EXCEPTION 'This coupon has reached its maximum usage limit.';
  END IF;

  -- Per-user usage limit check
  SELECT count(*)::integer INTO v_user_uses
  FROM (
    SELECT id FROM public.coupon_redemptions
    WHERE coupon_id = v_coupon.id AND user_id = p_user_id AND status = 'redeemed'
    UNION ALL
    SELECT id FROM public.coupon_reservations
    WHERE coupon_id = v_coupon.id AND user_id = p_user_id AND status = 'reserved' AND expires_at >= now()
  ) uses;

  IF v_user_uses >= v_coupon.per_user_usage_limit THEN
    RAISE EXCEPTION 'You have already reached the usage limit for this coupon.';
  END IF;

  -- Percentage discount calculation + optional max cap
  v_raw_discount := round((p_original_amount * v_coupon.discount_percent) / 100.0, 2);
  v_discount := CASE
    WHEN v_coupon.max_discount_amount IS NOT NULL THEN LEAST(v_raw_discount, v_coupon.max_discount_amount)
    ELSE v_raw_discount
  END;
  v_discount := LEAST(v_discount, p_original_amount);
  v_final := GREATEST(0, round(p_original_amount - v_discount, 2));

  INSERT INTO public.coupon_reservations (
    coupon_id, user_id, order_id, product_type, product_id,
    original_amount, discount_amount, final_amount, status, expires_at
  ) VALUES (
    v_coupon.id, p_user_id, p_order_id, p_product_type, p_product_id,
    p_original_amount, v_discount, v_final, 'reserved', now() + interval '20 minutes'
  ) RETURNING * INTO v_reservation;

  UPDATE public.coupons
  SET reserved_count = reserved_count + 1, updated_at = now()
  WHERE id = v_coupon.id;

  RETURN jsonb_build_object(
    'reservation_id', v_reservation.id,
    'coupon_id', v_coupon.id,
    'code', v_coupon.code,
    'discount_percent', v_coupon.discount_percent,
    'original_amount', p_original_amount,
    'discount_amount', v_discount,
    'final_amount', v_final
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.coupon_finalize_redemption(
  p_order_id uuid,
  p_provider_payment_id text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_res public.coupon_reservations%ROWTYPE;
  v_coupon public.coupons%ROWTYPE;
  v_existing public.coupon_redemptions%ROWTYPE;
BEGIN
  -- Idempotency check
  SELECT * INTO v_existing FROM public.coupon_redemptions WHERE order_id = p_order_id;
  IF FOUND THEN
    RETURN jsonb_build_object('already_finalized', true, 'redemption_id', v_existing.id);
  END IF;

  SELECT * INTO v_res FROM public.coupon_reservations WHERE order_id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('finalized', false, 'reason', 'no_reservation');
  END IF;

  SELECT * INTO v_coupon FROM public.coupons WHERE id = v_res.coupon_id FOR UPDATE;

  -- Re-check global usage limit when finalizing an expired hold (prevents over-redemption)
  IF v_res.status <> 'reserved'
     AND v_coupon.global_usage_limit IS NOT NULL
     AND v_coupon.used_count >= v_coupon.global_usage_limit THEN
    RETURN jsonb_build_object('finalized', false, 'reason', 'usage_limit_exceeded_after_expiry');
  END IF;

  UPDATE public.coupon_reservations
  SET status = 'redeemed', updated_at = now()
  WHERE id = v_res.id;

  INSERT INTO public.coupon_redemptions (
    coupon_id, reservation_id, user_id, order_id, provider_payment_id,
    product_type, product_id, original_amount, discount_percent,
    discount_amount, final_amount, status
  ) VALUES (
    v_res.coupon_id, v_res.id, v_res.user_id, p_order_id, p_provider_payment_id,
    v_res.product_type, v_res.product_id, v_res.original_amount, v_coupon.discount_percent,
    v_res.discount_amount, v_res.final_amount, 'redeemed'
  ) RETURNING * INTO v_existing;

  UPDATE public.coupons
  SET used_count = used_count + 1,
      reserved_count = GREATEST(0, reserved_count - CASE WHEN v_res.status = 'reserved' THEN 1 ELSE 0 END),
      updated_at = now()
  WHERE id = v_res.coupon_id;

  RETURN jsonb_build_object('finalized', true, 'redemption_id', v_existing.id);
END;
$$;

CREATE OR REPLACE FUNCTION public.coupon_reverse_redemption(
  p_order_id uuid,
  p_reason text DEFAULT 'refund',
  p_actor_user_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_red public.coupon_redemptions%ROWTYPE;
BEGIN
  SELECT * INTO v_red FROM public.coupon_redemptions WHERE order_id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    -- Also release active reservation if payment failed before capture
    UPDATE public.coupon_reservations
    SET status = 'released', updated_at = now()
    WHERE order_id = p_order_id AND status = 'reserved';
    RETURN jsonb_build_object('reversed', false, 'reason', 'no_redemption');
  END IF;

  IF v_red.status = 'reversed' THEN
    RETURN jsonb_build_object('reversed', false, 'reason', 'already_reversed');
  END IF;

  UPDATE public.coupon_redemptions
  SET status = 'reversed', reversed_at = now(), reversal_reason = p_reason
  WHERE id = v_red.id;

  UPDATE public.coupons
  SET used_count = GREATEST(0, used_count - 1), updated_at = now()
  WHERE id = v_red.coupon_id;

  INSERT INTO public.coupon_audit_logs (coupon_id, actor_user_id, action, previous_state, new_state)
  VALUES (v_red.coupon_id, p_actor_user_id, 'redemption_reversed', to_jsonb(v_red), jsonb_build_object('status', 'reversed', 'reason', p_reason));

  RETURN jsonb_build_object('reversed', true, 'redemption_id', v_red.id);
END;
$$;

-- Revoke public/anon execution on transactional RPCs (Edge Functions call via service_role)
REVOKE EXECUTE ON FUNCTION public.coupon_release_expired_reservations() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.coupon_reserve_for_order(text, uuid, uuid, text, text, numeric) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.coupon_finalize_redemption(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.coupon_reverse_redemption(uuid, text, uuid) FROM PUBLIC, anon, authenticated;
