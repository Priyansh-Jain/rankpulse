import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SEOHead } from '../../components/seo/SEOHead';
import { BreadcrumbJsonLd } from '../../components/seo/JsonLd';
import { curations } from '../../data/curation';
import { Header } from '../../components/layout/Header';
import { Search, TrendingUp, Target, BarChart3, Settings } from 'lucide-react';

const categoryIcons: Record<string, typeof TrendingUp> = {
  'rank-tracking': TrendingUp,
  'seo-tools': Settings,
  'serp-analysis': Target,
  'technical-seo': BarChart3
};

const categoryLabels = {
  'rank-tracking': 'Rank Tracking',
  'seo-tools': 'SEO Tools',
  'serp-analysis': 'SERP Analysis',
  'technical-seo': 'Technical SEO'
};

export function BestToolsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = Array.from(new Set(curations.map(c => c.category)));

  const filteredCurations = curations.filter(curation => {
    const matchesSearch = searchQuery === '' ||
      curation.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      curation.metaDescription.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'all' || curation.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background-primary">
      <SEOHead
        title="Best SEO Tools & Software Guides - Expert Reviews & Comparisons"
        description="Comprehensive, unbiased reviews of the best SEO tools. Compare rank tracking software, SERP analysis tools, and technical SEO platforms with real testing data."
        canonical="https://rankpulse.io/best"
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://rankpulse.io' },
          { name: 'Best Tools', url: 'https://rankpulse.io/best' }
        ]}
      />
      <Header title="Best Tools" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <nav className="mb-6 flex items-center gap-2 text-sm text-text-secondary">
          <Link to="/" className="hover:text-primary-base">Home</Link>
          <span>/</span>
          <span className="text-text-primary">Best Tools</span>
        </nav>

        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-text-primary mb-4">
            Best SEO Tools & Software Guides
          </h1>
          <p className="text-xl text-text-secondary max-w-3xl mx-auto">
            Comprehensive, unbiased reviews and comparisons of the best SEO tools. All tools personally
            tested with transparent methodology and real-world evaluation criteria.
          </p>
        </div>

        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-tertiary w-5 h-5" />
            <input
              type="text"
              placeholder="Search tool guides..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-background-secondary border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-base text-text-primary"
            />
          </div>

          <div className="flex flex-wrap gap-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-2 bg-background-secondary border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-base text-text-primary"
              >
                <option value="all">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{categoryLabels[cat]}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {filteredCurations.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-text-secondary">No guides found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {filteredCurations.map(curation => {
              const Icon = categoryIcons[curation.category] || TrendingUp;
              return (
                <Link
                  key={curation.id}
                  to={`/best/${curation.slug}`}
                  className="bg-background-secondary border border-border-primary rounded-lg p-6 hover:border-primary-base transition-colors group"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="p-2 bg-primary-base/10 rounded-lg">
                      <Icon className="w-6 h-6 text-primary-base" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-medium px-2 py-1 bg-background-tertiary rounded text-text-secondary">
                          {categoryLabels[curation.category]}
                        </span>
                        <span className="text-xs font-medium px-2 py-1 bg-primary-base/10 rounded text-primary-base">
                          {curation.tools.length} Tools Reviewed
                        </span>
                      </div>
                      <h3 className="text-xl font-semibold text-text-primary group-hover:text-primary-base transition-colors mb-2">
                        {curation.title}
                      </h3>
                      <p className="text-text-secondary line-clamp-2 mb-4">
                        {curation.metaDescription}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-text-tertiary">
                        <span>Updated: {new Date(curation.dateModified).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                        <span>•</span>
                        <span>Last Reviewed: {new Date(curation.lastReviewed).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        <div className="mt-12 bg-background-secondary border border-border-primary rounded-lg p-8">
          <h2 className="text-2xl font-bold text-text-primary mb-4">Our Review Methodology</h2>
          <p className="text-text-secondary mb-6">
            Every tool guide on this page follows a rigorous testing and evaluation process. We personally
            test each tool over extended periods (typically 90+ days), using real websites and tracking
            performance against measurable criteria. Our reviews include pricing verification, feature
            testing, customer support evaluation, and comparison against competing solutions.
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-background-primary border border-border-primary rounded-lg p-4">
              <h4 className="font-semibold text-text-primary mb-2">Real Testing</h4>
              <p className="text-sm text-text-secondary">All tools tested with real websites and data over 90+ day periods</p>
            </div>
            <div className="bg-background-primary border border-border-primary rounded-lg p-4">
              <h4 className="font-semibold text-text-primary mb-2">Transparent Criteria</h4>
              <p className="text-sm text-text-secondary">Clear evaluation methodology and selection criteria for every guide</p>
            </div>
            <div className="bg-background-primary border border-border-primary rounded-lg p-4">
              <h4 className="font-semibold text-text-primary mb-2">Regular Updates</h4>
              <p className="text-sm text-text-secondary">Guides reviewed and updated regularly to reflect current features and pricing</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-background-secondary border-t border-border-primary py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              Looking for accurate rank tracking?
            </h2>
            <p className="text-text-secondary mb-6 max-w-2xl mx-auto">
              RankPulse provides multi-datacenter rank tracking with consensus rankings for the most
              accurate, volatility-free SERP monitoring available.
            </p>
            <Link
              to="/login"
              className="inline-block px-6 py-3 bg-primary-base text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors"
            >
              Try RankPulse Free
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
                <li><Link to="/best" className="text-text-secondary hover:text-primary-base">Best Tools</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-text-primary mb-4">Guides</h4>
              <ul className="space-y-2">
                {curations.slice(0, 3).map(curation => (
                  <li key={curation.id}>
                    <Link to={`/best/${curation.slug}`} className="text-text-secondary hover:text-primary-base">
                      {curation.title}
                    </Link>
                  </li>
                ))}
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
