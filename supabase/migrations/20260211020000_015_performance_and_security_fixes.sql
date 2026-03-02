/*
  # Performance & Security Fixes

  Migration 015 - Comprehensive performance and security hardening

  Sections:
    1.  Missing indexes (FK indexes, webhook lookups)
    2.  Composite index optimizations (replace separate indexes)
    3.  Covering index upgrades (INCLUDE columns, BRIN)
    4.  Partial index for pending indexed URLs
    5.  NOT NULL constraints on critical columns
    6.  CHECK constraints (plan values, positive counts)
    7.  RLS performance: wrap auth.uid() in (SELECT ...) for all policies
    8.  Missing RLS policies (INSERT on profiles)
    9.  FORCE ROW LEVEL SECURITY on all tables
    10. Revoke public schema CREATE
    11. Fix SECURITY DEFINER functions with SET search_path = ''
    12. Helper function for nested RLS + policy updates
*/

BEGIN;

-- ============================================================================
-- SECTION 1: Missing Indexes
-- ============================================================================

-- 1a. Missing FK index on alerts.monitor_id
CREATE INDEX IF NOT EXISTS idx_alerts_monitor_id ON alerts(monitor_id);

-- 1b. Missing index on subscriptions.stripe_customer_id (for webhook lookups)
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_customer ON subscriptions(stripe_customer_id);

-- 1c. Missing FK index on subscriptions.plan_name
CREATE INDEX IF NOT EXISTS idx_subscriptions_plan_name ON subscriptions(plan_name);


-- ============================================================================
-- SECTION 2: Composite Index Optimizations
-- ============================================================================

-- 2a. API key auth lookup composite (replace 2 separate indexes)
DROP INDEX IF EXISTS idx_api_keys_prefix;
DROP INDEX IF EXISTS idx_api_keys_active;
CREATE INDEX IF NOT EXISTS idx_api_keys_auth_lookup ON api_keys(key_prefix, key_hash) WHERE is_active = true;

-- 2b. Subscriptions user+status composite (replace 2 separate indexes)
-- Create the composite first, then drop the old ones
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_status ON subscriptions(user_id, status);
DROP INDEX IF EXISTS idx_subscriptions_user;
DROP INDEX IF EXISTS idx_subscriptions_status;

-- 2c. Indexed URLs project+status composite (replace separate status index)
CREATE INDEX IF NOT EXISTS idx_indexed_urls_project_status ON indexed_urls(project_id, status);
DROP INDEX IF EXISTS idx_indexed_urls_status;
DROP INDEX IF EXISTS idx_indexed_urls_project;


-- ============================================================================
-- SECTION 3: Covering Index Upgrades
-- ============================================================================

-- 3a. Rankings: include position, datacenter, url_found for index-only scans
DROP INDEX IF EXISTS idx_rankings_monitor_time;
CREATE INDEX idx_rankings_monitor_time ON rankings(monitor_id, checked_at DESC) INCLUDE (position, datacenter, url_found);

-- 3b. BRIN index for standalone checked_at (10-100x smaller than B-tree for time-series)
DROP INDEX IF EXISTS idx_rankings_checked_at;
CREATE INDEX idx_rankings_checked_at ON rankings USING brin (checked_at);

-- 3c. Consensus: include consensus_position, confidence
DROP INDEX IF EXISTS idx_consensus_monitor_time;
CREATE INDEX idx_consensus_monitor_time ON consensus_positions(monitor_id, computed_at DESC) INCLUDE (consensus_position, confidence);


-- ============================================================================
-- SECTION 4: Partial Index
-- ============================================================================

-- 4a. Partial index for pending indexed URLs
CREATE INDEX IF NOT EXISTS idx_indexed_urls_pending ON indexed_urls(project_id, created_at DESC) WHERE status = 'pending';


-- ============================================================================
-- SECTION 5: NOT NULL Constraints
-- ============================================================================

-- 5a. rankings.checked_at
UPDATE rankings SET checked_at = now() WHERE checked_at IS NULL;
ALTER TABLE rankings ALTER COLUMN checked_at SET NOT NULL;

-- 5b. consensus_positions.computed_at
UPDATE consensus_positions SET computed_at = now() WHERE computed_at IS NULL;
ALTER TABLE consensus_positions ALTER COLUMN computed_at SET NOT NULL;

