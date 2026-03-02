-- Migration 018: Create all missing feature tables
-- These tables support: annotations, keyword tags, competitors, SERP snapshots,
-- reports, AI visibility (llm_mentions), GEO scores, GSC/GA integrations,
-- local tracking, site audits, rank forecasts, AI overview tracking, voice search

-- ============================================================================
-- 1. Annotations
-- ============================================================================
CREATE TABLE IF NOT EXISTS annotations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  date date NOT NULL,
  label text NOT NULL,
  type text NOT NULL DEFAULT 'manual' CHECK (type IN ('manual', 'algorithm_update')),
  color text NOT NULL DEFAULT '#F59E0B',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_annotations_project ON annotations(project_id, date);
ALTER TABLE annotations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own annotations" ON annotations
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 2. Keyword Tags
-- ============================================================================
CREATE TABLE IF NOT EXISTS keyword_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  color text NOT NULL DEFAULT '#4F7CFF'
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_keyword_tags_user_name ON keyword_tags(user_id, name);
ALTER TABLE keyword_tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own tags" ON keyword_tags
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 3. Monitor Tags (junction table)
-- ============================================================================
CREATE TABLE IF NOT EXISTS monitor_tags (
  monitor_id uuid NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES keyword_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (monitor_id, tag_id)
);
ALTER TABLE monitor_tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own monitor tags" ON monitor_tags
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON m.project_id = p.id
      WHERE m.id = monitor_tags.monitor_id AND p.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON m.project_id = p.id
      WHERE m.id = monitor_tags.monitor_id AND p.user_id = auth.uid()
    )
  );

-- ============================================================================
-- 4. Competitors
-- ============================================================================
CREATE TABLE IF NOT EXISTS competitors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  domain text NOT NULL,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_competitors_project_domain ON competitors(project_id, domain);
ALTER TABLE competitors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own competitors" ON competitors
  FOR ALL USING (
    EXISTS (SELECT 1 FROM projects WHERE id = competitors.project_id AND user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM projects WHERE id = competitors.project_id AND user_id = auth.uid())
  );

-- ============================================================================
-- 5. Competitor Rankings
-- ============================================================================
CREATE TABLE IF NOT EXISTS competitor_rankings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  competitor_id uuid NOT NULL REFERENCES competitors(id) ON DELETE CASCADE,
  monitor_id uuid NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
  position integer,
  url_found text,
  checked_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_competitor_rankings_competitor ON competitor_rankings(competitor_id, checked_at DESC);
CREATE INDEX IF NOT EXISTS idx_competitor_rankings_monitor ON competitor_rankings(monitor_id);
ALTER TABLE competitor_rankings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own competitor rankings" ON competitor_rankings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM competitors c
      JOIN projects p ON c.project_id = p.id
      WHERE c.id = competitor_rankings.competitor_id AND p.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM competitors c
      JOIN projects p ON c.project_id = p.id
      WHERE c.id = competitor_rankings.competitor_id AND p.user_id = auth.uid()
    )
  );

-- ============================================================================
-- 6. SERP Snapshots
-- ============================================================================
CREATE TABLE IF NOT EXISTS serp_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  monitor_id uuid NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
  snapshot_date date NOT NULL,
  serp_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  features_detected jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS idx_serp_snapshots_monitor ON serp_snapshots(monitor_id, snapshot_date DESC);
ALTER TABLE serp_snapshots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own SERP snapshots" ON serp_snapshots
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON m.project_id = p.id
      WHERE m.id = serp_snapshots.monitor_id AND p.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON m.project_id = p.id
      WHERE m.id = serp_snapshots.monitor_id AND p.user_id = auth.uid()
    )
  );

-- ============================================================================
-- 7. Report Schedules
-- ============================================================================
CREATE TABLE IF NOT EXISTS report_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  frequency text NOT NULL DEFAULT 'weekly' CHECK (frequency IN ('daily', 'weekly', 'monthly')),
  recipients text[] NOT NULL DEFAULT '{}',
  branding jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_report_schedules_user ON report_schedules(user_id);
