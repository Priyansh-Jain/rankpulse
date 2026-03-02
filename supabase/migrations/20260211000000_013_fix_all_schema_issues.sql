/*
  # Fix all database schema issues

  Migration 013 - Comprehensive schema fixes

  Fixes:
    1.  Enable RLS on unprotected tables (scheduled_job_logs, scheduler_config, subscription_plans)
    2.  Create updated_at trigger function and attach to all tables with updated_at
    3.  Add unique constraint to prevent duplicate monitors
    4.  Add partial unique index to prevent multiple active subscriptions
    5.  Add FK from subscriptions.plan_name to subscription_plans.name
    6.  Add UNIQUE constraint on api_keys.key_hash
    7.  Remove redundant indexes that duplicate UNIQUE constraints
    8.  Add missing performance indexes
    9.  Add NOT NULL constraints where TypeScript types expect non-null
    10. Fix get_monitor_stats() to check authorization
    11. Fix get_user_plan_limits() to only allow checking own plan
    12. Revoke public/authenticated access to get_monitors_due_for_check()
    13. Fix handle_new_user() with collision retry
    14. Add security_invoker to monitor_latest_positions view
*/

BEGIN;

-- ============================================================================
-- 1. Enable RLS on unprotected tables
-- ============================================================================

ALTER TABLE scheduled_job_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE scheduler_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;

-- scheduled_job_logs: no public access (service_role only)
-- No policies means only service_role (which bypasses RLS) can access.

-- scheduler_config: no public access (service_role only)
-- No policies means only service_role (which bypasses RLS) can access.

-- subscription_plans: SELECT for authenticated users (read-only)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'subscription_plans'
    AND policyname = 'Authenticated users can view plans'
  ) THEN
    CREATE POLICY "Authenticated users can view plans"
      ON subscription_plans
      FOR SELECT
      TO authenticated
      USING (true);
  END IF;
END
$$;


-- ============================================================================
-- 2. Create updated_at trigger function and attach to all tables with updated_at
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Attach to: profiles
DROP TRIGGER IF EXISTS trg_profiles_updated_at ON profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Attach to: projects
DROP TRIGGER IF EXISTS trg_projects_updated_at ON projects;
CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Attach to: alert_settings
DROP TRIGGER IF EXISTS trg_alert_settings_updated_at ON alert_settings;
CREATE TRIGGER trg_alert_settings_updated_at
  BEFORE UPDATE ON alert_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Attach to: subscriptions
DROP TRIGGER IF EXISTS trg_subscriptions_updated_at ON subscriptions;
CREATE TRIGGER trg_subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();


-- ============================================================================
-- 3. Add unique constraint to prevent duplicate monitors
-- ============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'uq_monitors_unique_config'
  ) THEN
    ALTER TABLE monitors ADD CONSTRAINT uq_monitors_unique_config
      UNIQUE(project_id, keyword, canonical_url, device, locale, search_engine);
  END IF;
END
$$;


-- ============================================================================
-- 4. Add partial unique index to prevent multiple active subscriptions
-- ============================================================================

CREATE UNIQUE INDEX IF NOT EXISTS idx_one_active_subscription
  ON subscriptions(user_id) WHERE status = 'active';


-- ============================================================================
-- 5. Add FK from subscriptions.plan_name to subscription_plans.name
-- ============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'fk_subscriptions_plan_name'
  ) THEN
    ALTER TABLE subscriptions ADD CONSTRAINT fk_subscriptions_plan_name
      FOREIGN KEY (plan_name) REFERENCES subscription_plans(name);
  END IF;
END
$$;


-- ============================================================================
-- 6. Add UNIQUE constraint on api_keys.key_hash
-- ============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'uq_api_keys_key_hash'
  ) THEN
    ALTER TABLE api_keys ADD CONSTRAINT uq_api_keys_key_hash UNIQUE(key_hash);
  END IF;
END
$$;


-- ============================================================================
-- 7. Remove redundant indexes (that duplicate UNIQUE constraints)
-- ============================================================================

-- idx_projects_hid is redundant because projects.hid already has a UNIQUE constraint
DROP INDEX IF EXISTS idx_projects_hid;

-- idx_monitors_hid is redundant because monitors.hid already has a UNIQUE constraint
DROP INDEX IF EXISTS idx_monitors_hid;

-- idx_alert_settings_monitor is redundant because alert_settings has UNIQUE(monitor_id)
DROP INDEX IF EXISTS idx_alert_settings_monitor;


-- ============================================================================
-- 8. Add missing performance indexes
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_monitors_keyword ON monitors(keyword);

CREATE INDEX IF NOT EXISTS idx_monitors_due_check
  ON monitors(last_check_at ASC NULLS FIRST) WHERE is_active = true;


-- ============================================================================
-- 9. Add NOT NULL constraints where TypeScript types expect non-null
-- ============================================================================