-- 5c. monitors: locale, search_engine, is_active
UPDATE monitors SET locale = 'en-US' WHERE locale IS NULL;
ALTER TABLE monitors ALTER COLUMN locale SET NOT NULL;
UPDATE monitors SET search_engine = 'google' WHERE search_engine IS NULL;
ALTER TABLE monitors ALTER COLUMN search_engine SET NOT NULL;
UPDATE monitors SET is_active = true WHERE is_active IS NULL;
ALTER TABLE monitors ALTER COLUMN is_active SET NOT NULL;

-- 5d. alerts: is_read, created_at
UPDATE alerts SET is_read = false WHERE is_read IS NULL;
ALTER TABLE alerts ALTER COLUMN is_read SET NOT NULL;
UPDATE alerts SET created_at = now() WHERE created_at IS NULL;
ALTER TABLE alerts ALTER COLUMN created_at SET NOT NULL;


-- ============================================================================
-- SECTION 6: CHECK Constraints
-- ============================================================================

-- 6a. profiles.plan must be one of the valid plans
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_profiles_plan') THEN
    ALTER TABLE profiles ADD CONSTRAINT chk_profiles_plan CHECK (plan IN ('free', 'pro', 'enterprise'));
  END IF;
END $$;

-- 6b. consensus_positions.datacenter_count must be non-negative
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_datacenter_count_positive') THEN
    ALTER TABLE consensus_positions ADD CONSTRAINT chk_datacenter_count_positive CHECK (datacenter_count >= 0);
  END IF;
END $$;


-- ============================================================================
-- SECTION 7: RLS Performance — Wrap auth.uid() in (SELECT ...) for all policies
-- ============================================================================

-- -----------------------------------------------
-- 7a. profiles
-- -----------------------------------------------
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT TO authenticated
  USING ((select auth.uid()) = id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

-- -----------------------------------------------
-- 7b. projects
-- -----------------------------------------------
DROP POLICY IF EXISTS "Users can view own projects" ON projects;
CREATE POLICY "Users can view own projects"
  ON projects FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can create own projects" ON projects;
CREATE POLICY "Users can create own projects"
  ON projects FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own projects" ON projects;
CREATE POLICY "Users can update own projects"
  ON projects FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete own projects" ON projects;
CREATE POLICY "Users can delete own projects"
  ON projects FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);

-- -----------------------------------------------
-- 7c. monitors
-- -----------------------------------------------
DROP POLICY IF EXISTS "Users can view monitors in their projects" ON monitors;
CREATE POLICY "Users can view monitors in their projects"
  ON monitors FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = monitors.project_id
      AND projects.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can create monitors in their projects" ON monitors;
CREATE POLICY "Users can create monitors in their projects"
  ON monitors FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = monitors.project_id
      AND projects.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can update monitors in their projects" ON monitors;
CREATE POLICY "Users can update monitors in their projects"
  ON monitors FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = monitors.project_id
      AND projects.user_id = (select auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = monitors.project_id
      AND projects.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can delete monitors in their projects" ON monitors;
CREATE POLICY "Users can delete monitors in their projects"
  ON monitors FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = monitors.project_id
      AND projects.user_id = (select auth.uid())
    )
  );

-- -----------------------------------------------
-- 7d. rankings
-- -----------------------------------------------
DROP POLICY IF EXISTS "Users can view rankings for their monitors" ON rankings;
CREATE POLICY "Users can view rankings for their monitors"
  ON rankings FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = rankings.monitor_id
      AND p.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "System can insert rankings" ON rankings;
CREATE POLICY "System can insert rankings"
  ON rankings FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = rankings.monitor_id
      AND p.user_id = (select auth.uid())
    )
  );

-- -----------------------------------------------
-- 7e. consensus_positions
-- -----------------------------------------------
DROP POLICY IF EXISTS "Users can view consensus for their monitors" ON consensus_positions;
CREATE POLICY "Users can view consensus for their monitors"
  ON consensus_positions FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = consensus_positions.monitor_id
      AND p.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "System can insert consensus" ON consensus_positions;