ALTER TABLE report_schedules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own report schedules" ON report_schedules
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 8. LLM Mentions (AI Visibility)
-- ============================================================================
CREATE TABLE IF NOT EXISTS llm_mentions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  brand_query text NOT NULL,
  platform text NOT NULL CHECK (platform IN ('chatgpt', 'claude', 'perplexity', 'gemini')),
  mentioned boolean NOT NULL DEFAULT false,
  citation_url text,
  response_snippet text,
  checked_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_llm_mentions_user ON llm_mentions(user_id, checked_at DESC);
ALTER TABLE llm_mentions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own LLM mentions" ON llm_mentions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 9. GEO Scores
-- ============================================================================
CREATE TABLE IF NOT EXISTS geo_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  url text NOT NULL,
  overall_score numeric NOT NULL DEFAULT 0,
  entity_density numeric NOT NULL DEFAULT 0,
  structured_data_score numeric NOT NULL DEFAULT 0,
  content_modularity numeric NOT NULL DEFAULT 0,
  faq_score numeric NOT NULL DEFAULT 0,
  checked_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_geo_scores_user ON geo_scores(user_id, checked_at DESC);
ALTER TABLE geo_scores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own GEO scores" ON geo_scores
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 10. GSC Connections
-- ============================================================================
CREATE TABLE IF NOT EXISTS gsc_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  site_url text NOT NULL,
  access_token_encrypted text NOT NULL,
  refresh_token_encrypted text NOT NULL,
  connected_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_gsc_connections_user_site ON gsc_connections(user_id, site_url);
ALTER TABLE gsc_connections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own GSC connections" ON gsc_connections
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 11. GSC Data
-- ============================================================================
CREATE TABLE IF NOT EXISTS gsc_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id uuid NOT NULL REFERENCES gsc_connections(id) ON DELETE CASCADE,
  query text NOT NULL,
  page text NOT NULL,
  clicks integer NOT NULL DEFAULT 0,
  impressions integer NOT NULL DEFAULT 0,
  ctr numeric NOT NULL DEFAULT 0,
  position numeric NOT NULL DEFAULT 0,
  date date NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_gsc_data_connection ON gsc_data(connection_id, date DESC);
ALTER TABLE gsc_data ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own GSC data" ON gsc_data
  FOR ALL USING (
    EXISTS (SELECT 1 FROM gsc_connections WHERE id = gsc_data.connection_id AND user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM gsc_connections WHERE id = gsc_data.connection_id AND user_id = auth.uid())
  );

-- ============================================================================
-- 12. GA Connections
-- ============================================================================
CREATE TABLE IF NOT EXISTS ga_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  property_id text NOT NULL,
  access_token_encrypted text NOT NULL,
  refresh_token_encrypted text NOT NULL,
  connected_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_ga_connections_user_property ON ga_connections(user_id, property_id);
ALTER TABLE ga_connections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own GA connections" ON ga_connections
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 13. GA Data
-- ============================================================================
CREATE TABLE IF NOT EXISTS ga_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id uuid NOT NULL REFERENCES ga_connections(id) ON DELETE CASCADE,
  page_path text NOT NULL,
  sessions integer NOT NULL DEFAULT 0,
  users integer NOT NULL DEFAULT 0,
  conversions integer NOT NULL DEFAULT 0,
  revenue numeric NOT NULL DEFAULT 0,
  date date NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ga_data_connection ON ga_data(connection_id, date DESC);
ALTER TABLE ga_data ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own GA data" ON ga_data
  FOR ALL USING (
    EXISTS (SELECT 1 FROM ga_connections WHERE id = ga_data.connection_id AND user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM ga_connections WHERE id = ga_data.connection_id AND user_id = auth.uid())
  );

