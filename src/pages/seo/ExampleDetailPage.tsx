import { Link, useParams, Navigate } from 'react-router-dom';
import { SEOHead } from '../../components/seo/SEOHead';
import { ArticleJsonLd, BreadcrumbJsonLd } from '../../components/seo/JsonLd';
import { getExampleBySlug } from '../../data/examples';
import { Header } from '../../components/layout/Header';
import { Check, ArrowRight } from 'lucide-react';

const categoryLabels = {
  'serp-tracking': 'SERP Tracking',
  'rank-monitoring': 'Rank Monitoring',
  'seo-strategy': 'SEO Strategy',
  'datacenter-analysis': 'Datacenter Analysis'
};

export function ExampleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const example = slug ? getExampleBySlug(slug) : undefined;

  if (!example) {
    return <Navigate to="/examples" replace />;
  }

  return (
    <div className="min-h-screen bg-background-primary">
      <SEOHead
        title={example.title}
        description={example.description}
        canonical={`https://rankpulse.io/examples/${example.slug}`}
      />
      <ArticleJsonLd
        headline={example.title}
        description={example.description}
        datePublished={example.datePublished}
        dateModified={example.dateModified}
        authorName="RankPulse Team"
        url={`https://rankpulse.io/examples/${example.slug}`}
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://rankpulse.io' },
          { name: 'Examples', url: 'https://rankpulse.io/examples' },
          { name: example.title, url: `https://rankpulse.io/examples/${example.slug}` }
        ]}
      />
      <Header title="Example" />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <nav className="mb-6 flex items-center gap-2 text-sm text-text-secondary">
          <Link to="/" className="hover:text-primary-base">Home</Link>
          <span>/</span>
          <Link to="/examples" className="hover:text-primary-base">Examples</Link>
          <span>/</span>
          <span className="text-text-primary">{example.title}</span>
        </nav>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm font-medium px-3 py-1 bg-primary-base/10 rounded text-primary-base">
              {categoryLabels[example.category]}
            </span>
            {example.industry && (
              <span className="text-sm font-medium px-3 py-1 bg-background-secondary rounded text-text-secondary">
                {example.industry}
              </span>
            )}
          </div>
          <h1 className="text-4xl font-bold text-text-primary mb-4">{example.title}</h1>
          <p className="text-xl text-text-secondary">{example.description}</p>
        </div>

        <div className="prose prose-invert max-w-none">
          <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-text-primary mb-4">The Challenge</h2>
            <p className="text-text-secondary leading-relaxed">{example.challenge}</p>
          </div>

          <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-text-primary mb-4">The Solution</h2>
            <p className="text-text-secondary leading-relaxed">{example.solution}</p>
          </div>

          <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-text-primary mb-4">Key Results</h2>
            <ul className="space-y-3">
              {example.results.map((result, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                  <span className="text-text-secondary">{result}</span>
                </li>
              ))}
            </ul>
          </div>

          {example.metrics && example.metrics.length > 0 && (
            <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
              <h2 className="text-2xl font-bold text-text-primary mb-6">Metrics</h2>
              <div className="grid md:grid-cols-3 gap-4">
                {example.metrics.map((metric, idx) => (
                  <div key={idx} className="text-center">
                    <div className="text-sm text-text-tertiary mb-2">{metric.label}</div>
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-lg font-semibold text-text-secondary">{metric.before}</span>
                      <ArrowRight className="w-4 h-4 text-text-tertiary" />
                      <span className="text-lg font-bold text-success">{metric.after}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-text-primary mb-4">Key Features Used</h2>
            <ul className="space-y-2">
              {example.keyFeatures.map((feature, idx) => (
                <li key={idx} className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-primary-base rounded-full"></div>
                  <span className="text-text-secondary">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-gradient-to-r from-primary-base/10 to-primary-light/10 border border-primary-base/20 rounded-lg p-8 text-center">
          <h3 className="text-2xl font-bold text-text-primary mb-4">
            Ready to achieve similar results?
          </h3>
          <p className="text-text-secondary mb-6 max-w-2xl mx-auto">
            Get started with RankPulse today and experience the accuracy of multi-datacenter rank tracking
            with our consensus algorithm.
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
            <Link to="/examples" className="text-primary-base hover:underline font-medium">
              ← Back to all examples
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