CREATE POLICY "System can insert consensus"
  ON consensus_positions FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = consensus_positions.monitor_id
      AND p.user_id = (select auth.uid())
    )
  );

-- -----------------------------------------------
-- 7f. instant_checks
-- -----------------------------------------------
DROP POLICY IF EXISTS "Users can view their instant checks" ON instant_checks;
CREATE POLICY "Users can view their instant checks"
  ON instant_checks FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = instant_checks.monitor_id
      AND p.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can create instant checks" ON instant_checks;
CREATE POLICY "Users can create instant checks"
  ON instant_checks FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = instant_checks.monitor_id
      AND p.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can update their instant checks" ON instant_checks;
CREATE POLICY "Users can update their instant checks"
  ON instant_checks FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = instant_checks.monitor_id
      AND p.user_id = (select auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = instant_checks.monitor_id
      AND p.user_id = (select auth.uid())
    )
  );

-- -----------------------------------------------
-- 7g. indexed_urls
-- -----------------------------------------------
DROP POLICY IF EXISTS "Users can view indexed URLs in their projects" ON indexed_urls;
CREATE POLICY "Users can view indexed URLs in their projects"
  ON indexed_urls FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = indexed_urls.project_id
      AND projects.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can create indexed URLs in their projects" ON indexed_urls;
CREATE POLICY "Users can create indexed URLs in their projects"
  ON indexed_urls FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = indexed_urls.project_id
      AND projects.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can update indexed URLs in their projects" ON indexed_urls;
CREATE POLICY "Users can update indexed URLs in their projects"
  ON indexed_urls FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = indexed_urls.project_id
      AND projects.user_id = (select auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = indexed_urls.project_id
      AND projects.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can delete indexed URLs in their projects" ON indexed_urls;
CREATE POLICY "Users can delete indexed URLs in their projects"
  ON indexed_urls FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = indexed_urls.project_id
      AND projects.user_id = (select auth.uid())
    )
  );

-- -----------------------------------------------
-- 7h. api_keys
-- -----------------------------------------------
DROP POLICY IF EXISTS "Users can view own API keys" ON api_keys;
CREATE POLICY "Users can view own API keys"
  ON api_keys FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can create own API keys" ON api_keys;
CREATE POLICY "Users can create own API keys"
  ON api_keys FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own API keys" ON api_keys;
CREATE POLICY "Users can update own API keys"
  ON api_keys FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete own API keys" ON api_keys;
CREATE POLICY "Users can delete own API keys"
  ON api_keys FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);

-- -----------------------------------------------
-- 7i. alert_settings
-- -----------------------------------------------
DROP POLICY IF EXISTS "Users can view alert settings for their monitors" ON alert_settings;
CREATE POLICY "Users can view alert settings for their monitors"
  ON alert_settings FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = alert_settings.monitor_id
      AND p.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can create alert settings for their monitors" ON alert_settings;
CREATE POLICY "Users can create alert settings for their monitors"
  ON alert_settings FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = alert_settings.monitor_id
      AND p.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can update alert settings for their monitors" ON alert_settings;
CREATE POLICY "Users can update alert settings for their monitors"
  ON alert_settings FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = alert_settings.monitor_id
      AND p.user_id = (select auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = alert_settings.monitor_id
      AND p.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can delete alert settings for their monitors" ON alert_settings;
CREATE POLICY "Users can delete alert settings for their monitors"
  ON alert_settings FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = alert_settings.monitor_id
      AND p.user_id = (select auth.uid())
    )
  );

-- -----------------------------------------------
-- 7j. alerts
-- -----------------------------------------------
DROP POLICY IF EXISTS "Users can view own alerts" ON alerts;
CREATE POLICY "Users can view own alerts"
  ON alerts FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own alerts" ON alerts;
CREATE POLICY "Users can update own alerts"
  ON alerts FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete own alerts" ON alerts;
CREATE POLICY "Users can delete own alerts"
  ON alerts FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "System can create alerts" ON alerts;
CREATE POLICY "System can create alerts"
  ON alerts FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- -----------------------------------------------
-- 7k. subscriptions
-- -----------------------------------------------
DROP POLICY IF EXISTS "Users can view own subscriptions" ON subscriptions;
CREATE POLICY "Users can view own subscriptions"
  ON subscriptions FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

