-- Enforce one stable customer workspace per authenticated account.
-- Repeated calls return the existing workspace and do not create a second trial.

CREATE UNIQUE INDEX IF NOT EXISTS organizations_one_workspace_per_owner_uidx
ON public.organizations (owner_user_id);

CREATE OR REPLACE FUNCTION public.create_customer_workspace_with_trial(
  p_name text,
  p_country text,
  p_industry text,
  p_language text DEFAULT 'ar'::text
)
RETURNS public.organizations
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_org public.organizations;
  v_trial_plan uuid;
  v_customer_id uuid;
  v_full_name text;
  v_email text;
  v_phone text;
  v_now timestamptz := now();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'authentication_required';
  END IF;

  IF NOT private.has_verified_auth_session() THEN
    RAISE EXCEPTION 'two_step_verification_required';
  END IF;

  IF EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = v_uid AND p.role = 'admin') THEN
    RAISE EXCEPTION 'owner_account_cannot_create_customer_workspace';
  END IF;

  IF length(btrim(coalesce(p_name, ''))) < 2 OR length(p_name) > 160 THEN
    RAISE EXCEPTION 'invalid_organization_name';
  END IF;
  IF length(btrim(coalesce(p_country, ''))) < 2 OR length(p_country) > 80 THEN
    RAISE EXCEPTION 'invalid_country';
  END IF;
  IF length(btrim(coalesce(p_industry, ''))) < 2 OR length(p_industry) > 80 THEN
    RAISE EXCEPTION 'invalid_industry';
  END IF;
  IF coalesce(p_language, 'ar') NOT IN ('ar', 'en') THEN
    RAISE EXCEPTION 'invalid_language';
  END IF;

  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_uid::text, 0));

  SELECT *
  INTO v_org
  FROM public.organizations
  WHERE owner_user_id = v_uid
  LIMIT 1;

  IF FOUND THEN
    RETURN v_org;
  END IF;

  SELECT id
  INTO v_trial_plan
  FROM public.plans
  WHERE name = 'Free Trial 24h'
    AND is_active = true
  LIMIT 1;

  IF v_trial_plan IS NULL THEN
    RAISE EXCEPTION 'trial_plan_unavailable';
  END IF;

  SELECT
    coalesce(nullif(p.full_name, ''), nullif(u.email, ''), p_name),
    u.email,
    nullif(u.phone, '')
  INTO v_full_name, v_email, v_phone
  FROM public.profiles p
  JOIN auth.users u ON u.id = p.id
  WHERE p.id = v_uid;

  INSERT INTO public.customers(auth_user_id, full_name, email, phone, country)
  VALUES (v_uid, coalesce(v_full_name, p_name), v_email, v_phone, btrim(p_country))
  ON CONFLICT (auth_user_id)
  DO UPDATE SET
    email = coalesce(public.customers.email, excluded.email),
    phone = coalesce(public.customers.phone, excluded.phone),
    country = coalesce(public.customers.country, excluded.country),
    updated_at = now()
  RETURNING id INTO v_customer_id;

  INSERT INTO public.organizations(name, country, industry, language, owner_user_id, status)
  VALUES (btrim(p_name), btrim(p_country), btrim(p_industry), coalesce(p_language, 'ar'), v_uid, 'active')
  RETURNING * INTO v_org;

  INSERT INTO public.members(org_id, user_id, role)
  VALUES (v_org.id, v_uid, 'customer_admin');

  INSERT INTO public.subscriptions(
    customer_id, org_id, plan_id, status, start_date, end_date,
    price, currency, current_period_end, trial_started_at, trial_expires_at
  )
  VALUES (
    v_customer_id, v_org.id, v_trial_plan, 'active', current_date,
    (v_now + interval '24 hours')::date, 0, 'USD',
    v_now + interval '24 hours', v_now, v_now + interval '24 hours'
  );

  RETURN v_org;
END;
$function$;

REVOKE ALL ON FUNCTION public.create_customer_workspace_with_trial(text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_customer_workspace_with_trial(text, text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_customer_workspace_with_trial(text, text, text, text) TO service_role;
