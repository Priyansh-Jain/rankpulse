/*
  # Create rankings table for position history

  1. New Tables
    - `rankings`
      - `id` (uuid, primary key)
      - `monitor_id` (uuid, references monitors)
      - `position` (integer, rank position, null if not found)
      - `datacenter` (text, location of the check)
      - `url_found` (text, actual URL found in results)
      - `raw_data` (jsonb, raw SERP response data)
      - `checked_at` (timestamptz)

  2. Indexes
    - Composite index on monitor_id + checked_at for time-series queries
    - Index on checked_at for range queries

  3. Security
    - Enable RLS
    - Users can only view rankings for their monitors
*/

CREATE TABLE IF NOT EXISTS rankings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  monitor_id uuid NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
  position integer,
  datacenter text NOT NULL DEFAULT 'default',
  url_found text,
  raw_data jsonb,
  checked_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rankings_monitor_time ON rankings(monitor_id, checked_at DESC);
CREATE INDEX IF NOT EXISTS idx_rankings_checked_at ON rankings(checked_at DESC);

ALTER TABLE rankings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view rankings for their monitors"
  ON rankings
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = rankings.monitor_id
      AND p.user_id = auth.uid()
    )
  );

CREATE POLICY "System can insert rankings"
  ON rankings
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = rankings.monitor_id
      AND p.user_id = auth.uid()
    )
  );