-- indexed_urls.is_indexed: set existing NULLs to false, then add constraint
UPDATE indexed_urls SET is_indexed = false WHERE is_indexed IS NULL;
ALTER TABLE indexed_urls ALTER COLUMN is_indexed SET NOT NULL;

-- indexed_urls.status: set existing NULLs to 'pending', then add constraint
UPDATE indexed_urls SET status = 'pending' WHERE status IS NULL;
ALTER TABLE indexed_urls ALTER COLUMN status SET NOT NULL;

-- instant_checks.datacenters_requested: set existing NULLs to 15 (the default), then add constraint
UPDATE instant_checks SET datacenters_requested = 15 WHERE datacenters_requested IS NULL;
ALTER TABLE instant_checks ALTER COLUMN datacenters_requested SET NOT NULL;

-- instant_checks.datacenters_completed: set existing NULLs to 0 (the default), then add constraint
UPDATE instant_checks SET datacenters_completed = 0 WHERE datacenters_completed IS NULL;
ALTER TABLE instant_checks ALTER COLUMN datacenters_completed SET NOT NULL;


-- ============================================================================
-- 10. Fix get_monitor_stats() to check authorization
-- ============================================================================

CREATE OR REPLACE FUNCTION get_monitor_stats(p_monitor_id uuid)
RETURNS TABLE (
  current_position integer,
  best_position integer,
  worst_position integer,
  avg_position numeric,
  total_checks bigint,
  last_check timestamptz
) AS $$
DECLARE
  v_user_id uuid;
BEGIN
  -- Authorization check: ensure the caller owns the monitor
  SELECT p.user_id INTO v_user_id
  FROM monitors m
  JOIN projects p ON p.id = m.project_id
  WHERE m.id = p_monitor_id;

  IF v_user_id IS NULL OR v_user_id != auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  RETURN QUERY
  SELECT
    (SELECT r.position FROM rankings r WHERE r.monitor_id = p_monitor_id ORDER BY r.checked_at DESC LIMIT 1) as current_position,
    MIN(r.position) as best_position,
    MAX(r.position) as worst_position,
    ROUND(AVG(r.position)::numeric, 1) as avg_position,
    COUNT(*) as total_checks,
    MAX(r.checked_at) as last_check
  FROM rankings r
  WHERE r.monitor_id = p_monitor_id
  AND r.position IS NOT NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- ============================================================================
-- 11. Fix get_user_plan_limits() to only allow checking own plan
-- ============================================================================

CREATE OR REPLACE FUNCTION get_user_plan_limits(p_user_id uuid)
RETURNS TABLE (
  plan_name text,
  keyword_limit integer,
  project_limit integer,
  keywords_used bigint,
  projects_used bigint
) AS $$
BEGIN
  -- Authorization check: users can only query their own plan limits
  IF p_user_id != auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  RETURN QUERY
  SELECT
    COALESCE(s.plan_name, 'free') as plan_name,
    sp.keyword_limit,
    sp.project_limit,
    (SELECT COUNT(*) FROM monitors m JOIN projects p ON p.id = m.project_id WHERE p.user_id = p_user_id) as keywords_used,
    (SELECT COUNT(*) FROM projects WHERE user_id = p_user_id) as projects_used
  FROM profiles pr
  LEFT JOIN subscriptions s ON s.user_id = pr.id AND s.status = 'active'
  LEFT JOIN subscription_plans sp ON sp.name = COALESCE(s.plan_name, 'free')
  WHERE pr.id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- ============================================================================
-- 12. Revoke public/authenticated access to get_monitors_due_for_check()
-- ============================================================================

REVOKE ALL ON FUNCTION get_monitors_due_for_check(integer) FROM PUBLIC;
REVOKE ALL ON FUNCTION get_monitors_due_for_check(integer) FROM authenticated;
GRANT EXECUTE ON FUNCTION get_monitors_due_for_check(integer) TO service_role;


-- ============================================================================
-- 13. Fix handle_new_user() with collision retry (up to 5 attempts)
-- ============================================================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
DECLARE
  new_hid text;
  attempt integer := 0;
  max_attempts integer := 5;
BEGIN
  LOOP
    attempt := attempt + 1;
    new_hid := 'usr_' || substr(md5(random()::text || clock_timestamp()::text), 1, 12);

    BEGIN
      INSERT INTO public.profiles (id, hid, email)
      VALUES (new.id, new_hid, new.email);
      -- Success: exit the loop
      RETURN new;
    EXCEPTION WHEN unique_violation THEN
      IF attempt >= max_attempts THEN
        RAISE EXCEPTION 'Failed to generate unique HID after % attempts', max_attempts;
      END IF;
      -- Otherwise, loop and try again with a new HID
    END;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- ============================================================================
-- 14. Add security_invoker to monitor_latest_positions view
-- ============================================================================

ALTER VIEW monitor_latest_positions SET (security_invoker = true);


COMMIT;