-- ============================================================================
-- 14. Geo Grid Checks (Local Tracking)
-- ============================================================================
CREATE TABLE IF NOT EXISTS geo_grid_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  monitor_id uuid NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
  grid_center_lat numeric NOT NULL,
  grid_center_lng numeric NOT NULL,
  grid_size integer NOT NULL DEFAULT 3,
  results jsonb NOT NULL DEFAULT '{}'::jsonb,
  checked_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_geo_grid_checks_monitor ON geo_grid_checks(monitor_id, checked_at DESC);
ALTER TABLE geo_grid_checks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own geo grid checks" ON geo_grid_checks
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON m.project_id = p.id
      WHERE m.id = geo_grid_checks.monitor_id AND p.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON m.project_id = p.id
      WHERE m.id = geo_grid_checks.monitor_id AND p.user_id = auth.uid()
    )
  );

-- ============================================================================
-- 15. Site Audits (AI Audit)
-- ============================================================================
CREATE TABLE IF NOT EXISTS site_audits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  url text NOT NULL,
  overall_score numeric NOT NULL DEFAULT 0,
  structured_data_score numeric NOT NULL DEFAULT 0,
  entity_score numeric NOT NULL DEFAULT 0,
  content_modularity_score numeric NOT NULL DEFAULT 0,
  faq_score numeric NOT NULL DEFAULT 0,
  recommendations jsonb NOT NULL DEFAULT '[]'::jsonb,
  checked_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_site_audits_user ON site_audits(user_id, checked_at DESC);
ALTER TABLE site_audits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own site audits" ON site_audits
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 16. Rank Forecasts
-- ============================================================================
CREATE TABLE IF NOT EXISTS rank_forecasts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  monitor_id uuid NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
  forecast_date date NOT NULL,
  predicted_position numeric NOT NULL,
  confidence_lower numeric NOT NULL DEFAULT 1,
  confidence_upper numeric NOT NULL DEFAULT 100,
  model_type text NOT NULL DEFAULT 'linear',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_rank_forecasts_monitor ON rank_forecasts(monitor_id, forecast_date);
ALTER TABLE rank_forecasts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own rank forecasts" ON rank_forecasts
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON m.project_id = p.id
      WHERE m.id = rank_forecasts.monitor_id AND p.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON m.project_id = p.id
      WHERE m.id = rank_forecasts.monitor_id AND p.user_id = auth.uid()
    )
  );

-- ============================================================================
-- 17. AI Overview Tracking
-- ============================================================================
CREATE TABLE IF NOT EXISTS ai_overview_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  monitor_id uuid NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
  ai_overview_detected boolean NOT NULL DEFAULT false,
  ai_overview_sources jsonb NOT NULL DEFAULT '[]'::jsonb,
  site_cited boolean NOT NULL DEFAULT false,
  checked_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ai_overview_tracking_monitor ON ai_overview_tracking(monitor_id, checked_at DESC);
ALTER TABLE ai_overview_tracking ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own AI overview tracking" ON ai_overview_tracking
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON m.project_id = p.id
      WHERE m.id = ai_overview_tracking.monitor_id AND p.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON m.project_id = p.id
      WHERE m.id = ai_overview_tracking.monitor_id AND p.user_id = auth.uid()
    )
  );

-- ============================================================================
-- 18. Voice Search Variants
-- ============================================================================
CREATE TABLE IF NOT EXISTS voice_search_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  monitor_id uuid NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
  original_keyword text NOT NULL,
  voice_variant text NOT NULL,
  has_featured_snippet boolean NOT NULL DEFAULT false,
  voice_readiness_score numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_voice_search_variants_monitor ON voice_search_variants(monitor_id);
ALTER TABLE voice_search_variants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own voice search variants" ON voice_search_variants
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON m.project_id = p.id
      WHERE m.id = voice_search_variants.monitor_id AND p.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM monitors m
      JOIN projects p ON m.project_id = p.id
      WHERE m.id = voice_search_variants.monitor_id AND p.user_id = auth.uid()
    )
  );
