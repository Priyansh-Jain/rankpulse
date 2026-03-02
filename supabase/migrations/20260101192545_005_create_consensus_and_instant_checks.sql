/*
  # Create consensus positions and instant checks tables

  1. New Tables
    - `consensus_positions`
      - Stores computed consensus position from multiple datacenter checks
      - Includes confidence score and variance

    - `instant_checks`
      - Tracks instant check requests and their status
      - Links to multiple ranking results

  2. Security
    - Enable RLS on both tables
    - Users can only access their own data
*/

CREATE TABLE IF NOT EXISTS consensus_positions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  monitor_id uuid NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
  consensus_position integer,
  confidence numeric(4,2),
  variance numeric(6,2),
  datacenter_count integer NOT NULL DEFAULT 0,
  details jsonb,
  computed_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_consensus_monitor_time ON consensus_positions(monitor_id, computed_at DESC);

ALTER TABLE consensus_positions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view consensus for their monitors"
  ON consensus_positions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = consensus_positions.monitor_id
      AND p.user_id = auth.uid()
    )
  );

CREATE POLICY "System can insert consensus"
  ON consensus_positions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = consensus_positions.monitor_id
      AND p.user_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS instant_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  monitor_id uuid NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed')),
  datacenters_requested integer DEFAULT 15,
  datacenters_completed integer DEFAULT 0,
  error_message text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_instant_checks_monitor ON instant_checks(monitor_id);
CREATE INDEX IF NOT EXISTS idx_instant_checks_status ON instant_checks(status) WHERE status IN ('pending', 'running');

ALTER TABLE instant_checks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their instant checks"
  ON instant_checks
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = instant_checks.monitor_id
      AND p.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create instant checks"
  ON instant_checks
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = instant_checks.monitor_id
      AND p.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their instant checks"
  ON instant_checks
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = instant_checks.monitor_id
      AND p.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = instant_checks.monitor_id
      AND p.user_id = auth.uid()
    )
  );