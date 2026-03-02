import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SEOHead } from '../../components/seo/SEOHead';
import { BreadcrumbJsonLd } from '../../components/seo/JsonLd';
import { examples, getAllCategories, getAllIndustries } from '../../data/examples';
import { Header } from '../../components/layout/Header';
import { Search, TrendingUp, Target, Lightbulb, BarChart3 } from 'lucide-react';

const categoryIcons: Record<string, typeof Target> = {
  'serp-tracking': Target,
  'rank-monitoring': TrendingUp,
  'seo-strategy': Lightbulb,
  'datacenter-analysis': BarChart3
};

const categoryLabels = {
  'serp-tracking': 'SERP Tracking',
  'rank-monitoring': 'Rank Monitoring',
  'seo-strategy': 'SEO Strategy',
  'datacenter-analysis': 'Datacenter Analysis'
};

export function ExamplesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('all');

  const categories = getAllCategories();
  const industries = getAllIndustries();

  const filteredExamples = examples.filter(example => {
    const matchesSearch = searchQuery === '' ||
      example.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      example.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      example.industry?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'all' || example.category === selectedCategory;
    const matchesIndustry = selectedIndustry === 'all' || example.industry === selectedIndustry;

    return matchesSearch && matchesCategory && matchesIndustry;
  });

  return (
    <div className="min-h-screen bg-background-primary">
      <SEOHead
        title="SERP Tracking Examples & Case Studies"
        description="Real-world examples of successful SERP tracking and rank monitoring strategies. Learn from case studies across e-commerce, SaaS, local SEO, and more."
        canonical="https://rankpulse.io/examples"
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://rankpulse.io' },
          { name: 'Examples', url: 'https://rankpulse.io/examples' }
        ]}
      />
      <Header title="Examples" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <nav className="mb-6 flex items-center gap-2 text-sm text-text-secondary">
          <Link to="/" className="hover:text-primary-base">Home</Link>
          <span>/</span>
          <span className="text-text-primary">Examples</span>
        </nav>

        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-text-primary mb-4">
            SERP Tracking Examples & Case Studies
          </h1>
          <p className="text-xl text-text-secondary max-w-3xl mx-auto">
            Real-world examples of how businesses use multi-datacenter rank tracking to improve SEO performance,
            eliminate ranking volatility, and make data-driven optimization decisions.
          </p>
        </div>

        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-tertiary w-5 h-5" />
            <input
              type="text"
              placeholder="Search examples..."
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

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">Industry</label>
              <select
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
                className="px-4 py-2 bg-background-secondary border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-base text-text-primary"
              >
                <option value="all">All Industries</option>
                {industries.map(ind => (
                  <option key={ind} value={ind}>{ind}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {filteredExamples.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-text-secondary">No examples found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {filteredExamples.map(example => {
              const Icon = categoryIcons[example.category] || Target;
              return (
                <Link
                  key={example.id}
                  to={`/examples/${example.slug}`}
                  className="bg-background-secondary border border-border-primary rounded-lg p-6 hover:border-primary-base transition-colors group"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="p-2 bg-primary-base/10 rounded-lg">
                      <Icon className="w-6 h-6 text-primary-base" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-medium px-2 py-1 bg-background-tertiary rounded text-text-secondary">
                          {categoryLabels[example.category]}
                        </span>
                        {example.industry && (
                          <span className="text-xs font-medium px-2 py-1 bg-primary-base/10 rounded text-primary-base">
                            {example.industry}
                          </span>
                        )}
                      </div>
                      <h3 className="text-xl font-semibold text-text-primary group-hover:text-primary-base transition-colors mb-2">
                        {example.title}
                      </h3>
                      <p className="text-text-secondary line-clamp-2 mb-4">
                        {example.description}
                      </p>
                      <div className="space-y-1">
                        {example.results.slice(0, 2).map((result, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-sm text-text-secondary">
                            <span className="text-success mt-0.5">✓</span>
                            <span>{result}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <div className="bg-background-secondary border-t border-border-primary py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              Ready to achieve similar results?
            </h2>
            <p className="text-text-secondary mb-6 max-w-2xl mx-auto">
              Start tracking your rankings across 15 Google datacenters with RankPulse's consensus algorithm.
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
