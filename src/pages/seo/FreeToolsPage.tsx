import { Link } from 'react-router-dom';
import { SEOHead } from '../../components/seo/SEOHead';
import { BreadcrumbJsonLd, FAQPageJsonLd } from '../../components/seo/JsonLd';
import { Header } from '../../components/layout/Header';
import { Search, Zap, BarChart3, Globe, CheckCircle2, ArrowRight, HelpCircle } from 'lucide-react';
import { useState } from 'react';

const faqs = [
  {
    question: 'What is the RankPulse SERP checker?',
    answer: 'The RankPulse SERP checker is a powerful tool that checks your Google rankings across 15 datacenters simultaneously. It shows your current ranking positions, datacenter spread, SERP features, and consensus ranking to give you the most accurate picture of your search visibility.'
  },
  {
    question: 'How accurate is the RankPulse SERP checker?',
    answer: 'RankPulse checks rankings across 15 Google datacenters and uses a consensus algorithm to provide the most accurate ranking data available. Unlike tools that check only one datacenter, our multi-datacenter approach eliminates false positives from datacenter volatility and gives you a true picture of your search visibility.'
  },
  {
    question: 'Is there a free trial available?',
    answer: 'Yes! RankPulse offers a free trial that includes unlimited instant SERP checks across all 15 Google datacenters. Simply create a free account to start checking your rankings with the most accurate multi-datacenter SERP checker available.'
  },
  {
    question: 'What is the difference between the free trial and paid plans?',
    answer: 'The free trial includes instant, on-demand rank checks for any keyword. Paid plans add automated daily tracking, historical rank data, alerts for ranking changes, indexing monitoring, and higher keyword limits. Paid plans are ideal for ongoing SEO monitoring and tracking rank movements over time.'
  },
  {
    question: 'How many SERP checks can I perform?',
    answer: 'During your free trial, you can perform unlimited instant SERP checks. Paid plans starting at $29/month add automated daily tracking, historical data, and advanced features like ranking alerts and indexing monitoring.'
  },
  {
    question: 'What is multi-datacenter rank tracking?',
    answer: 'Multi-datacenter rank tracking checks your rankings across multiple Google datacenters (RankPulse checks 15). Different datacenters can show different rankings, and checking multiple datacenters gives you a more accurate, consensus-based ranking position rather than relying on a single data point that may not reflect what most users see.'
  }
];

