/*
  # Align subscription_plans with landing page pricing

  Landing page shows 3 plans: Free, Pro ($10/mo), Enterprise (Custom).
  Database had 4 plans with different prices/features.
  This migration aligns the DB to match.
*/

BEGIN;

-- Remove the 'business' plan (not on landing page)
-- First update any subscriptions referencing 'business' to 'pro'
UPDATE subscriptions SET plan_name = 'pro' WHERE plan_name = 'business';
UPDATE profiles SET plan = 'pro' WHERE plan = 'business';
DELETE FROM subscription_plans WHERE name = 'business';

-- Update Free plan to match landing page
UPDATE subscription_plans SET
  keyword_limit = 10,
  project_limit = 1,
  check_frequency = 'daily',
  price_monthly = 0,
  features = '["10 keywords", "3 instant checks/month", "5 datacenter coverage", "Basic AI visibility", "Email support"]'::jsonb
WHERE name = 'free';

-- Update Pro plan to match landing page ($10/mo, 500 keywords)
UPDATE subscription_plans SET
  keyword_limit = 500,
  project_limit = 20,
  check_frequency = 'hourly',
  price_monthly = 1000,
  features = '["500 keywords", "Unlimited instant checks", "15 datacenter coverage", "Full AI visibility suite", "Slack & email alerts", "API access", "Priority support"]'::jsonb
WHERE name = 'pro';

-- Update Enterprise plan to match landing page (Custom/Contact Sales)
UPDATE subscription_plans SET
  keyword_limit = 99999,
  project_limit = 9999,
  check_frequency = 'realtime',
  price_monthly = 0,
  price_yearly = 0,
  features = '["Unlimited keywords", "White-label reports", "Dedicated account manager", "Custom integrations", "SLA guarantee", "Team management", "SSO/SAML"]'::jsonb
WHERE name = 'enterprise';

-- Also update any profiles that still reference 'starter' (legacy)
UPDATE profiles SET plan = 'free' WHERE plan = 'starter';
UPDATE subscriptions SET plan_name = 'free' WHERE plan_name = 'starter';

COMMIT;
