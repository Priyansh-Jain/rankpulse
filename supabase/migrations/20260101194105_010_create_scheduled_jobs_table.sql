/*
  # Create scheduled jobs tracking table

  1. New Tables
    - `scheduled_job_logs`
      - Tracks scheduled job executions
      - Records success/failure and timing

    - `scheduler_config`
      - Global scheduler configuration
      - Check frequency settings

  2. Functions
    - Function to get monitors due for checking
*/

CREATE TABLE IF NOT EXISTS scheduled_job_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_type text NOT NULL,
  status text NOT NULL CHECK (status IN ('started', 'completed', 'failed')),
  monitors_checked integer DEFAULT 0,
  error_message text,
  started_at timestamptz NOT NULL,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_job_logs_type ON scheduled_job_logs(job_type);
CREATE INDEX IF NOT EXISTS idx_job_logs_created ON scheduled_job_logs(created_at DESC);

CREATE TABLE IF NOT EXISTS scheduler_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  config_key text UNIQUE NOT NULL,
  config_value text NOT NULL,
  updated_at timestamptz DEFAULT now()
);

INSERT INTO scheduler_config (config_key, config_value) VALUES
  ('daily_check_hour', '6'),
  ('check_batch_size', '50'),
  ('scheduler_enabled', 'true')
ON CONFLICT (config_key) DO NOTHING;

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
  FROM monitors m
  JOIN projects p ON p.id = m.project_id
  WHERE m.is_active = true
  AND (
    m.last_check_at IS NULL 
    OR m.last_check_at < now() - interval '23 hours'
  )
  ORDER BY m.last_check_at ASC NULLS FIRST
  LIMIT batch_size;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;