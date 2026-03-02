import { Link, useParams, Navigate } from 'react-router-dom';
import { SEOHead } from '../../components/seo/SEOHead';
import { ArticleJsonLd, BreadcrumbJsonLd } from '../../components/seo/JsonLd';
import { getIntegrationBySlug } from '../../data/integrations';
import { Header } from '../../components/layout/Header';
import { Check, Zap } from 'lucide-react';

const categoryLabels = {
  'analytics': 'Analytics',
  'reporting': 'Reporting',
  'automation': 'Automation',
  'data-visualization': 'Data Visualization',
  'crm': 'CRM',
  'collaboration': 'Collaboration'
};

export function IntegrationDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const integration = slug ? getIntegrationBySlug(slug) : undefined;

  if (!integration) {
    return <Navigate to="/integrations" replace />;
  }

  return (
    <div className="min-h-screen bg-background-primary">
      <SEOHead
        title={`${integration.name} Integration - Setup Guide & Benefits`}
        description={integration.description}
        canonical={`https://rankpulse.io/integrations/${integration.slug}`}
      />
      <ArticleJsonLd
        headline={`${integration.name} Integration`}
        description={integration.description}
        datePublished={integration.datePublished}
        dateModified={integration.dateModified}
        authorName="RankPulse Team"
        url={`https://rankpulse.io/integrations/${integration.slug}`}
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://rankpulse.io' },
          { name: 'Integrations', url: 'https://rankpulse.io/integrations' },
          { name: integration.name, url: `https://rankpulse.io/integrations/${integration.slug}` }
        ]}
      />
      <Header title="Integration" />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <nav className="mb-6 flex items-center gap-2 text-sm text-text-secondary">
          <Link to="/" className="hover:text-primary-base">Home</Link>
          <span>/</span>
          <Link to="/integrations" className="hover:text-primary-base">Integrations</Link>
          <span>/</span>
          <span className="text-text-primary">{integration.name}</span>
        </nav>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm font-medium px-3 py-1 bg-primary-base/10 rounded text-primary-base">
              {categoryLabels[integration.category]}
            </span>
            {integration.availableIn.length > 0 && (
              <span className="text-sm font-medium px-3 py-1 bg-background-secondary rounded text-text-secondary">
                Available: {integration.availableIn.join(', ')}
              </span>
            )}
          </div>
          <h1 className="text-4xl font-bold text-text-primary mb-4">{integration.name}</h1>
          <p className="text-xl text-text-secondary">{integration.description}</p>
        </div>

        <div className="prose prose-invert max-w-none">
          <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-text-primary mb-4">Use Cases</h2>
            <ul className="space-y-3">
              {integration.useCases.map((useCase, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <Zap className="w-5 h-5 text-primary-base flex-shrink-0 mt-0.5" />
                  <span className="text-text-secondary">{useCase}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-text-primary mb-4">Key Features</h2>
            <ul className="space-y-2">
              {integration.features.map((feature, idx) => (
                <li key={idx} className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-primary-base rounded-full"></div>
                  <span className="text-text-secondary">{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-text-primary mb-4">Benefits</h2>
            <ul className="space-y-3">
              {integration.benefits.map((benefit, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                  <span className="text-text-secondary">{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-text-primary mb-6">Setup Steps</h2>
            <div className="space-y-6">
              {integration.setupSteps.map((step) => (
                <div key={step.step} className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-primary-base/10 rounded-full flex items-center justify-center">
                      <span className="text-primary-base font-semibold">{step.step}</span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-text-primary mb-2">
                      {step.title}
                    </h3>
                    <p className="text-text-secondary leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {integration.availableIn.length > 0 && (
            <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
              <h2 className="text-2xl font-bold text-text-primary mb-4">Availability</h2>
              <p className="text-text-secondary mb-4">
                This integration is available on the following RankPulse plans:
              </p>
              <div className="flex flex-wrap gap-2">
                {integration.availableIn.map((plan) => (
                  <span key={plan} className="px-4 py-2 bg-primary-base/10 rounded-lg text-primary-base font-medium">
                    {plan}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-gradient-to-r from-primary-base/10 to-primary-light/10 border border-primary-base/20 rounded-lg p-8 text-center">
          <h3 className="text-2xl font-bold text-text-primary mb-4">
            Ready to connect {integration.partner}?
          </h3>
          <p className="text-text-secondary mb-6 max-w-2xl mx-auto">
            Start using this integration today with your RankPulse account. Get accurate,
            multi-datacenter rank tracking that integrates seamlessly with your existing tools.
          </p>
          <Link
            to="/login"
            className="inline-block px-6 py-3 bg-primary-base text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors"
          >
            Get Started
          </Link>
        </div>

        <div className="mt-12 pt-8 border-t border-border-primary">
          <div className="text-center">
            <Link to="/integrations" className="text-primary-base hover:underline font-medium">
              ← Back to all integrations
            </Link>
          </div>
        </div>
      </article>

      <footer className="bg-background-secondary border-t border-border-primary py-8 mt-12">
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
              <h4 className="font-semibold text-text-primary mb-4">Compare</h4>
              <ul className="space-y-2">
                <li><Link to="/compare/rankpulse-vs-ahrefs" className="text-text-secondary hover:text-primary-base">vs Ahrefs</Link></li>
                <li><Link to="/compare/rankpulse-vs-semrush" className="text-text-secondary hover:text-primary-base">vs SEMrush</Link></li>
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
