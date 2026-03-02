/*
  # Create indexed URLs tracking table

  1. New Tables
    - `indexed_urls`
      - `id` (uuid, primary key)
      - `project_id` (uuid, references projects)
      - `url` (text, the URL being tracked)
      - `canonical_url` (text, normalized URL)
      - `is_indexed` (boolean, whether URL is in index)
      - `first_seen_at` (timestamptz, when first detected indexed)
      - `last_seen_at` (timestamptz, when last confirmed indexed)
      - `last_checked_at` (timestamptz)
      - `status` (text: indexed, not_indexed, error, blocked)
      - `status_reason` (text, e.g., 'noindex', '404', 'robots.txt')
      - `cached_link` (text, Google cache URL if available)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS
    - Users can only access indexed URLs in their projects
*/

CREATE TABLE IF NOT EXISTS indexed_urls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  url text NOT NULL,
  canonical_url text NOT NULL,
  is_indexed boolean DEFAULT false,
  first_seen_at timestamptz,
  last_seen_at timestamptz,
  last_checked_at timestamptz,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'indexed', 'not_indexed', 'error', 'blocked')),
  status_reason text,
  cached_link text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(project_id, canonical_url)
);

CREATE INDEX IF NOT EXISTS idx_indexed_urls_project ON indexed_urls(project_id);
CREATE INDEX IF NOT EXISTS idx_indexed_urls_status ON indexed_urls(status);

ALTER TABLE indexed_urls ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view indexed URLs in their projects"
  ON indexed_urls
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = indexed_urls.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create indexed URLs in their projects"
  ON indexed_urls
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = indexed_urls.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update indexed URLs in their projects"
  ON indexed_urls
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = indexed_urls.project_id
      AND projects.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = indexed_urls.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete indexed URLs in their projects"
  ON indexed_urls
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = indexed_urls.project_id
      AND projects.user_id = auth.uid()
    )
  );