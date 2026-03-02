/*
  # Create helper functions for HID generation and statistics

  1. Functions
    - `generate_hid(prefix)` - generates a unique hidden ID with prefix
    - `get_monitor_stats(monitor_id)` - returns statistics for a monitor

  2. Views
    - `monitor_latest_position` - latest position for each monitor
*/

CREATE OR REPLACE FUNCTION generate_hid(prefix text DEFAULT 'id')
RETURNS text AS $$
BEGIN
  RETURN prefix || '_' || substr(md5(random()::text || clock_timestamp()::text), 1, 12);
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION get_monitor_stats(p_monitor_id uuid)
RETURNS TABLE (
  current_position integer,
  best_position integer,
  worst_position integer,
  avg_position numeric,
  total_checks bigint,
  last_check timestamptz
) AS $$
BEGIN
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

CREATE OR REPLACE VIEW monitor_latest_positions AS
SELECT DISTINCT ON (r.monitor_id)
  r.monitor_id,
  r.position,
  r.datacenter,
  r.checked_at
FROM rankings r
ORDER BY r.monitor_id, r.checked_at DESC;