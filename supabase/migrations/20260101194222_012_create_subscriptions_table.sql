/*
  # Create subscriptions table for Stripe integration

  1. New Tables
    - `subscriptions`
      - Links Stripe subscriptions to users
      - Tracks subscription status, plan, and billing period

    - `subscription_plans`
      - Defines available plans and their limits

  2. Updates
    - Add stripe_customer_id to profiles

  3. Security
    - Enable RLS on subscriptions table
*/

ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS stripe_customer_id text UNIQUE;

CREATE TABLE IF NOT EXISTS subscription_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  stripe_price_id text,
  keyword_limit integer NOT NULL,
  project_limit integer NOT NULL DEFAULT 1,
  check_frequency text DEFAULT 'daily',
  features jsonb DEFAULT '[]'::jsonb,
  price_monthly integer NOT NULL DEFAULT 0,
  price_yearly integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

INSERT INTO subscription_plans (name, keyword_limit, project_limit, check_frequency, price_monthly, features) VALUES
  ('free', 10, 1, 'daily', 0, '["10 keywords", "1 project", "Daily checks", "7-day history", "Email alerts"]'::jsonb),
  ('pro', 100, 5, 'hourly', 2900, '["100 keywords", "5 projects", "Hourly checks", "90-day history", "All alert channels", "API access", "Priority support"]'::jsonb),
  ('business', 500, 20, 'hourly', 9900, '["500 keywords", "20 projects", "Hourly checks", "1-year history", "All alert channels", "Full API access", "Dedicated support", "Custom integrations"]'::jsonb),
  ('enterprise', 2000, 100, 'realtime', 29900, '["2000+ keywords", "Unlimited projects", "Real-time checks", "Unlimited history", "All features", "SLA guarantee", "Custom development"]'::jsonb)
ON CONFLICT (name) DO NOTHING;

CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  stripe_subscription_id text UNIQUE,
  stripe_customer_id text,
  plan_name text NOT NULL DEFAULT 'free',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'canceled', 'past_due', 'trialing', 'incomplete')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean DEFAULT false,
  canceled_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe ON subscriptions(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subscriptions"
  ON subscriptions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION get_user_plan_limits(p_user_id uuid)
RETURNS TABLE (
  plan_name text,
  keyword_limit integer,
  project_limit integer,
  keywords_used bigint,
  projects_used bigint
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(s.plan_name, 'free') as plan_name,
    sp.keyword_limit,
    sp.project_limit,
    (SELECT COUNT(*) FROM monitors m JOIN projects p ON p.id = m.project_id WHERE p.user_id = p_user_id) as keywords_used,
    (SELECT COUNT(*) FROM projects WHERE user_id = p_user_id) as projects_used
  FROM profiles pr
  LEFT JOIN subscriptions s ON s.user_id = pr.id AND s.status = 'active'
  LEFT JOIN subscription_plans sp ON sp.name = COALESCE(s.plan_name, 'free')
  WHERE pr.id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;