-- -----------------------------------------------
-- 7l. subscription_plans (re-create with same definition for consistency)
-- -----------------------------------------------
DROP POLICY IF EXISTS "Authenticated users can view plans" ON subscription_plans;
CREATE POLICY "Authenticated users can view plans"
  ON subscription_plans FOR SELECT TO authenticated
  USING (true);


-- ============================================================================
-- SECTION 8: Missing RLS Policies
-- ============================================================================

-- 8a. Missing INSERT policy on profiles
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = id);


-- ============================================================================
-- SECTION 9: FORCE ROW LEVEL SECURITY on all tables
-- ============================================================================

ALTER TABLE profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE projects FORCE ROW LEVEL SECURITY;
ALTER TABLE monitors FORCE ROW LEVEL SECURITY;
ALTER TABLE rankings FORCE ROW LEVEL SECURITY;
ALTER TABLE consensus_positions FORCE ROW LEVEL SECURITY;
ALTER TABLE instant_checks FORCE ROW LEVEL SECURITY;
ALTER TABLE indexed_urls FORCE ROW LEVEL SECURITY;
ALTER TABLE api_keys FORCE ROW LEVEL SECURITY;
ALTER TABLE alert_settings FORCE ROW LEVEL SECURITY;
ALTER TABLE alerts FORCE ROW LEVEL SECURITY;
ALTER TABLE subscriptions FORCE ROW LEVEL SECURITY;
ALTER TABLE subscription_plans FORCE ROW LEVEL SECURITY;
ALTER TABLE scheduled_job_logs FORCE ROW LEVEL SECURITY;
ALTER TABLE scheduler_config FORCE ROW LEVEL SECURITY;


-- ============================================================================
-- SECTION 10: Revoke public schema CREATE
-- ============================================================================

REVOKE CREATE ON SCHEMA public FROM public;


-- ============================================================================
-- SECTION 11: Fix SECURITY DEFINER functions — add SET search_path = ''
-- ============================================================================

-- 11a. handle_new_user() — fully qualified table names + SET search_path = ''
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
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

