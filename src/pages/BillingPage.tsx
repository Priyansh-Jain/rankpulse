import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { SEOHead } from '../components/seo/SEOHead';
import { supabase } from '../lib/supabase';
import { fetchWithRetry } from '../lib/fetchWithRetry';
import { useAuth } from '../contexts/AuthContext';
import {
  Check,
  Zap,
  Crown,
  Building2,
  Loader2,
  ExternalLink,
  CreditCard,
} from 'lucide-react';
import { useToast } from '../contexts/ToastContext';

interface Plan {
  name: string;
  keyword_limit: number;
  project_limit: number;
  check_frequency: string;
  price_monthly: number;
  features: string[];
  stripe_price_id: string | null;
}

interface Subscription {
  plan_name: string;
  status: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
}

interface UsageLimits {
  plan_name: string;
  keyword_limit: number;
  project_limit: number;
  keywords_used: number;
  projects_used: number;
}

// Plans hardcoded to match landing page — single source of truth
const PLANS: Plan[] = [
  {
    name: 'free',
    price_monthly: 0,
    keyword_limit: 10,
    project_limit: 1,
    check_frequency: 'daily',
    stripe_price_id: null,
    features: [
      '10 keywords',
      '3 instant checks/month',
      '5 datacenter coverage',
      'Basic AI visibility',
      'Email support',
    ],
  },
  {
    name: 'pro',
    price_monthly: 1000,
    keyword_limit: 500,
    project_limit: 20,
    check_frequency: 'hourly',
    stripe_price_id: null,
    features: [
      '500 keywords',
      'Unlimited instant checks',
      '15 datacenter coverage',
      'Full AI visibility suite',
      'Slack & email alerts',
      'API access',
      'Priority support',
    ],
  },
  {
    name: 'enterprise',
    price_monthly: 0,
    keyword_limit: 99999,
    project_limit: 9999,
    check_frequency: 'realtime',
    stripe_price_id: null,
    features: [
      'Unlimited keywords',
      'White-label reports',
      'Dedicated account manager',
      'Custom integrations',
      'SLA guarantee',
      'Team management',
      'SSO/SAML',
    ],
  },
];

const planMeta: Record<string, { icon: typeof Zap; originalPrice?: string; description: string; cta: string }> = {
  free: {
    icon: Zap,
    description: 'Perfect for trying RankPulse',
    cta: 'Free Forever',
  },
  pro: {
    icon: Crown,
    originalPrice: '$25',
    description: 'For growing SEO teams',
    cta: 'Start 14-Day Trial',
  },
  enterprise: {
    icon: Building2,
    description: 'For agencies & large teams',
    cta: 'Contact Sales',
  },
};

