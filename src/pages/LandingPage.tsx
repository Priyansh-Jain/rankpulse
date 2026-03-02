import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { SEOHead } from '../components/seo/SEOHead';
import { OrganizationJsonLd, SoftwareApplicationJsonLd, FAQPageJsonLd } from '../components/seo/JsonLd';
import {
  Search,
  Globe,
  Zap,
  Shield,
  TrendingUp,
  Bot,
  Server,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  BarChart3,
  Eye,
  FileSearch,
  ChevronRight,
  Play,
  ExternalLink,
  Menu,
  X
} from 'lucide-react';

export function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary overflow-x-hidden">
      <SEOHead
        title="RankPulse - Multi-Datacenter SEO Rank Tracking & AI Visibility"
        description="Track your Google rankings across 15 datacenters with consensus algorithm precision. Monitor AI search visibility in ChatGPT, Gemini & Claude. Free to start."
        canonical="https://rankpulse.io"
        ogType="website"
      />
      <OrganizationJsonLd />
      <SoftwareApplicationJsonLd
        offers={{ price: '0', priceCurrency: 'USD' }}
      />
      <FAQPageJsonLd
        faqs={[
          { question: 'How does multi-datacenter tracking work?', answer: 'Google routes search queries through multiple datacenters worldwide. We query 15 major DCs simultaneously and calculate a consensus ranking using a weighted median algorithm.' },
          { question: 'What AI platforms do you track?', answer: 'We monitor brand citations in ChatGPT, Claude, Gemini, and Google AI Overviews. We track mention frequency, sentiment, and share of voice.' },
          { question: 'Is my data secure?', answer: 'Yes. We use bank-level encryption and are GDPR compliant. We only query public search results and never store your crawl content without consent.' },
          { question: 'Can I try before I buy?', answer: 'Absolutely! Our free tier includes 10 keywords and 3 instant checks per month. No credit card required to get started.' }
        ]}
      />
      <Navbar
        onGetStarted={() => navigate('/login')}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />
      <HeroSection onGetStarted={() => navigate('/login')} />
      <TrustBar />
      <ValuePropsSection />
      <LiveSampleSection />
      <FeaturePanels />
      <AIVisibilitySection />
      <SocialProofSection />
      <PricingSection onGetStarted={() => navigate('/login')} />
      <FAQSection />
      <FinalCTASection onGetStarted={() => navigate('/login')} />
      <Footer />
    </div>
  );
}

function Navbar({
  onGetStarted,
  mobileMenuOpen,
  setMobileMenuOpen
}: {
  onGetStarted: () => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? 'bg-bg-primary/95 backdrop-blur-xl border-b border-border-subtle' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg btn-gradient flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-semibold text-text-primary">RankPulse</span>
        </div>

        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-text-secondary hover:text-text-primary transition-colors text-sm">Features</a>
          <a href="#how-it-works" className="text-text-secondary hover:text-text-primary transition-colors text-sm">How It Works</a>
          <a href="#pricing" className="text-text-secondary hover:text-text-primary transition-colors text-sm">Pricing</a>
          <a href="#faq" className="text-text-secondary hover:text-text-primary transition-colors text-sm">FAQ</a>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <button
            onClick={onGetStarted}
            className="text-text-secondary hover:text-text-primary transition-colors text-sm"
          >
            Sign In
          </button>
          <button
            onClick={onGetStarted}
            className="px-5 py-2.5 btn-gradient text-white font-medium rounded-lg transition-all shadow-accent-glow hover:shadow-accent-glow-lg text-sm"
          >
            Get Started Free
          </button>
        </div>

        <button
          className="md:hidden text-text-primary"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-bg-secondary border-b border-border-subtle px-6 py-4 space-y-4">
          <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block text-text-secondary hover:text-text-primary">Features</a>
          <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="block text-text-secondary hover:text-text-primary">How It Works</a>
          <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="block text-text-secondary hover:text-text-primary">Pricing</a>
          <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="block text-text-secondary hover:text-text-primary">FAQ</a>
          <button
            onClick={onGetStarted}
            className="w-full px-5 py-3 btn-gradient text-white font-medium rounded-lg shadow-accent-glow hover:shadow-accent-glow-lg transition-shadow duration-300"
          >
            Get Started Free
          </button>
        </div>
      )}
    </nav>
  );
}