-- 11b. get_monitors_due_for_check() — fully qualified table names + SET search_path = ''
CREATE OR REPLACE FUNCTION get_monitors_due_for_check(batch_size integer DEFAULT 50)
RETURNS TABLE (
  monitor_id uuid,
  keyword text,
  canonical_url text,
  device text,
  locale text,
  project_name text,
  user_id uuid,
  last_check_at timestamptz
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    m.id as monitor_id,
    m.keyword,
    m.canonical_url,
    m.device,
    m.locale,
    p.name as project_name,
    p.user_id,
    m.last_check_at
  FROM public.monitors m
  JOIN public.projects p ON p.id = m.project_id
  WHERE m.is_active = true
  AND (
    m.last_check_at IS NULL
    OR m.last_check_at < now() - interval '23 hours'
  )
  ORDER BY m.last_check_at ASC NULLS FIRST
  LIMIT batch_size;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

-- Re-apply permission restrictions for get_monitors_due_for_check
REVOKE ALL ON FUNCTION get_monitors_due_for_check(integer) FROM PUBLIC;
REVOKE ALL ON FUNCTION get_monitors_due_for_check(integer) FROM authenticated;
GRANT EXECUTE ON FUNCTION get_monitors_due_for_check(integer) TO service_role;

-- 11c. get_monitor_stats() — fully qualified table names + SET search_path = ''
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
  FROM public.monitors m
  JOIN public.projects p ON p.id = m.project_id
  WHERE m.id = p_monitor_id;

  IF v_user_id IS NULL OR v_user_id != auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  RETURN QUERY
  SELECT
    (SELECT r.position FROM public.rankings r WHERE r.monitor_id = p_monitor_id ORDER BY r.checked_at DESC LIMIT 1) as current_position,
    MIN(r.position) as best_position,
    MAX(r.position) as worst_position,
    ROUND(AVG(r.position)::numeric, 1) as avg_position,
    COUNT(*) as total_checks,
    MAX(r.checked_at) as last_check
  FROM public.rankings r
  WHERE r.monitor_id = p_monitor_id
  AND r.position IS NOT NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

-- 11d. get_user_plan_limits() — fully qualified table names + SET search_path = ''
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
    (SELECT COUNT(*) FROM public.monitors m JOIN public.projects p ON p.id = m.project_id WHERE p.user_id = p_user_id) as keywords_used,
    (SELECT COUNT(*) FROM public.projects WHERE public.projects.user_id = p_user_id) as projects_used
  FROM public.profiles pr
  LEFT JOIN public.subscriptions s ON s.user_id = pr.id AND s.status = 'active'
  LEFT JOIN public.subscription_plans sp ON sp.name = COALESCE(s.plan_name, 'free')
  WHERE pr.id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';


-- ============================================================================
-- SECTION 12: Helper function for nested RLS + policy updates
-- ============================================================================

-- 12a. Create helper function for monitor ownership check
CREATE OR REPLACE FUNCTION is_monitor_owner(p_monitor_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.monitors m
    JOIN public.projects p ON p.id = m.project_id
    WHERE m.id = p_monitor_id
    AND p.user_id = (SELECT auth.uid())
  );
$$;

-- 12b. Re-create rankings policies using is_monitor_owner()
DROP POLICY IF EXISTS "Users can view rankings for their monitors" ON rankings;
CREATE POLICY "Users can view rankings for their monitors"
  ON rankings FOR SELECT TO authenticated
  USING (is_monitor_owner(monitor_id));

DROP POLICY IF EXISTS "System can insert rankings" ON rankings;
CREATE POLICY "System can insert rankings"
  ON rankings FOR INSERT TO authenticated
  WITH CHECK (is_monitor_owner(monitor_id));

-- 12c. Re-create consensus_positions policies using is_monitor_owner()
DROP POLICY IF EXISTS "Users can view consensus for their monitors" ON consensus_positions;
CREATE POLICY "Users can view consensus for their monitors"
  ON consensus_positions FOR SELECT TO authenticated
  USING (is_monitor_owner(monitor_id));

DROP POLICY IF EXISTS "System can insert consensus" ON consensus_positions;
CREATE POLICY "System can insert consensus"
  ON consensus_positions FOR INSERT TO authenticated
  WITH CHECK (is_monitor_owner(monitor_id));

-- 12d. Re-create instant_checks policies using is_monitor_owner()
DROP POLICY IF EXISTS "Users can view their instant checks" ON instant_checks;
CREATE POLICY "Users can view their instant checks"
  ON instant_checks FOR SELECT TO authenticated
  USING (is_monitor_owner(monitor_id));

DROP POLICY IF EXISTS "Users can create instant checks" ON instant_checks;
CREATE POLICY "Users can create instant checks"
  ON instant_checks FOR INSERT TO authenticated
  WITH CHECK (is_monitor_owner(monitor_id));

DROP POLICY IF EXISTS "Users can update their instant checks" ON instant_checks;
CREATE POLICY "Users can update their instant checks"
  ON instant_checks FOR UPDATE TO authenticated
  USING (is_monitor_owner(monitor_id))
  WITH CHECK (is_monitor_owner(monitor_id));

-- 12e. Re-create alert_settings policies using is_monitor_owner()
DROP POLICY IF EXISTS "Users can view alert settings for their monitors" ON alert_settings;
CREATE POLICY "Users can view alert settings for their monitors"
  ON alert_settings FOR SELECT TO authenticated
  USING (is_monitor_owner(monitor_id));

DROP POLICY IF EXISTS "Users can create alert settings for their monitors" ON alert_settings;
CREATE POLICY "Users can create alert settings for their monitors"
  ON alert_settings FOR INSERT TO authenticated
  WITH CHECK (is_monitor_owner(monitor_id));

DROP POLICY IF EXISTS "Users can update alert settings for their monitors" ON alert_settings;
CREATE POLICY "Users can update alert settings for their monitors"
  ON alert_settings FOR UPDATE TO authenticated
  USING (is_monitor_owner(monitor_id))
  WITH CHECK (is_monitor_owner(monitor_id));

DROP POLICY IF EXISTS "Users can delete alert settings for their monitors" ON alert_settings;
CREATE POLICY "Users can delete alert settings for their monitors"
  ON alert_settings FOR DELETE TO authenticated
  USING (is_monitor_owner(monitor_id));


COMMIT;
