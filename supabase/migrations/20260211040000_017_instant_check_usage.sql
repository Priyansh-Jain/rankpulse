/*
  # Track instant check usage for plan enforcement

  Creates a lightweight table to log each ad-hoc instant SERP check per user.
  Used by the serp-check edge function to enforce plan limits:
    - Free: 3 instant checks/month
    - Pro: Unlimited
    - Enterprise: Unlimited

  Security:
    - RLS enabled: users can only see their own usage
    - Backend inserts via service_role (adminClient)
*/

CREATE TABLE IF NOT EXISTS instant_check_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  keyword text NOT NULL,
  url text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_instant_check_usage_user_month
  ON instant_check_usage (user_id, created_at DESC);

ALTER TABLE instant_check_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE instant_check_usage FORCE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own instant check usage"
  ON instant_check_usage FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