export function FreeToolsPage() {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-background-primary">
      <SEOHead
        title="Free SERP Checker - Check Google Rankings Instantly"
        description="Free SERP checker tool with multi-datacenter accuracy. Check your Google rankings across 15 datacenters with our consensus algorithm. Start your free trial today."
        canonical="https://rankpulse.io/tools/serp-checker"
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://rankpulse.io' },
          { name: 'Free Tools', url: 'https://rankpulse.io/tools/serp-checker' }
        ]}
      />
      <FAQPageJsonLd faqs={faqs} />
      <Header title="Free Tools" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <nav className="mb-6 flex items-center gap-2 text-sm text-text-secondary">
          <Link to="/" className="hover:text-primary-base">Home</Link>
          <span>/</span>
          <span className="text-text-primary">Free SERP Checker</span>
        </nav>

        <div className="text-center mb-12">
          <div className="inline-block px-4 py-2 bg-primary-base/10 rounded-full text-primary-base font-semibold text-sm mb-4">
            Free Trial - 15 Datacenters - Instant Results
          </div>
          <h1 className="text-5xl font-bold text-text-primary mb-6">
            Free SERP Checker
          </h1>
          <p className="text-xl text-text-secondary max-w-3xl mx-auto mb-8">
            Check your Google rankings across 15 datacenters with the most accurate SERP checker available.
            Get consensus ranking data that eliminates datacenter volatility.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary-base text-white font-semibold text-lg rounded-lg hover:bg-primary-dark transition-colors"
          >
            <Search className="w-5 h-5" />
            Start Free Trial
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>

        <div className="bg-background-secondary border border-border-primary rounded-lg p-8 mb-12">
          <h2 className="text-2xl font-bold text-text-primary mb-6 text-center">
            Why Choose RankPulse's SERP Checker?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-base/10 rounded-lg mb-4">
                <Globe className="w-8 h-8 text-primary-base" />
              </div>
              <h3 className="font-semibold text-text-primary mb-2">15 Datacenters</h3>
              <p className="text-text-secondary text-sm">
                We check 15 Google datacenters to give you the most accurate ranking data, not just one datacenter like other tools.
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-base/10 rounded-lg mb-4">
                <Zap className="w-8 h-8 text-primary-base" />
              </div>
              <h3 className="font-semibold text-text-primary mb-2">Instant Results</h3>
              <p className="text-text-secondary text-sm">
                Get your rankings in seconds. No waiting, no delays. Just instant, accurate data from 15 datacenters.
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-base/10 rounded-lg mb-4">
                <BarChart3 className="w-8 h-8 text-primary-base" />
              </div>
              <h3 className="font-semibold text-text-primary mb-2">Consensus Ranking</h3>
              <p className="text-text-secondary text-sm">
                Our proprietary algorithm calculates your true ranking by analyzing all datacenter results.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-background-secondary border border-border-primary rounded-lg p-8 mb-12">
          <h2 className="text-2xl font-bold text-text-primary mb-6">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 bg-primary-base text-white rounded-full flex items-center justify-center font-bold">
                1
              </div>
              <div>
                <h3 className="font-semibold text-text-primary mb-2">Enter Your Keyword</h3>
                <p className="text-text-secondary text-sm">
                  Type in the keyword you want to check rankings for. No account needed.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 bg-primary-base text-white rounded-full flex items-center justify-center font-bold">
                2
              </div>
              <div>
                <h3 className="font-semibold text-text-primary mb-2">We Check 15 Datacenters</h3>
                <p className="text-text-secondary text-sm">
                  Our system queries 15 Google datacenters in seconds to gather comprehensive ranking data.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 bg-primary-base text-white rounded-full flex items-center justify-center font-bold">
                3
              </div>
              <div>
                <h3 className="font-semibold text-text-primary mb-2">Get Accurate Results</h3>
                <p className="text-text-secondary text-sm">
                  See your consensus ranking, datacenter spread, and SERP features instantly.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-background-secondary border border-border-primary rounded-lg p-8 mb-12">
          <h2 className="text-2xl font-bold text-text-primary mb-6">
            Key Features
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-success flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-text-primary mb-1">Multi-Datacenter Accuracy</h3>
                <p className="text-text-secondary text-sm">
                  Check rankings across 15 Google datacenters for the most accurate position data
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-success flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-text-primary mb-1">Datacenter Spread Analysis</h3>
                <p className="text-text-secondary text-sm">
                  See how your rankings vary across different datacenters to identify inconsistencies
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-success flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-text-primary mb-1">SERP Features Detection</h3>
                <p className="text-text-secondary text-sm">
                  Identify featured snippets, knowledge panels, and other SERP features for your keywords
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-success flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-text-primary mb-1">Free Trial Available</h3>
                <p className="text-text-secondary text-sm">
                  Start checking rankings immediately with a free trial account - no credit card required
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-success flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-text-primary mb-1">Mobile & Desktop Rankings</h3>
                <p className="text-text-secondary text-sm">
                  Check rankings for both mobile and desktop search results
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-success flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-text-primary mb-1">Competitor Analysis</h3>
                <p className="text-text-secondary text-sm">
                  See which competitors are ranking for your target keywords
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-primary-base/10 to-primary-light/10 border border-primary-base/20 rounded-lg p-8 mb-12">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              Need Automated Daily Tracking?
            </h2>
            <p className="text-text-secondary mb-6 max-w-2xl mx-auto">
              Upgrade to a paid plan for automated daily rank tracking, historical data, ranking alerts,
              and unlimited keywords starting at just $29/month.
            </p>
            <Link
              to="/login"
              className="inline-block px-6 py-3 bg-primary-base text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors"
            >
              Start Free Trial
            </Link>
          </div>
        </div>

        <div className="bg-background-secondary border border-border-primary rounded-lg p-8">
          <div className="flex items-center gap-3 mb-6">
            <HelpCircle className="w-6 h-6 text-primary-base" />
            <h2 className="text-2xl font-bold text-text-primary">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div key={index} className="border-b border-border-primary pb-4 last:border-0">
                <button
                  onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                  className="w-full flex items-center justify-between text-left py-2 hover:text-primary-base transition-colors"
                >
                  <h3 className="font-semibold text-text-primary pr-4">{faq.question}</h3>
                  <ArrowRight
                    className={`w-5 h-5 text-text-tertiary flex-shrink-0 transition-transform ${
                      expandedFaq === index ? 'rotate-90' : ''
                    }`}
                  />
                </button>
                {expandedFaq === index && (
                  <p className="text-text-secondary mt-2 leading-relaxed">{faq.answer}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-background-secondary border-t border-border-primary py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              Ready to check your rankings?
            </h2>
            <p className="text-text-secondary mb-6 max-w-2xl mx-auto">
              Start your free trial and check your Google rankings across 15 datacenters
              with the most accurate SERP checker available.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-8 py-4 bg-primary-base text-white font-semibold text-lg rounded-lg hover:bg-primary-dark transition-colors"
            >
              <Search className="w-5 h-5" />
              Start Free Trial
            </Link>
          </div>
        </div>
      </div>

      <footer className="bg-background-secondary border-t border-border-primary py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-semibold text-text-primary mb-4">Product</h4>
              <ul className="space-y-2">
                <li><Link to="/tools/serp-checker" className="text-text-secondary hover:text-primary-base">SERP Checker</Link></li>
                <li><Link to="/compare" className="text-text-secondary hover:text-primary-base">Comparisons</Link></li>
                <li><Link to="/glossary" className="text-text-secondary hover:text-primary-base">Glossary</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-text-primary mb-4">Resources</h4>
              <ul className="space-y-2">
                <li><Link to="/examples" className="text-text-secondary hover:text-primary-base">Examples</Link></li>
                <li><Link to="/integrations" className="text-text-secondary hover:text-primary-base">Integrations</Link></li>
              </ul>
            </div>
          </div>
          <div className="text-center text-text-tertiary text-sm">
            <p>&copy; {new Date().getFullYear()} RankPulse. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
