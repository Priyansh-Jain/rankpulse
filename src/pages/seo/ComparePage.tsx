import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SEOHead } from '../../components/seo/SEOHead';
import { BreadcrumbJsonLd } from '../../components/seo/JsonLd';
import { comparisons } from '../../data/comparisons';
import { Header } from '../../components/layout/Header';
import { Search, GitCompare, Target, CheckCircle2 } from 'lucide-react';

export function ComparePage() {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredComparisons = comparisons.filter(comparison =>
    searchQuery === '' ||
    comparison.competitor.toLowerCase().includes(searchQuery.toLowerCase()) ||
    comparison.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    comparison.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background-primary">
      <SEOHead
        title="RankPulse Comparisons - Compare Rank Tracking Tools"
        description="Compare RankPulse with SEMrush, Ahrefs, AccuRanker, SERPWatcher, and other rank tracking tools. See detailed feature comparisons, pricing, and which tool is right for you."
        canonical="https://rankpulse.io/compare"
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://rankpulse.io' },
          { name: 'Comparisons', url: 'https://rankpulse.io/compare' }
        ]}
      />
      <Header title="Compare" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <nav className="mb-6 flex items-center gap-2 text-sm text-text-secondary">
          <Link to="/" className="hover:text-primary-base">Home</Link>
          <span>/</span>
          <span className="text-text-primary">Comparisons</span>
        </nav>

        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-text-primary mb-4">
            RankPulse vs The Competition
          </h1>
          <p className="text-xl text-text-secondary max-w-3xl mx-auto">
            See how RankPulse's multi-datacenter rank tracking compares to other popular SEO tools.
            Detailed feature comparisons, pricing analysis, and honest recommendations.
          </p>
        </div>

        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-tertiary w-5 h-5" />
            <input
              type="text"
              placeholder="Search comparisons..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-background-secondary border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-base text-text-primary"
            />
          </div>
        </div>

        {filteredComparisons.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-text-secondary">No comparisons found matching your search.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {filteredComparisons.map(comparison => (
              <Link
                key={comparison.id}
                to={`/compare/${comparison.slug}`}
                className="bg-background-secondary border border-border-primary rounded-lg p-6 hover:border-primary-base transition-colors group"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="p-2 bg-primary-base/10 rounded-lg">
                    <GitCompare className="w-6 h-6 text-primary-base" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-text-primary group-hover:text-primary-base transition-colors mb-2">
                      RankPulse vs {comparison.competitor}
                    </h3>
                    <p className="text-text-secondary mb-4">
                      {comparison.description}
                    </p>
                    <div className="space-y-2">
                      {comparison.keyDifferentiators.slice(0, 3).map((diff, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-sm text-text-secondary">
                          <CheckCircle2 className="w-4 h-4 text-success mt-0.5 flex-shrink-0" />
                          <span>{diff}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="pt-4 border-t border-border-primary flex items-center justify-between">
                  <div className="text-sm text-text-tertiary">
                    View detailed comparison
                  </div>
                  <Target className="w-4 h-4 text-primary-base" />
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-12 bg-background-secondary border border-border-primary rounded-lg p-8">
          <h2 className="text-2xl font-bold text-text-primary mb-4 text-center">
            Why RankPulse is Different
          </h2>
          <div className="grid md:grid-cols-3 gap-6 mt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-base mb-2">15</div>
              <div className="text-sm text-text-secondary">Google Datacenters Tracked</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-base mb-2">99.7%</div>
              <div className="text-sm text-text-secondary">Rank Tracking Accuracy</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-base mb-2">79%</div>
              <div className="text-sm text-text-secondary">Lower Cost vs Competitors</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-background-secondary border-t border-border-primary py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              Ready to experience the RankPulse difference?
            </h2>
            <p className="text-text-secondary mb-6 max-w-2xl mx-auto">
              Join thousands of SEO professionals using RankPulse for accurate, multi-datacenter rank tracking.
            </p>
            <Link
              to="/login"
              className="inline-block px-6 py-3 bg-primary-base text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors"
            >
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
