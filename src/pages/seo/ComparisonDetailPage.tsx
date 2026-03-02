import { Link, useParams, Navigate } from 'react-router-dom';
import { SEOHead } from '../../components/seo/SEOHead';
import { ArticleJsonLd, BreadcrumbJsonLd } from '../../components/seo/JsonLd';
import { getComparisonBySlug } from '../../data/comparisons';
import { Header } from '../../components/layout/Header';
import { Check, X, Minus, GitCompare, DollarSign, Target } from 'lucide-react';

export function ComparisonDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const comparison = slug ? getComparisonBySlug(slug) : undefined;

  if (!comparison) {
    return <Navigate to="/compare" replace />;
  }

  const renderFeatureValue = (value: string) => {
    if (value === 'yes') {
      return <Check className="w-5 h-5 text-success mx-auto" />;
    }
    if (value === 'no') {
      return <X className="w-5 h-5 text-error mx-auto" />;
    }
    if (value === 'partial') {
      return <Minus className="w-5 h-5 text-warning mx-auto" />;
    }
    return <span className="text-sm text-text-secondary text-center">{value}</span>;
  };

  const groupedFeatures = comparison.features.reduce((acc, feature) => {
    if (!acc[feature.category]) {
      acc[feature.category] = [];
    }
    acc[feature.category].push(feature);
    return acc;
  }, {} as Record<string, typeof comparison.features>);

  return (
    <div className="min-h-screen bg-background-primary">
      <SEOHead
        title={comparison.title}
        description={comparison.description}
        canonical={`https://rankpulse.io/compare/${comparison.slug}`}
      />
      <ArticleJsonLd
        headline={comparison.title}
        description={comparison.description}
        datePublished={comparison.datePublished}
        dateModified={comparison.dateModified}
        authorName="RankPulse Team"
        url={`https://rankpulse.io/compare/${comparison.slug}`}
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://rankpulse.io' },
          { name: 'Comparisons', url: 'https://rankpulse.io/compare' },
          { name: comparison.title, url: `https://rankpulse.io/compare/${comparison.slug}` }
        ]}
      />
      <Header title="Comparison" />

      <article className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <nav className="mb-6 flex items-center gap-2 text-sm text-text-secondary">
          <Link to="/" className="hover:text-primary-base">Home</Link>
          <span>/</span>
          <Link to="/compare" className="hover:text-primary-base">Comparisons</Link>
          <span>/</span>
          <span className="text-text-primary">RankPulse vs {comparison.competitor}</span>
        </nav>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-primary-base/10 rounded-lg">
              <GitCompare className="w-6 h-6 text-primary-base" />
            </div>
            <span className="text-sm font-medium px-3 py-1 bg-background-secondary rounded text-text-secondary">
              Rank Tracking Comparison
            </span>
          </div>
          <h1 className="text-4xl font-bold text-text-primary mb-4">{comparison.title}</h1>
          <p className="text-xl text-text-secondary">{comparison.description}</p>
        </div>

        <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-text-primary mb-4">Summary</h2>
          <p className="text-text-secondary leading-relaxed">{comparison.summary}</p>
        </div>

        <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
          <div className="flex items-center gap-2 mb-6">
            <DollarSign className="w-6 h-6 text-primary-base" />
            <h2 className="text-2xl font-bold text-text-primary">Pricing Comparison</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-background-tertiary rounded-lg p-6">
              <h3 className="font-semibold text-text-primary mb-2">RankPulse</h3>
              <p className="text-text-secondary">{comparison.pricing.rankpulse}</p>
            </div>
            <div className="bg-background-tertiary rounded-lg p-6">
              <h3 className="font-semibold text-text-primary mb-2">{comparison.competitor}</h3>
              <p className="text-text-secondary">{comparison.pricing.competitor}</p>
            </div>
          </div>
        </div>

        <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-text-primary mb-6">Feature Comparison</h2>
          <div className="space-y-8">
            {Object.entries(groupedFeatures).map(([category, features]) => (
              <div key={category}>
                <h3 className="text-lg font-semibold text-text-primary mb-4 pb-2 border-b border-border-primary">
                  {category}
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border-primary">
                        <th className="text-left py-3 px-4 text-sm font-semibold text-text-primary">Feature</th>
                        <th className="text-center py-3 px-4 text-sm font-semibold text-text-primary w-32">RankPulse</th>
                        <th className="text-center py-3 px-4 text-sm font-semibold text-text-primary w-32">{comparison.competitor}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {features.map((feature, idx) => (
                        <tr key={idx} className="border-b border-border-primary/50 hover:bg-background-tertiary/50">
                          <td className="py-3 px-4">
                            <div className="text-sm text-text-secondary">
                              {feature.name}
                              {feature.notes && (
                                <div className="text-xs text-text-tertiary mt-1">{feature.notes}</div>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">{renderFeatureValue(feature.rankpulse)}</td>
                          <td className="py-3 px-4">{renderFeatureValue(feature.competitor)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
          <div className="flex items-center gap-2 mb-6">
            <Target className="w-6 h-6 text-primary-base" />
            <h2 className="text-2xl font-bold text-text-primary">Key Differentiators</h2>
          </div>
          <ul className="space-y-3">
            {comparison.keyDifferentiators.map((diff, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <Check className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                <span className="text-text-secondary">{diff}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-background-secondary border border-border-primary rounded-lg p-6">
            <h3 className="text-xl font-bold text-text-primary mb-4">RankPulse is Best For:</h3>
            <ul className="space-y-2">
              {comparison.bestFor.rankpulse.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-primary-base rounded-full mt-2 flex-shrink-0"></div>
                  <span className="text-text-secondary">{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-background-secondary border border-border-primary rounded-lg p-6">
            <h3 className="text-xl font-bold text-text-primary mb-4">{comparison.competitor} is Best For:</h3>
            <ul className="space-y-2">
              {comparison.bestFor.competitor.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-text-tertiary rounded-full mt-2 flex-shrink-0"></div>
                  <span className="text-text-secondary">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-gradient-to-r from-primary-base/10 to-primary-light/10 border border-primary-base/20 rounded-lg p-8 text-center">
          <h3 className="text-2xl font-bold text-text-primary mb-4">
            Try RankPulse's Multi-Datacenter Tracking
          </h3>
          <p className="text-text-secondary mb-6 max-w-2xl mx-auto">
            Experience the accuracy of 15-datacenter consensus ranking. See the difference multi-datacenter
            tracking makes for your SEO strategy.
          </p>
          <Link
            to="/login"
            className="inline-block px-6 py-3 bg-primary-base text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors"
          >
            Start Free Trial
          </Link>
        </div>

        <div className="mt-12 pt-8 border-t border-border-primary">
          <div className="text-center">
            <Link to="/compare" className="text-primary-base hover:underline font-medium">
              View all comparisons
            </Link>
          </div>
        </div>
      </article>

      <footer className="bg-background-secondary border-t border-border-primary py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-text-tertiary text-sm">
          <p>&copy; {new Date().getFullYear()} RankPulse. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