export function BillingPage() {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [plans] = useState<Plan[]>(PLANS);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [usage, setUsage] = useState<UsageLimits | null>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState<string | null>(null);
  const [managingPortal, setManagingPortal] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // Handle checkout success/canceled query params
  useEffect(() => {
    const checkoutResult = searchParams.get('checkout');
    if (checkoutResult === 'success') {
      toast.success('Subscription activated! Your plan has been upgraded.');
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('checkout');
      setSearchParams(newParams, { replace: true });
    } else if (checkoutResult === 'canceled') {
      toast.info('Checkout canceled. No changes were made.');
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('checkout');
      setSearchParams(newParams, { replace: true });
    }
  }, []);

  useEffect(() => {
    if (user) loadBillingData();
  }, [user]);

  async function loadBillingData() {
    if (!user) return;
    try {
      const [subRes, usageRes] = await Promise.all([
        supabase
          .from('subscriptions')
          .select('plan_name, status, current_period_end, cancel_at_period_end')
          .eq('user_id', user.id)
          .eq('status', 'active')
          .maybeSingle(),
        // Cast needed: Supabase RPC return type inference for custom functions
        supabase.rpc('get_user_plan_limits', { p_user_id: user.id }) as unknown as { data: UsageLimits[] | null; error: { message: string } | null },
      ]);

      if (subRes.error) console.error('Error loading subscription:', subRes.error);
      if (usageRes.error) console.error('Error loading usage:', usageRes.error);

      setSubscription(subRes.data as Subscription | null);
      const usageData = usageRes.data;
      if (usageData && usageData.length > 0) {
        setUsage(usageData[0]);
      }
    } catch (err) {
      console.error('Error loading billing data:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpgrade(planName: string) {
    setUpgrading(planName);
    setCheckoutError(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error('You must be logged in to upgrade. Please sign in again.');
        setUpgrading(null);
        return;
      }

      const response = await fetchWithRetry(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/stripe-checkout`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            planName,
            successUrl: `${window.location.origin}/app/billing?checkout=success`,
            cancelUrl: `${window.location.origin}/app/billing?checkout=canceled`,
          }),
        },
        { maxRetries: 2 }
      );

      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      } else if (data.error) {
        const errMsg = data.message || data.error;
        setCheckoutError(errMsg);
        toast.error(errMsg);
      }
    } catch (error) {
      console.error('Checkout error:', error);
      const errMsg = 'Failed to start checkout. Please try again.';
      setCheckoutError(errMsg);
      toast.error(errMsg);
    } finally {
      setUpgrading(null);
    }
  }

  async function handleManageSubscription() {
    setManagingPortal(true);
    setCheckoutError(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error('You must be logged in to manage your subscription. Please sign in again.');
        setManagingPortal(false);
        return;
      }

      const response = await fetchWithRetry(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/stripe-checkout`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            action: 'portal',
            successUrl: `${window.location.origin}/app/billing`,
          }),
        },
        { maxRetries: 2 }
      );

      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error(data.error || 'Failed to open billing portal');
      }
    } catch {
      toast.error('Failed to open billing portal. Please try again.');
    } finally {
      setManagingPortal(false);
    }
  }

  const currentPlan = subscription?.plan_name || profile?.plan || 'free';

  if (loading) {
    return (
      <div>
        <Header title="Billing" />
        <div className="p-8 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <SEOHead title="Billing" description="Manage your subscription plan and billing settings" noindex={true} />
      <Header
        title="Billing & Plans"
        subtitle="Manage your subscription and view usage"
      />

      <div className="p-8">
        {/* Current Usage */}
        {usage && (
          <Card className="mb-8">
            <CardHeader title="Current Usage" subtitle={`${currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)} Plan`} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-muted text-text-muted">Keywords</span>
                  <span className="text-muted font-medium text-text-primary">
                    {usage.keywords_used} / {usage.keyword_limit}
                  </span>
                </div>
                <div className="h-2 bg-background-tertiary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent rounded-full transition-all"
                    style={{ width: `${Math.min((usage.keywords_used / (usage.keyword_limit || 1)) * 100, 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-muted text-text-muted">Projects</span>
                  <span className="text-muted font-medium text-text-primary">
                    {usage.projects_used} / {usage.project_limit}
                  </span>
                </div>
                <div className="h-2 bg-background-tertiary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent rounded-full transition-all"
                    style={{ width: `${Math.min((usage.projects_used / (usage.project_limit || 1)) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {subscription && (
              <div className="mt-6 pt-6 border-t border-border-subtle flex items-center justify-between">
                <p className="text-muted text-text-muted">
                  {subscription.cancel_at_period_end
                    ? `Your subscription will end on ${subscription.current_period_end ? new Date(subscription.current_period_end).toLocaleDateString() : 'the end of your billing period'}`
                    : subscription.current_period_end
                      ? `Next billing date: ${new Date(subscription.current_period_end).toLocaleDateString()}`
                      : 'Active subscription'}
                </p>
                {currentPlan !== 'free' && (
                  <Button
                    variant="outline"
                    size="sm"
                    icon={managingPortal ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                    onClick={handleManageSubscription}
                    disabled={managingPortal}
                  >
                    {managingPortal ? 'Opening...' : 'Manage Subscription'}
                  </Button>
                )}
              </div>
            )}
          </Card>
        )}

        {/* Plans Header */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold text-text-primary mb-2">Simple, Transparent Pricing</h2>
          <p className="text-text-secondary">Start free, upgrade when you're ready</p>
        </div>

        {checkoutError && (
          <div className="mb-6 p-4 bg-rank-down/10 border border-rank-down/30 rounded-xl flex items-center gap-3">
            <span className="text-rank-down font-medium">{checkoutError}</span>
          </div>
        )}

        {/* Plans Grid — 3 columns matching landing page */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan) => {
            const meta = planMeta[plan.name] || { icon: Zap, description: '', cta: 'Select' };
            const Icon = meta.icon;
            const isCurrentPlan = plan.name === currentPlan;
            const isHighlighted = plan.name === 'pro';
            const isEnterprise = plan.name === 'enterprise';

            return (
              <div
                key={plan.name}
                className={`relative p-6 rounded-2xl border transition-all flex flex-col ${
                  isHighlighted
                    ? 'border-accent border-2 bg-background-secondary shadow-lg'
                    : 'border-border-subtle bg-background-secondary'
                } ${isCurrentPlan ? 'ring-2 ring-accent/30' : ''}`}
              >
                {/* Badge */}
                {isHighlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-green-500 text-white text-xs font-semibold px-4 py-1 rounded-full">
                      60% OFF
                    </span>
                  </div>
                )}

                {isCurrentPlan && (
                  <div className="absolute top-4 right-4">
                    <span className="bg-accent/10 text-accent text-xs font-semibold px-3 py-1 rounded-full">
                      Current
                    </span>
                  </div>
                )}

                {/* Plan name & icon */}
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    isHighlighted ? 'bg-accent/10' : 'bg-background-tertiary border border-border-subtle'
                  }`}>
                    <Icon className={`w-5 h-5 ${isHighlighted ? 'text-accent' : 'text-text-secondary'}`} />
                  </div>
                  <h3 className="text-xl font-semibold text-text-primary capitalize">{plan.name}</h3>
                </div>

                {/* Price */}
                <div className="flex flex-col mb-2">
                  {meta.originalPrice && (
                    <span className="text-lg text-text-muted line-through">{meta.originalPrice}/mo</span>
                  )}
                  <div className="flex items-baseline gap-1">
                    {isEnterprise ? (
                      <span className="text-4xl font-bold text-text-primary">Custom</span>
                    ) : plan.price_monthly === 0 ? (
                      <>
                        <span className="text-4xl font-bold text-text-primary">$0</span>
                        <span className="text-text-muted">/forever</span>
                      </>
                    ) : (
                      <>
                        <span className="text-4xl font-bold text-text-primary">
                          ${(plan.price_monthly / 100).toFixed(0)}
                        </span>
                        <span className="text-text-muted">/month</span>
                      </>
                    )}
                  </div>
                </div>

                <p className="text-text-secondary text-sm mb-6">{meta.description}</p>

                {/* Features */}
                <ul className="space-y-3 mb-8">
                  {(plan.features as string[]).map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-text-secondary text-sm">
                      <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                <div className="mt-auto">
                  {isCurrentPlan ? (
                    <button
                      disabled
                      className="w-full py-3 rounded-xl font-medium bg-accent/10 text-accent cursor-default"
                    >
                      Current Plan
                    </button>
                  ) : isEnterprise ? (
                    <button
                      onClick={() => window.location.href = 'mailto:sales@rankpulse.com?subject=Enterprise%20Plan%20Inquiry'}
                      className="w-full py-3 rounded-xl font-medium bg-background-tertiary hover:bg-border-subtle text-text-primary transition-all"
                    >
                      Contact Sales
                    </button>
                  ) : plan.price_monthly === 0 ? (
                    <button
                      disabled
                      className="w-full py-3 rounded-xl font-medium bg-background-tertiary text-text-muted cursor-default"
                    >
                      Free Forever
                    </button>
                  ) : (
                    <button
                      onClick={() => handleUpgrade(plan.name)}
                      disabled={upgrading === plan.name}
                      className={`w-full py-3 rounded-xl font-medium transition-all disabled:opacity-50 ${
                        isHighlighted
                          ? 'btn-gradient text-white shadow-lg hover:shadow-xl'
                          : 'bg-accent text-white hover:bg-accent-hover'
                      }`}
                    >
                      {upgrading === plan.name ? (
                        <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                      ) : (
                        meta.cta
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Contact Sales Card */}
        <Card className="mt-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-h2 text-text-primary">Need a custom plan?</h3>
              <p className="text-text-secondary mt-1">
                Contact us for enterprise pricing and custom solutions.
              </p>
            </div>
            <Button variant="outline" icon={<ExternalLink className="w-4 h-4" />} onClick={() => window.location.href = 'mailto:sales@rankpulse.com?subject=Enterprise%20Plan%20Inquiry'}>
              Contact Sales
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