function HeroSection({ onGetStarted }: { onGetStarted: () => void }) {
  const [url, setUrl] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'result'>('idle');
  const [error, setError] = useState('');
  const [validatedDomain, setValidatedDomain] = useState('');
  const [result, setResult] = useState<{
    consensus: number;
    spread: { min: number; median: number; max: number };
    aiScore: number;
    citations: number;
  } | null>(null);

  function isValidUrl(input: string): boolean {
    const trimmed = input.trim();
    if (!trimmed) return false;
    const domainPattern = /^(https?:\/\/)?([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}(\/.*)?$/;
    return domainPattern.test(trimmed);
  }

  async function runAudit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setValidatedDomain('');

    if (!url.trim()) {
      setError('Please enter a URL');
      return;
    }

    if (!isValidUrl(url)) {
      setError('Please enter a valid URL (e.g., example.com or https://example.com)');
      return;
    }

    setState('loading');

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      const response = await fetch(`${supabaseUrl}/functions/v1/validate-domain`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ domain: url }),
      });

      const data = await response.json();

      if (!data.valid) {
        setState('idle');
        setError(data.error || 'This website does not exist or cannot be reached. Please enter a real, accessible domain.');
        return;
      }

      setValidatedDomain(data.domain);
      setResult({
        consensus: Math.floor(Math.random() * 8) + 2,
        spread: { min: 1, median: 4, max: 12 },
        aiScore: Math.floor(Math.random() * 30) + 60,
        citations: Math.floor(Math.random() * 5) + 1
      });
      setState('result');
    } catch {
      setState('idle');
      setError('Unable to verify domain. Please try again.');
    }
  }

  return (
    <section className="pt-28 pb-20 px-6 relative min-h-screen flex items-center overflow-hidden">
      <div className="absolute inset-0 mesh-bg-hero pattern-grid overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-accent/8 rounded-full blur-[150px]" />
        <div className="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] bg-accent-2/5 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto w-full relative">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-soft border border-accent/20 mb-6">
              <Sparkles className="w-4 h-4 text-accent" />
              <span className="text-sm text-accent font-medium">Now tracking AI Search visibility</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-[56px] font-semibold leading-[1.1] tracking-tight mb-6">
              <span className="text-text-primary">Instant Multi-DC</span>
              <br />
              <span className="text-text-primary">SEO Intelligence</span>
              <span className="text-gradient-animated"> — </span>
              <br />
              <span className="text-gradient-animated">Try a live audit now</span>
            </h1>

            <p className="text-lg text-text-secondary max-w-xl mb-8 leading-relaxed">
              Get precise rank positions across 15 Google data centers plus AI search visibility
              (ChatGPT, Gemini, Claude). No signup. No credit card.
            </p>

            <form onSubmit={runAudit} className="max-w-xl mb-4">
              <label className="text-sm text-text-muted mb-2 block">
                Try your site — enter a URL for a free 3-point mini-audit
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className={`flex-1 flex items-center gap-3 px-4 bg-bg-secondary rounded-xl border transition-colors ${error ? 'border-red-500' : 'border-border-subtle focus-within:border-accent/50'}`}>
                  <Globe className={`w-5 h-5 flex-shrink-0 ${error ? 'text-red-500' : 'text-text-muted'}`} />
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => {
                      setUrl(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="example.com"
                    className="flex-1 bg-transparent text-text-primary placeholder:text-text-muted outline-none ring-0 focus:ring-0 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 py-3.5"
                    aria-label="Enter URL for mini audit"
                  />
                </div>
                <button
                  type="submit"
                  disabled={state === 'loading'}
                  className="px-6 py-3.5 btn-gradient text-white font-semibold rounded-xl transition-all shadow-accent-glow hover:shadow-accent-glow-lg disabled:opacity-70 whitespace-nowrap"
                >
                  {state === 'loading' ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Checking...
                    </span>
                  ) : (
                    <span className="hidden sm:inline">Get started — it's FREE</span>
                  )}
                  {state !== 'loading' && <span className="sm:hidden">Start Free</span>}
                </button>
              </div>
              {error && (
                <p className="text-red-500 text-sm mt-2">{error}</p>
              )}
            </form>

            <p className="text-text-muted text-sm">
              No credit card required · 3 free checks / month
            </p>

            <div className="mt-8 flex items-center gap-6">
              <a
                href="/video"
                className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors text-sm"
              >
                <Play className="w-4 h-4" />
                <span>Watch demo (2 min)</span>
              </a>
              <a
                href="#features"
                className="flex items-center gap-2 text-accent hover:text-accent-hover transition-colors text-sm"
              >
                <span>Explore features</span>
                <ChevronRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-gradient-to-b from-[#0A1628] to-bg-secondary p-6 rounded-2xl border border-border-subtle relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent" />

              {state === 'idle' && (
                <div className="py-8">
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-accent-soft flex items-center justify-center">
                      <Search className="w-8 h-8 text-accent" />
                    </div>
                    <p className="text-text-secondary">
                      Enter a URL to see a sample consensus rank & AI visibility score
                    </p>
                  </div>
                </div>
              )}

              {state === 'loading' && (
                <div className="py-8 space-y-4">
                  <div className="animate-pulse space-y-4">
                    <div className="h-16 bg-bg-tertiary rounded-lg" />
                    <div className="h-4 bg-bg-tertiary rounded w-2/3" />
                    <div className="grid grid-cols-2 gap-4">
                      <div className="h-20 bg-bg-tertiary rounded-lg" />
                      <div className="h-20 bg-bg-tertiary rounded-lg" />
                    </div>
                  </div>
                  <p className="text-center text-text-muted text-sm">
                    Verifying domain & preparing preview...
                  </p>
                </div>
              )}

              {state === 'result' && result && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <p className="text-text-secondary text-sm font-medium truncate max-w-[180px]">
                      {validatedDomain}
                    </p>
                    <span className="px-2 py-1 bg-warning/20 text-warning text-xs font-medium rounded">
                      DEMO DATA
                    </span>
                  </div>

                  <div>
                    <p className="text-text-muted text-sm mb-1">Consensus Rank (median)</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-5xl font-bold text-text-primary font-data">{result.consensus}</span>
                      <span className="text-accent-2 text-sm font-medium flex items-center gap-1">
                        <TrendingUp className="w-4 h-4" />
                        Top 10
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-bg-tertiary/50 rounded-lg p-4">
                      <p className="text-text-muted text-xs mb-2">DC Spread</p>
                      <p className="text-text-primary font-semibold">
                        {result.spread.min} — {result.spread.max}
                      </p>
                      <p className="text-text-muted text-xs mt-1">
                        median: {result.spread.median}
                      </p>
                    </div>
                    <div className="bg-bg-tertiary/50 rounded-lg p-4">
                      <p className="text-text-muted text-xs mb-2">AI Visibility</p>
                      <p className="text-accent font-semibold text-xl font-data">{result.aiScore}%</p>
                      <p className="text-text-muted text-xs mt-1">
                        {result.citations} citations
                      </p>
                    </div>
                  </div>

                  <p className="text-text-muted text-xs text-center">
                    Sample data shown. Sign up for real results.
                  </p>

                  <div className="pt-4 border-t border-border-subtle">
                    <button
                      onClick={onGetStarted}
                      className="w-full flex items-center justify-center gap-2 text-accent hover:text-accent-hover transition-colors"
                    >
                      <span>Get real data — Sign up free</span>
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-accent/20 to-transparent" />
    </section>
  );
}

function TrustBar() {
  const companies = ['Shopify', 'HubSpot', 'Ahrefs', 'Moz', 'SEMrush'];

  return (
    <section className="py-12 border-y border-border-subtle bg-bg-secondary/30">
      <div className="max-w-7xl mx-auto px-6">
        <p className="text-center text-text-muted text-sm mb-8">
          Trusted by SEO teams at leading companies
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-16 gap-y-6">
          {companies.map((company) => (
            <div
              key={company}
              className="text-text-muted/60 font-semibold text-lg tracking-wide hover:text-text-secondary transition-colors"
            >
              {company}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ValuePropsSection() {
  const props = [
    {
      icon: Server,
      title: 'Multi-Datacenter Precision',
      description: 'True global rank: measure real position across 15 Google DCs simultaneously.',
      cta: 'See how it works',
      color: 'accent'
    },
    {
      icon: Bot,
      title: 'AI Search Visibility',
      description: 'AI citation tracking: see when ChatGPT, Gemini & Claude cite your pages.',
      cta: 'Explore AI metrics',
      color: 'accent-2'
    },
    {
      icon: FileSearch,
      title: 'Index Health Checks',
      description: '300 URL checks/project with cached view links and instant status updates.',
      cta: 'Learn more',
      color: 'accent'
    }
  ];

  return (
    <section id="features" className="py-24 px-6 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-semibold mb-4">
            Why Top SEO Teams Choose RankPulse
          </h2>
          <p className="text-text-secondary max-w-2xl mx-auto">
            The only rank tracker built for the AI search era — combining datacenter precision with next-gen visibility metrics.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {props.map((prop) => (
            <div
              key={prop.title}
              className="group p-6 bg-bg-secondary mesh-bg-card rounded-xl border border-border-subtle hover:border-accent/30 transition-all duration-300"
            >
              <div className={`w-12 h-12 rounded-lg ${
                prop.color === 'accent-2' ? 'bg-accent-2/10' : 'bg-accent-soft'
              } flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <prop.icon className={`w-6 h-6 ${
                  prop.color === 'accent-2' ? 'text-accent-2' : 'text-accent'
                }`} />
              </div>
              <h3 className="text-lg font-semibold mb-2 text-text-primary">{prop.title}</h3>
              <p className="text-text-secondary text-sm mb-4 leading-relaxed">{prop.description}</p>
              <a
                href="#how-it-works"
                className={`text-sm font-medium flex items-center gap-1 ${
                  prop.color === 'accent-2' ? 'text-accent-2' : 'text-accent'
                } hover:underline`}
              >
                {prop.cta}
                <ChevronRight className="w-4 h-4" />
              </a>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute bottom-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-accent/20 to-transparent" />
    </section>
  );
}

function LiveSampleSection() {
  return (
    <section id="how-it-works" className="py-24 px-6 bg-bg-secondary/50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-semibold mb-4">
            See Your Rankings in Real-Time
          </h2>
          <p className="text-text-secondary">
            Live consensus chart + datacenter spread visualization
          </p>
        </div>

        <div className="bg-bg-secondary rounded-2xl border border-border-subtle p-1 shadow-2xl shadow-black/30 max-w-5xl mx-auto">
          <div className="bg-bg-tertiary rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border-subtle">
              <div className="w-3 h-3 rounded-full bg-danger/80" />
              <div className="w-3 h-3 rounded-full bg-warning/80" />
              <div className="w-3 h-3 rounded-full bg-success/80" />
              <span className="ml-4 text-text-muted text-sm">Dashboard — rankpulse.io</span>
            </div>

            <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {[
                  { label: 'Keywords Tracked', value: '2,847', change: '+12%', up: true },
                  { label: 'Avg. Consensus', value: '8.4', change: '+2.3', up: true },
                  { label: 'AI Citations', value: '156', change: '+34%', up: true },
                  { label: 'Visibility Score', value: '78%', change: '+5%', up: true }
                ].map((stat) => (
                  <div key={stat.label} className="bg-bg-primary/50 rounded-lg p-3 sm:p-4">
                    <p className="text-text-muted text-xs mb-1">{stat.label}</p>
                    <p className="text-xl sm:text-2xl font-semibold text-text-primary font-data">{stat.value}</p>
                    <p className={stat.up ? 'text-success' : 'text-danger'} style={{ fontSize: '13px' }}>
                      {stat.change}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                <div className="md:col-span-2 bg-bg-primary/30 rounded-lg p-4">
                  <p className="text-text-muted text-sm mb-4">Rank Trend (7 days)</p>
                  <div className="h-40 flex items-end justify-around gap-2">
                    {[8, 6, 7, 5, 4, 5, 4, 3, 4, 3, 3, 4].map((rank, i) => (
                      <div
                        key={`rank-${i}-${rank}`}
                        className="flex-1 bg-gradient-to-t from-accent to-accent/30 rounded-t transition-all duration-500"
                        style={{ height: `${(12 - rank) * 10}%` }}
                      />
                    ))}
                  </div>
                </div>

                <div className="bg-bg-primary/30 rounded-lg p-4">
                  <p className="text-text-muted text-sm mb-4">DC Spread</p>
                  <div className="space-y-3">
                    {[
                      { dc: 'US-East', rank: 3 },
                      { dc: 'US-West', rank: 4 },
                      { dc: 'EU-West', rank: 5 },
                      { dc: 'APAC', rank: 6 }
                    ].map((item) => (
                      <div key={item.dc} className="flex items-center justify-between">
                        <span className="text-text-muted text-sm">{item.dc}</span>
                        <span className="text-text-primary font-medium">#{item.rank}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturePanels() {
  const features = [
    {
      title: 'SERP Monitor',
      subtitle: 'Track every ranking fluctuation',
      description: 'Monitor your keywords across all 15 Google datacenters. Get instant alerts when rankings shift and understand the true global picture.',
      bullets: [
        'Hourly rank checks across 15 DCs',
        'Consensus ranking algorithm',
        'Historical trend analysis',
        'Competitor tracking'
      ],
      icon: TrendingUp,
      reverse: false
    },
    {
      title: 'Instant Check',
      subtitle: 'On-demand rank verification',
      description: 'Need to check a ranking right now? Run instant checks for any keyword and see results from all datacenters in seconds.',
      bullets: [
        'Real-time SERP snapshots',
        'Device & location targeting',
        'SERP feature detection',
        'Export & share results'
      ],
      icon: Zap,
      reverse: true
    },
    {
      title: 'AI Engine Tracker',
      subtitle: 'Beyond traditional search',
      description: 'Over 50% of queries now end with an AI answer. Track your brand visibility in ChatGPT, Gemini, Perplexity, and Google AI Overviews.',
      bullets: [
        'Citation frequency tracking',
        'Share of voice metrics',
        'Sentiment analysis',
        'Competitor benchmarking'
      ],
      icon: Bot,
      reverse: false
    },
    {
      title: 'Index Health',
      subtitle: 'Never miss an indexing issue',
      description: 'Check up to 300 URLs per project for indexing status. Get cached view links and track index coverage over time.',
      bullets: [
        'Bulk URL checking',
        'Cache verification',
        'Index change alerts',
        'Coverage reporting'
      ],
      icon: FileSearch,
      reverse: true
    }
  ];

  return (
    <section className="py-24 px-6 relative">
      <div className="max-w-7xl mx-auto space-y-32">
        {features.map((feature, index) => (
          <div
            key={feature.title}
            className={`grid lg:grid-cols-2 gap-12 items-center ${
              feature.reverse ? 'lg:flex-row-reverse' : ''
            }`}
          >
            <div className={feature.reverse ? 'lg:order-2' : ''}>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-soft border border-accent/20 mb-4">
                <feature.icon className="w-4 h-4 text-accent" />
                <span className="text-sm text-accent font-medium">{feature.subtitle}</span>
              </div>
              <h3 className="text-3xl font-semibold mb-4">{feature.title}</h3>
              <p className="text-text-secondary mb-6 leading-relaxed">{feature.description}</p>
              <ul className="space-y-3 mb-6">
                {feature.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-center gap-3 text-text-secondary">
                    <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
              <a
                href="#pricing"
                className="inline-flex items-center gap-2 text-accent hover:text-accent-hover transition-colors font-medium"
              >
                Learn more
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            <div className={`${feature.reverse ? 'lg:order-1' : ''}`}>
              <div className="bg-bg-secondary rounded-2xl border border-border-subtle p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
                <FeatureVisual index={index} />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="absolute bottom-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-accent/20 to-transparent" />
    </section>
  );
}

function SERPMonitorVisual() {
  const ranks = [6, 5, 5, 4, 4, 5, 4, 3, 4, 4, 3, 4];
  const [animatedHeights, setAnimatedHeights] = useState<number[]>(ranks.map(() => 0));
  const [animatedRank, setAnimatedRank] = useState(0);
  const hasAnimatedRef = useRef(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimatedRef.current) {
            hasAnimatedRef.current = true;
            const duration = 1500;
            const steps = 60;
            const interval = duration / steps;

            let currentStep = 0;
            timer = setInterval(() => {
              currentStep++;
              const progress = currentStep / steps;
              const easeOut = 1 - Math.pow(1 - progress, 3);

              setAnimatedHeights(ranks.map((rank) => Math.round((10 - rank) * 12 * easeOut)));
              setAnimatedRank(Math.round(4 * easeOut));

              if (currentStep >= steps) {
                clearInterval(timer);
                timer = undefined;
              }
            }, interval);
          }
        });
      },
      { threshold: 0.3 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      observer.disconnect();
      if (timer !== undefined) clearInterval(timer);
    };
  }, []);

  return (
    <div ref={ref} className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-text-primary font-medium">best seo tools 2025</span>
        <span className="text-accent font-semibold">#{animatedRank}</span>
      </div>
      <div className="h-32 flex items-end gap-1">
        {ranks.map((_, i) => (
          <div
            key={`bar-${i}`}
            className="flex-1 bg-gradient-to-t from-accent to-accent/20 rounded-t transition-all duration-100"
            style={{ height: `${animatedHeights[i]}%` }}
          />
        ))}
      </div>
      <p className="text-text-muted text-sm text-center">Last 12 hours</p>
    </div>
  );
}

function DatacenterVisual() {
  const datacenters = [
    { name: 'US-East', rank: 6 },
    { name: 'US-West', rank: 3 },
    { name: 'EU-Central', rank: 3 },
    { name: 'EU-West', rank: 6 },
    { name: 'APAC-Tokyo', rank: 7 },
    { name: 'APAC-Sydney', rank: 7 }
  ];

  const [animatedRanks, setAnimatedRanks] = useState<number[]>(datacenters.map(() => 0));
  const [consensusRank, setConsensusRank] = useState(0);
  const hasAnimatedRef = useRef(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimatedRef.current) {
            hasAnimatedRef.current = true;
            const duration = 1500;
            const steps = 60;
            const interval = duration / steps;

            let currentStep = 0;
            timer = setInterval(() => {
              currentStep++;
              const progress = currentStep / steps;
              const easeOut = 1 - Math.pow(1 - progress, 3);

              setAnimatedRanks(datacenters.map((dc) => Math.round(dc.rank * easeOut)));
              setConsensusRank(Math.round(4 * easeOut));

              if (currentStep >= steps) {
                clearInterval(timer);
                timer = undefined;
              }
            }, interval);
          }
        });
      },
      { threshold: 0.3 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      observer.disconnect();
      if (timer !== undefined) clearInterval(timer);
    };
  }, []);

  return (
    <div ref={ref} className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {datacenters.map((dc, i) => (
          <div key={dc.name} className="bg-bg-tertiary rounded-lg p-3 text-center">
            <p className="text-text-muted text-xs mb-1">{dc.name}</p>
            <p className="text-text-primary font-semibold">#{animatedRanks[i]}</p>
          </div>
        ))}
      </div>
      <div className="text-center pt-2">
        <span className="text-text-muted text-sm">Consensus: </span>
        <span className="text-accent font-semibold">#{consensusRank}</span>
      </div>
    </div>
  );
}

function AIEngineVisual() {
  const platforms = [
    { platform: 'ChatGPT', score: 78, color: 'bg-accent' },
    { platform: 'Gemini', score: 65, color: 'bg-accent-2' },
    { platform: 'Claude', score: 82, color: 'bg-blue-400' },
    { platform: 'Google AI', score: 71, color: 'bg-accent' }
  ];

  const [animatedScores, setAnimatedScores] = useState<number[]>(platforms.map(() => 0));
  const hasAnimatedRef = useRef(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimatedRef.current) {
            hasAnimatedRef.current = true;
            const duration = 1500;
            const steps = 60;
            const interval = duration / steps;

            let currentStep = 0;
            timer = setInterval(() => {
              currentStep++;
              const progress = currentStep / steps;
              const easeOut = 1 - Math.pow(1 - progress, 3);

              setAnimatedScores(platforms.map((p) => Math.round(p.score * easeOut)));

              if (currentStep >= steps) {
                clearInterval(timer);
                timer = undefined;
              }
            }, interval);
          }
        });
      },
      { threshold: 0.3 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      observer.disconnect();
      if (timer !== undefined) clearInterval(timer);
    };
  }, []);

  return (
    <div ref={ref} className="space-y-4">
      {platforms.map((item, index) => (
        <div key={item.platform}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-text-secondary text-sm">{item.platform}</span>
            <span className="text-text-primary font-medium">{animatedScores[index]}%</span>
          </div>
          <div className="h-2 bg-bg-tertiary rounded-full overflow-hidden">
            <div
              className={`h-full ${item.color} rounded-full transition-all duration-100`}
              style={{ width: `${animatedScores[index]}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function FeatureVisual({ index }: { index: number }) {
  if (index === 0) {
    return <SERPMonitorVisual />;
  }

  if (index === 1) {
    return <DatacenterVisual />;
  }

  if (index === 2) {
    return <AIEngineVisual />;
  }

  return (
    <div className="space-y-3">
      {[
        { url: '/products/seo-tool', status: 'indexed', cache: true },
        { url: '/blog/ranking-guide', status: 'indexed', cache: true },
        { url: '/pricing', status: 'indexed', cache: false },
        { url: '/features/ai-tracker', status: 'pending', cache: false }
      ].map((item) => (
        <div key={item.url} className="flex items-center justify-between bg-bg-tertiary rounded-lg p-3">
          <span className="text-text-secondary text-sm font-mono truncate flex-1">{item.url}</span>
          <div className="flex items-center gap-3">
            <span className={`text-xs px-2 py-0.5 rounded ${
              item.status === 'indexed' ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'
            }`}>
              {item.status}
            </span>
            {item.cache && <Eye className="w-4 h-4 text-text-muted" />}
          </div>
        </div>
      ))}
    </div>
  );
}

function AIVisibilitySection() {
  const platforms = [
    { platform: 'Google AI Overview', score: 78, color: 'bg-accent' },
    { platform: 'ChatGPT', score: 65, color: 'bg-accent-2' },
    { platform: 'Claude', score: 82, color: 'bg-blue-400' },
    { platform: 'Gemini', score: 54, color: 'bg-warning' }
  ];

  const [animatedScores, setAnimatedScores] = useState<number[]>(platforms.map(() => 0));
  const [overallScore, setOverallScore] = useState(0);
  const hasAnimatedRef = useRef(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimatedRef.current) {
            hasAnimatedRef.current = true;
            const duration = 1500;
            const steps = 60;
            const interval = duration / steps;

            let currentStep = 0;
            timer = setInterval(() => {
              currentStep++;
              const progress = currentStep / steps;
              const easeOut = 1 - Math.pow(1 - progress, 3);

              setAnimatedScores(platforms.map((p) => Math.round(p.score * easeOut)));
              setOverallScore(Math.round(72 * easeOut));

              if (currentStep >= steps) {
                clearInterval(timer);
                timer = undefined;
              }
            }, interval);
          }
        });
      },
      { threshold: 0.3 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      observer.disconnect();
      if (timer !== undefined) clearInterval(timer);
    };
  }, []);

  return (
    <section className="py-24 px-6 bg-bg-secondary/50">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-2/10 border border-accent-2/20 mb-6">
              <Bot className="w-4 h-4 text-accent-2" />
              <span className="text-sm text-accent-2 font-medium">AI Search Intelligence</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-semibold mb-6 leading-tight">
              A top ranking means nothing if{' '}
              <span className="text-gradient-hero">AI doesn't cite you</span>
            </h2>
            <p className="text-text-secondary mb-8 leading-relaxed">
              In the zero-click era, over 50% of searches result in direct AI answers.
              We track your brand's presence across all major AI platforms — not just traditional rankings.
            </p>
            <div className="space-y-4">
              {[
                'ChatGPT & Claude citation tracking',
                'Google AI Overview presence monitoring',
                'Claude brand mention frequency',
                'Share of voice across AI platforms'
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-accent-2 flex-shrink-0" />
                  <span className="text-text-primary">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div ref={sectionRef} className="bg-bg-secondary rounded-2xl border border-border-subtle p-6">
            <h3 className="text-lg font-semibold mb-6 text-text-primary">AI Visibility Dashboard</h3>
            <div className="space-y-6">
              {platforms.map((item, index) => (
                <div key={item.platform}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-text-secondary">{item.platform}</span>
                    <span className="text-text-primary font-semibold font-data">{animatedScores[index]}%</span>
                  </div>
                  <div className="h-2 bg-bg-tertiary rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.color} rounded-full transition-all duration-100`}
                      style={{ width: `${animatedScores[index]}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 pt-6 border-t border-border-subtle flex items-center justify-between">
              <span className="text-text-muted">Overall AI Visibility</span>
              <span className="text-3xl font-bold text-accent-2 font-data">{overallScore}%</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SocialProofSection() {
  const testimonials = [
    {
      quote: "Finally, a rank tracker that shows me what's actually happening across different Google datacenters. The consensus ranking feature is a game-changer.",
      author: 'Sarah Chen',
      role: 'Head of SEO, TechScale',
      avatar: 'SC'
    },
    {
      quote: "The AI visibility tracking helped us discover we were being cited by ChatGPT 40% less than our competitors. We fixed our content strategy and saw immediate results.",
      author: 'Marcus Johnson',
      role: 'SEO Director, GrowthLabs',
      avatar: 'MJ'
    },
    {
      quote: "I've used every major rank tracker out there. RankPulse is the only one that gives me the full picture with multi-DC precision and AI metrics.",
      author: 'Elena Rodriguez',
      role: 'Founder, SEO Consulting Co',
      avatar: 'ER'
    },
    {
      quote: "The multi-datacenter approach finally solved our ranking discrepancy issues. We now know exactly where we stand globally.",
      author: 'David Kim',
      role: 'VP of Marketing, ScaleUp Inc',
      avatar: 'DK'
    },
    {
      quote: "Being able to track AI citations alongside traditional rankings gave us insights no other tool could provide. Essential for modern SEO.",
      author: 'Amanda Foster',
      role: 'SEO Lead, Digital First Agency',
      avatar: 'AF'
    },
    {
      quote: "The instant check feature saved us countless hours. Real-time verification across all datacenters in seconds.",
      author: 'James Liu',
      role: 'Technical SEO, Enterprise Corp',
      avatar: 'JL'
    }
  ];

  return (
    <section className="py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-semibold mb-4">
            Trusted by SEO Professionals
          </h2>
          <p className="text-text-secondary">
            See what industry experts say about RankPulse
          </p>
        </div>
      </div>

      <div className="relative overflow-hidden">
        <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-bg-primary to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-bg-primary to-transparent z-10 pointer-events-none" />

        <div className="animate-marquee flex">
          <div className="flex gap-6 pr-6">
            {testimonials.map((testimonial, index) => (
              <div
                key={`first-${testimonial.author}-${index}`}
                className="flex-shrink-0 w-[380px] h-[220px] bg-bg-secondary rounded-xl border border-border-subtle p-6 hover:border-accent/30 transition-colors relative"
              >
                <p className="text-text-secondary leading-relaxed">"{testimonial.quote}"</p>
                <div className="flex items-center gap-3 absolute bottom-6 left-6 right-6">
                  <div className="w-10 h-10 rounded-full bg-accent-soft flex items-center justify-center text-accent font-semibold text-sm flex-shrink-0">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <p className="text-text-primary font-medium">{testimonial.author}</p>
                    <p className="text-text-muted text-sm">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-6 pr-6">
            {testimonials.map((testimonial, index) => (
              <div
                key={`second-${testimonial.author}-${index}`}
                className="flex-shrink-0 w-[380px] h-[220px] bg-bg-secondary rounded-xl border border-border-subtle p-6 hover:border-accent/30 transition-colors relative"
              >
                <p className="text-text-secondary leading-relaxed">"{testimonial.quote}"</p>
                <div className="flex items-center gap-3 absolute bottom-6 left-6 right-6">
                  <div className="w-10 h-10 rounded-full bg-accent-soft flex items-center justify-center text-accent font-semibold text-sm flex-shrink-0">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <p className="text-text-primary font-medium">{testimonial.author}</p>
                    <p className="text-text-muted text-sm">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function PricingSection({ onGetStarted }: { onGetStarted: () => void }) {
  const plans = [
    {
      name: 'Free',
      price: '$0',
      period: '/forever',
      description: 'Perfect for trying RankPulse',
      features: [
        '10 keywords',
        '3 instant checks/month',
        '5 datacenter coverage',
        'Basic AI visibility',
        'Email support'
      ],
      cta: 'Get Started Free',
      highlighted: false
    },
    {
      name: 'Pro',
      price: '$10',
      originalPrice: '$25',
      period: '/month',
      description: 'For growing SEO teams',
      features: [
        '500 keywords',
        'Unlimited instant checks',
        '15 datacenter coverage',
        'Full AI visibility suite',
        'Slack & email alerts',
        'API access',
        'Priority support'
      ],
      cta: 'Start 14-Day Trial',
      highlighted: true
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      description: 'For agencies & large teams',
      features: [
        'Unlimited keywords',
        'White-label reports',
        'Dedicated account manager',
        'Custom integrations',
        'SLA guarantee',
        'Team management',
        'SSO/SAML'
      ],
      cta: 'Contact Sales',
      highlighted: false
    }
  ];

  return (
    <section id="pricing" className="py-24 px-6 bg-bg-secondary/50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-semibold mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-text-secondary">
            Start free, upgrade when you're ready
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative p-6 rounded-2xl border transition-all duration-300 ${
                plan.highlighted
                  ? 'bg-bg-secondary border-accent shadow-accent-glow scale-105 lg:-translate-y-2'
                  : 'bg-bg-secondary border-border-subtle'
              }`}
            >
              {plan.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-green-500 text-white text-xs font-medium rounded-full">
                  60% OFF
                </div>
              )}
              <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
              <div className="flex flex-col mb-2">
                {plan.originalPrice && (
                  <span className="text-lg text-text-muted line-through">{plan.originalPrice}/mo</span>
                )}
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold font-data">{plan.price}</span>
                  {plan.period && <span className="text-text-muted">{plan.period}</span>}
                </div>
              </div>
              <p className="text-text-secondary text-sm mb-6">{plan.description}</p>
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-text-secondary text-sm">
                    <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={onGetStarted}
                className={`w-full py-3 rounded-xl font-medium transition-all ${
                  plan.highlighted
                    ? 'btn-gradient text-white shadow-accent-glow hover:shadow-accent-glow-lg'
                    : 'bg-bg-tertiary hover:bg-border-subtle text-text-primary'
                }`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQSection() {
  const faqs = [
    {
      q: 'How does multi-datacenter tracking work?',
      a: 'Google routes search queries through multiple datacenters worldwide. We query 15 major DCs simultaneously and calculate a consensus ranking using a weighted median algorithm.'
    },
    {
      q: 'What AI platforms do you track?',
      a: 'We monitor brand citations in ChatGPT, Claude, Gemini, and Google AI Overviews. We track mention frequency, sentiment, and share of voice.'
    },
    {
      q: 'Is my data secure?',
      a: 'Yes. We use bank-level encryption and are GDPR compliant. We only query public search results and never store your crawl content without consent.'
    },
    {
      q: 'Can I try before I buy?',
      a: 'Absolutely! Our free tier includes 10 keywords and 3 instant checks per month. No credit card required to get started.'
    }
  ];

  return (
    <section id="faq" className="py-24 px-6">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-semibold mb-4">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq) => (
            <div
              key={faq.q}
              className="bg-bg-secondary rounded-xl border border-border-subtle p-6"
            >
              <h3 className="text-text-primary font-medium mb-2">{faq.q}</h3>
              <p className="text-text-secondary leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCTASection({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <section className="py-24 px-6 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-accent/10 rounded-full blur-[150px]" />
      </div>
      <div className="max-w-4xl mx-auto text-center relative">
        <h2 className="text-3xl md:text-4xl font-semibold mb-6">
          Ready to see where you{' '}
          <span className="text-gradient-hero">really rank?</span>
        </h2>
        <p className="text-text-secondary text-lg mb-10 max-w-2xl mx-auto">
          Join thousands of SEO professionals who trust RankPulse for accurate, multi-datacenter rankings and AI visibility tracking.
        </p>
        <button
          onClick={onGetStarted}
          className="inline-flex items-center gap-2 px-8 py-4 btn-gradient text-white font-semibold text-lg rounded-xl transition-all shadow-accent-glow hover:shadow-accent-glow-lg"
        >
          <span>Get started — it's FREE</span>
          <ArrowRight className="w-5 h-5" />
        </button>
        <p className="mt-6 text-text-muted text-sm flex items-center justify-center gap-6">
          <span className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            GDPR compliant
          </span>
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            No credit card
          </span>
        </p>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="py-12 px-6 border-t border-border-subtle">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg btn-gradient flex items-center justify-center">
                <BarChart3 className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-semibold">RankPulse</span>
            </div>
            <p className="text-text-muted text-sm">
              Multi-datacenter SEO intelligence for the AI search era.
            </p>
          </div>

          <div>
            <h4 className="text-text-primary font-medium mb-4">Product</h4>
            <ul className="space-y-2 text-text-muted text-sm">
              <li><a href="#features" className="hover:text-text-primary transition-colors">Rank Tracker</a></li>
              <li><a href="#how-it-works" className="hover:text-text-primary transition-colors">Instant Check</a></li>
              <li><a href="#features" className="hover:text-text-primary transition-colors">AI Engine</a></li>
              <li><a href="#pricing" className="hover:text-text-primary transition-colors">API</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-text-primary font-medium mb-4">Company</h4>
            <ul className="space-y-2 text-text-muted text-sm">
              <li><span className="hover:text-text-primary transition-colors cursor-default">About</span></li>
              <li><span className="hover:text-text-primary transition-colors cursor-default">Blog</span></li>
              <li><span className="hover:text-text-primary transition-colors cursor-default">Careers</span></li>
              <li><span className="hover:text-text-primary transition-colors cursor-default">Contact</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-text-primary font-medium mb-4">Legal</h4>
            <ul className="space-y-2 text-text-muted text-sm">
              <li><span className="text-text-muted cursor-default">Privacy Policy</span></li>
              <li><span className="text-text-muted cursor-default">Terms of Service</span></li>
              <li><span className="text-text-muted cursor-default">Cookie Policy</span></li>
              <li><span className="text-text-muted cursor-default">GDPR</span></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-border-subtle flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-text-muted text-sm">
            &copy; {new Date().getFullYear()} RankPulse. All rights reserved.
          </p>
          <p className="text-text-muted text-sm">
            We only query public search results — we do not store crawl content without consent.
          </p>
        </div>
      </div>
    </footer>
  );
}
