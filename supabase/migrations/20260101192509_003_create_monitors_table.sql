/*
  # Create monitors table for keyword tracking

  1. New Tables
    - `monitors`
      - `id` (uuid, primary key)
      - `hid` (text, unique, public identifier)
      - `project_id` (uuid, references projects)
      - `keyword` (text, normalized keyword)
      - `canonical_url` (text, normalized URL to track)
      - `device` (text, 'desktop' or 'mobile')
      - `locale` (text, e.g., 'en-US', 'en-IN')
      - `search_engine` (text, default 'google')
      - `is_active` (boolean, whether monitoring is active)
      - `last_check_at` (timestamptz)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS
    - Users can only access monitors in their projects
*/

CREATE TABLE IF NOT EXISTS monitors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hid text UNIQUE NOT NULL,
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  keyword text NOT NULL,
  canonical_url text NOT NULL,
  device text NOT NULL DEFAULT 'desktop' CHECK (device IN ('desktop', 'mobile')),
  locale text DEFAULT 'en-US',
  search_engine text DEFAULT 'google',
  is_active boolean DEFAULT true,
  last_check_at timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_monitors_project_id ON monitors(project_id);
CREATE INDEX IF NOT EXISTS idx_monitors_hid ON monitors(hid);
CREATE INDEX IF NOT EXISTS idx_monitors_active ON monitors(is_active) WHERE is_active = true;

ALTER TABLE monitors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view monitors in their projects"
  ON monitors
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = monitors.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create monitors in their projects"
  ON monitors
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = monitors.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update monitors in their projects"
  ON monitors
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = monitors.project_id
      AND projects.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = monitors.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete monitors in their projects"
  ON monitors
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = monitors.project_id
      AND projects.user_id = auth.uid()
    )
  );