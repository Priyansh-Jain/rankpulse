-- Migration: 016_plan_enforcement_and_sync
-- Description: Adds server-side enforcement of plan limits for monitors and projects,
--              automatic deactivation of excess monitors on plan downgrade,
--              sync of profiles.plan from subscriptions changes,
--              and rate limiting columns on api_keys.

BEGIN;

-- ============================================================================
-- SECTION 1: Server-side monitor limit enforcement
-- ============================================================================

CREATE OR REPLACE FUNCTION check_monitor_limit()
RETURNS TRIGGER AS $$
DECLARE
  v_user_id uuid;
  v_keyword_limit integer;
  v_keywords_used bigint;
BEGIN
  -- Get the owning user
  SELECT p.user_id INTO v_user_id
  FROM public.projects p WHERE p.id = NEW.project_id;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Project not found';
  END IF;

  -- Get the user's keyword limit from their plan
  SELECT COALESCE(sp.keyword_limit, 10) INTO v_keyword_limit
  FROM public.profiles pr
  LEFT JOIN public.subscriptions s ON s.user_id = pr.id AND s.status = 'active'
  LEFT JOIN public.subscription_plans sp ON sp.name = COALESCE(s.plan_name, pr.plan)
  WHERE pr.id = v_user_id;

  -- Count current active monitors
  SELECT COUNT(*) INTO v_keywords_used
  FROM public.monitors m
  JOIN public.projects p ON p.id = m.project_id
  WHERE p.user_id = v_user_id;

  IF v_keywords_used >= v_keyword_limit THEN
    RAISE EXCEPTION 'Monitor limit reached (% of % allowed). Upgrade your plan for more keywords.', v_keywords_used, v_keyword_limit;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

DROP TRIGGER IF EXISTS trg_check_monitor_limit ON monitors;
CREATE TRIGGER trg_check_monitor_limit
  BEFORE INSERT ON monitors
  FOR EACH ROW
  EXECUTE FUNCTION check_monitor_limit();

-- ============================================================================
-- SECTION 2: Server-side project limit enforcement
-- ============================================================================

CREATE OR REPLACE FUNCTION check_project_limit()
RETURNS TRIGGER AS $$
DECLARE
  v_project_limit integer;
  v_projects_used bigint;
BEGIN
  -- Get the user's project limit from their plan
  SELECT COALESCE(sp.project_limit, 1) INTO v_project_limit
  FROM public.profiles pr
  LEFT JOIN public.subscriptions s ON s.user_id = pr.id AND s.status = 'active'
  LEFT JOIN public.subscription_plans sp ON sp.name = COALESCE(s.plan_name, pr.plan)
  WHERE pr.id = NEW.user_id;

  -- Count current projects
  SELECT COUNT(*) INTO v_projects_used
  FROM public.projects
  WHERE user_id = NEW.user_id;

  IF v_projects_used >= v_project_limit THEN
    RAISE EXCEPTION 'Project limit reached (% of % allowed). Upgrade your plan for more projects.', v_projects_used, v_project_limit;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

DROP TRIGGER IF EXISTS trg_check_project_limit ON projects;
CREATE TRIGGER trg_check_project_limit
  BEFORE INSERT ON projects
  FOR EACH ROW
  EXECUTE FUNCTION check_project_limit();

-- ============================================================================
-- SECTION 3: Deactivate excess monitors on plan downgrade
-- ============================================================================

CREATE OR REPLACE FUNCTION enforce_plan_limits_on_downgrade()
RETURNS TRIGGER AS $$
DECLARE
  v_new_keyword_limit integer;
  v_active_count bigint;
  v_excess integer;
BEGIN
  -- Only act when plan actually changes
  IF NEW.plan = OLD.plan THEN
    RETURN NEW;
  END IF;

  -- Get new plan's keyword limit
  SELECT COALESCE(sp.keyword_limit, 10) INTO v_new_keyword_limit
  FROM public.subscription_plans sp WHERE sp.name = NEW.plan;

  -- Count active monitors
  SELECT COUNT(*) INTO v_active_count
  FROM public.monitors m
  JOIN public.projects p ON p.id = m.project_id
  WHERE p.user_id = NEW.id AND m.is_active = true;

  v_excess := v_active_count - v_new_keyword_limit;

  -- Deactivate excess monitors (newest first, so oldest data is preserved)
  IF v_excess > 0 THEN
    UPDATE public.monitors SET is_active = false
    WHERE id IN (
      SELECT m.id
      FROM public.monitors m
      JOIN public.projects p ON p.id = m.project_id
      WHERE p.user_id = NEW.id AND m.is_active = true
      ORDER BY m.created_at DESC
      LIMIT v_excess
    );

    -- Notify the user
    INSERT INTO public.alerts (user_id, alert_type, title, message, data)
    VALUES (
      NEW.id,
      'system',
      'Monitors deactivated due to plan change',
      format('Your plan was changed to %s. %s monitors exceeding your new limit of %s have been deactivated.', NEW.plan, v_excess, v_new_keyword_limit),
      jsonb_build_object('deactivated_count', v_excess, 'new_limit', v_new_keyword_limit, 'plan', NEW.plan)
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

DROP TRIGGER IF EXISTS trg_enforce_plan_limits ON profiles;
CREATE TRIGGER trg_enforce_plan_limits
  AFTER UPDATE OF plan ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION enforce_plan_limits_on_downgrade();

-- ============================================================================
-- SECTION 4: Sync profiles.plan from subscriptions
-- ============================================================================

CREATE OR REPLACE FUNCTION sync_profile_plan_from_subscription()
RETURNS TRIGGER AS $$
DECLARE
  v_plan_name text;
BEGIN
  IF TG_OP = 'DELETE' OR NEW.status != 'active' THEN
    -- Check if user has any other active subscription
    SELECT s.plan_name INTO v_plan_name
    FROM public.subscriptions s
    WHERE s.user_id = COALESCE(NEW.user_id, OLD.user_id)
    AND s.status = 'active'
    AND s.id != COALESCE(NEW.id, OLD.id)
    LIMIT 1;

    IF v_plan_name IS NULL THEN
      v_plan_name := 'free';
    END IF;
  ELSE
    v_plan_name := NEW.plan_name;
  END IF;

  UPDATE public.profiles
  SET plan = v_plan_name
  WHERE id = COALESCE(NEW.user_id, OLD.user_id);

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

DROP TRIGGER IF EXISTS trg_sync_profile_plan ON subscriptions;
CREATE TRIGGER trg_sync_profile_plan
  AFTER INSERT OR UPDATE OF status, plan_name OR DELETE ON subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION sync_profile_plan_from_subscription();

-- ============================================================================
-- SECTION 5: Add rate limiting columns to api_keys
-- ============================================================================

ALTER TABLE api_keys ADD COLUMN IF NOT EXISTS request_count integer DEFAULT 0;
ALTER TABLE api_keys ADD COLUMN IF NOT EXISTS rate_limit_reset_at timestamptz;

COMMIT;
