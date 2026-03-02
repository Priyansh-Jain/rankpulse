/*
  # Create alerts and alert settings tables

  1. New Tables
    - `alert_settings`
      - Per-monitor notification preferences
      - Configurable thresholds for rank changes
      - Email/webhook notification options

    - `alerts`
      - Stores triggered alerts
      - Alert type (rank_dropped, rank_improved, not_indexed, etc.)
      - Read/unread status

  2. Security
    - Enable RLS on both tables
    - Users can only access their own alerts
*/

CREATE TABLE IF NOT EXISTS alert_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  monitor_id uuid NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
  is_enabled boolean DEFAULT true,
  alert_on_drop boolean DEFAULT true,
  alert_on_improvement boolean DEFAULT true,
  threshold integer DEFAULT 3,
  email_notifications boolean DEFAULT true,
  webhook_url text,
  slack_webhook text,
  discord_webhook text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(monitor_id)
);

CREATE INDEX IF NOT EXISTS idx_alert_settings_monitor ON alert_settings(monitor_id);

ALTER TABLE alert_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view alert settings for their monitors"
  ON alert_settings
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = alert_settings.monitor_id
      AND p.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create alert settings for their monitors"
  ON alert_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = alert_settings.monitor_id
      AND p.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update alert settings for their monitors"
  ON alert_settings
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = alert_settings.monitor_id
      AND p.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = alert_settings.monitor_id
      AND p.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete alert settings for their monitors"
  ON alert_settings
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON p.id = m.project_id
      WHERE m.id = alert_settings.monitor_id
      AND p.user_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  monitor_id uuid REFERENCES monitors(id) ON DELETE SET NULL,
  alert_type text NOT NULL CHECK (alert_type IN ('rank_dropped', 'rank_improved', 'not_indexed', 'indexed', 'error', 'system')),
  title text NOT NULL,
  message text NOT NULL,
  data jsonb,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_alerts_user ON alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_alerts_user_unread ON alerts(user_id, is_read) WHERE is_read = false;
CREATE INDEX IF NOT EXISTS idx_alerts_created ON alerts(created_at DESC);

ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own alerts"
  ON alerts
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own alerts"
  ON alerts
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own alerts"
  ON alerts
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "System can create alerts"
  ON alerts
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);