import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SEOHead } from '../../components/seo/SEOHead';
import { BreadcrumbJsonLd } from '../../components/seo/JsonLd';
import { glossaryTerms, getAllCategories, categoryLabels } from '../../data/glossary';
import { Header } from '../../components/layout/Header';
import { Search, BookOpen, Tag, TrendingUp, Settings, Server } from 'lucide-react';

const categoryIcons: Record<string, typeof BookOpen> = {
  'seo-basics': BookOpen,
  'rank-tracking': TrendingUp,
  'serp-features': Tag,
  'technical-seo': Settings,
  'google-infrastructure': Server
};

export function GlossaryPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = getAllCategories();

  const filteredTerms = glossaryTerms.filter(term => {
    const matchesSearch = searchQuery === '' ||
      term.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
      term.shortDefinition.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'all' || term.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const groupedTerms = categories.reduce((acc, category) => {
    acc[category] = filteredTerms.filter(term => term.category === category);
    return acc;
  }, {} as Record<string, typeof glossaryTerms>);

  return (
    <div className="min-h-screen bg-background-primary">
      <SEOHead
        title="SEO & Rank Tracking Glossary - Complete Guide"
        description="Comprehensive SEO and rank tracking glossary. Learn about SERP features, Google datacenters, consensus ranking, and technical SEO terms."
        canonical="https://rankpulse.io/glossary"
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://rankpulse.io' },
          { name: 'Glossary', url: 'https://rankpulse.io/glossary' }
        ]}
      />
      <Header title="Glossary" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <nav className="mb-6 flex items-center gap-2 text-sm text-text-secondary">
          <Link to="/" className="hover:text-primary-base">Home</Link>
          <span>/</span>
          <span className="text-text-primary">Glossary</span>
        </nav>

        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-text-primary mb-4">
            SEO & Rank Tracking Glossary
          </h1>
          <p className="text-xl text-text-secondary max-w-3xl mx-auto">
            Your complete guide to SEO terminology, rank tracking concepts, SERP features, and Google infrastructure.
            Learn the language of search engine optimization and multi-datacenter rank monitoring.
          </p>
        </div>

        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-tertiary w-5 h-5" />
            <input
              type="text"
              placeholder="Search glossary terms..."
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
              All Terms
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

        {filteredTerms.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-text-secondary">No glossary terms found matching your criteria.</p>
          </div>
        ) : selectedCategory === 'all' ? (
          <div className="space-y-12">
            {categories.map(category => {
              const categoryTerms = groupedTerms[category];
              if (categoryTerms.length === 0) return null;

              const Icon = categoryIcons[category] || BookOpen;
              return (
                <div key={category}>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-primary-base/10 rounded-lg">
                      <Icon className="w-6 h-6 text-primary-base" />
                    </div>
                    <h2 className="text-2xl font-bold text-text-primary">
                      {categoryLabels[category]}
                    </h2>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    {categoryTerms.map(term => (
                      <Link
                        key={term.id}
                        to={`/glossary/${term.slug}`}
                        className="bg-background-secondary border border-border-primary rounded-lg p-6 hover:border-primary-base transition-colors group"
                      >
                        <h3 className="text-lg font-semibold text-text-primary group-hover:text-primary-base transition-colors mb-2">
                          {term.term}
                        </h3>
                        <p className="text-text-secondary text-sm line-clamp-2">
                          {term.shortDefinition}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-primary-base/10 rounded-lg">
                {(() => {
                  const Icon = categoryIcons[selectedCategory] || BookOpen;
                  return <Icon className="w-6 h-6 text-primary-base" />;
                })()}
              </div>
              <h2 className="text-2xl font-bold text-text-primary">
                {(categoryLabels as any)[selectedCategory]}
              </h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {filteredTerms.map(term => (
                <Link
                  key={term.id}
                  to={`/glossary/${term.slug}`}
                  className="bg-background-secondary border border-border-primary rounded-lg p-6 hover:border-primary-base transition-colors group"
                >
                  <h3 className="text-lg font-semibold text-text-primary group-hover:text-primary-base transition-colors mb-2">
                    {term.term}
                  </h3>
                  <p className="text-text-secondary text-sm line-clamp-2">
                    {term.shortDefinition}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="bg-background-secondary border-t border-border-primary py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              Ready to put these concepts into practice?
            </h2>
            <p className="text-text-secondary mb-6 max-w-2xl mx-auto">
              Start tracking your rankings with RankPulse's multi-datacenter consensus algorithm
              and experience the accuracy difference.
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
