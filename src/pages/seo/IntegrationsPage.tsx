import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SEOHead } from '../../components/seo/SEOHead';
import { BreadcrumbJsonLd } from '../../components/seo/JsonLd';
import { integrations, getAllCategories } from '../../data/integrations';
import { Header } from '../../components/layout/Header';
import { Search, BarChart3, FileText, Zap, TrendingUp, Users, Share2 } from 'lucide-react';

const categoryIcons: Record<string, typeof BarChart3> = {
  'analytics': BarChart3,
  'reporting': FileText,
  'automation': Zap,
  'data-visualization': TrendingUp,
  'crm': Users,
  'collaboration': Share2
};

const categoryLabels = {
  'analytics': 'Analytics',
  'reporting': 'Reporting',
  'automation': 'Automation',
  'data-visualization': 'Data Visualization',
  'crm': 'CRM',
  'collaboration': 'Collaboration'
};

export function IntegrationsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = getAllCategories();

  const filteredIntegrations = integrations.filter(integration => {
    const matchesSearch = searchQuery === '' ||
      integration.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      integration.partner.toLowerCase().includes(searchQuery.toLowerCase()) ||
      integration.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'all' || integration.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background-primary">
      <SEOHead
        title="RankPulse Integrations - Connect Your SEO Stack"
        description="Integrate RankPulse with Google Analytics, Looker Studio, Slack, Zapier, and more. Connect your rank tracking data with your favorite tools."
        canonical="https://rankpulse.io/integrations"
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://rankpulse.io' },
          { name: 'Integrations', url: 'https://rankpulse.io/integrations' }
        ]}
      />
      <Header title="Integrations" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <nav className="mb-6 flex items-center gap-2 text-sm text-text-secondary">
          <Link to="/" className="hover:text-primary-base">Home</Link>
          <span>/</span>
          <span className="text-text-primary">Integrations</span>
        </nav>

        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-text-primary mb-4">
            RankPulse Integrations
          </h1>
          <p className="text-xl text-text-secondary max-w-3xl mx-auto">
            Connect RankPulse with your favorite tools. Send ranking data to Google Analytics, automate workflows with Zapier,
            receive Slack notifications, and build beautiful reports in Looker Studio.
          </p>
        </div>

        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-tertiary w-5 h-5" />
            <input
              type="text"
              placeholder="Search integrations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-background-secondary border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-base text-text-primary"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-primary-base text-white'
                  : 'bg-background-secondary text-text-secondary hover:bg-background-tertiary'
              }`}
            >
              All Integrations
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-primary-base text-white'
                    : 'bg-background-secondary text-text-secondary hover:bg-background-tertiary'
                }`}
              >
                {categoryLabels[cat]}
              </button>
            ))}
          </div>
        </div>

        {filteredIntegrations.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-text-secondary">No integrations found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredIntegrations.map(integration => {
              const Icon = categoryIcons[integration.category] || BarChart3;
              return (
                <Link
                  key={integration.id}
                  to={`/integrations/${integration.slug}`}
                  className="bg-background-secondary border border-border-primary rounded-lg p-6 hover:border-primary-base transition-colors group"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="p-3 bg-primary-base/10 rounded-lg">
                      <Icon className="w-6 h-6 text-primary-base" />
                    </div>
                    <div className="flex-1">
                      <span className="text-xs font-medium px-2 py-1 bg-background-tertiary rounded text-text-secondary">
                        {categoryLabels[integration.category]}
                      </span>
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold text-text-primary group-hover:text-primary-base transition-colors mb-2">
                    {integration.partner}
                  </h3>
                  <p className="text-text-secondary mb-4">
                    {integration.shortDescription}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-text-tertiary">
                    <span>Available in:</span>
                    <span className="font-medium text-text-secondary">{integration.availableIn.join(', ')}</span>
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
              Need a custom integration?
            </h2>
            <p className="text-text-secondary mb-6 max-w-2xl mx-auto">
              Use our REST API to build custom integrations with RankPulse. Full API documentation and code examples available.
            </p>
            <Link
              to="/register"
              className="inline-block px-6 py-3 bg-primary-base text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors"
            >
              View API Documentation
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
