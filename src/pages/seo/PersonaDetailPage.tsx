import { Link, useParams, Navigate } from 'react-router-dom';
import { SEOHead } from '../../components/seo/SEOHead';
import { ArticleJsonLd, BreadcrumbJsonLd } from '../../components/seo/JsonLd';
import { getPersonaBySlug } from '../../data/personas';
import { Header } from '../../components/layout/Header';
import { Check, X, Zap, Quote } from 'lucide-react';

export function PersonaDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const persona = slug ? getPersonaBySlug(slug) : undefined;

  if (!persona) {
    return <Navigate to="/for" replace />;
  }

  return (
    <div className="min-h-screen bg-background-primary">
      <SEOHead
        title={persona.title}
        description={persona.description}
        canonical={`https://rankpulse.io/for/${persona.slug}`}
      />
      <ArticleJsonLd
        headline={persona.title}
        description={persona.description}
        datePublished={persona.datePublished}
        dateModified={persona.dateModified}
        authorName="RankPulse Team"
        url={`https://rankpulse.io/for/${persona.slug}`}
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://rankpulse.io' },
          { name: 'Solutions', url: 'https://rankpulse.io/for' },
          { name: persona.audience, url: `https://rankpulse.io/for/${persona.slug}` }
        ]}
      />
      <Header title="Solutions" />

      <div className="bg-gradient-to-b from-primary-base/5 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <nav className="mb-6 flex items-center gap-2 text-sm text-text-secondary">
            <Link to="/" className="hover:text-primary-base">Home</Link>
            <span>/</span>
            <Link to="/for" className="hover:text-primary-base">Solutions</Link>
            <span>/</span>
            <span className="text-text-primary">{persona.audience}</span>
          </nav>

          <div className="max-w-3xl">
            <span className="inline-block px-3 py-1 bg-primary-base/10 text-primary-base font-medium rounded mb-4">
              For {persona.audience}
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-text-primary mb-6">
              {persona.headline}
            </h1>
            <p className="text-xl text-text-secondary mb-8">
              {persona.subheadline}
            </p>
            <Link
              to="/login"
              className="inline-block px-8 py-4 bg-primary-base text-white font-semibold text-lg rounded-lg hover:bg-primary-dark transition-colors"
            >
              {persona.ctaText}
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 gap-12 mb-16">
          <div>
            <h2 className="text-2xl font-bold text-text-primary mb-6 flex items-center gap-2">
              <X className="w-6 h-6 text-error" />
              Pain Points We Solve
            </h2>
            <ul className="space-y-4">
              {persona.painPoints.map((point, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <X className="w-5 h-5 text-error flex-shrink-0 mt-0.5" />
                  <span className="text-text-secondary">{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-text-primary mb-6 flex items-center gap-2">
              <Check className="w-6 h-6 text-success" />
              RankPulse Solutions
            </h2>
            <ul className="space-y-4">
              {persona.solutions.map((solution, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                  <span className="text-text-secondary">{solution}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mb-16">
          <h2 className="text-2xl font-bold text-text-primary mb-8 text-center">
            Key Features for {persona.audience}
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {persona.features.map((feature, idx) => (
              <div key={idx} className="bg-background-secondary border border-border-primary rounded-lg p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="w-5 h-5 text-primary-base" />
                  <h3 className="font-semibold text-text-primary">{feature.name}</h3>
                </div>
                <p className="text-text-secondary text-sm mb-3">{feature.description}</p>
                <p className="text-primary-base text-sm font-medium">{feature.benefit}</p>
              </div>
            ))}
          </div>
        </div>

        {persona.testimonial && (
          <div className="bg-background-secondary border border-border-primary rounded-lg p-8 mb-16">
            <Quote className="w-10 h-10 text-primary-base/30 mb-4" />
            <blockquote className="text-lg text-text-primary mb-6 italic">
              "{persona.testimonial.quote}"
            </blockquote>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary-base/10 rounded-full flex items-center justify-center">
                <span className="text-primary-base font-bold">
                  {persona.testimonial.author.split(' ').map(n => n[0]).join('')}
                </span>
              </div>
              <div>
                <div className="font-semibold text-text-primary">{persona.testimonial.author}</div>
                <div className="text-sm text-text-secondary">{persona.testimonial.role}, {persona.testimonial.company}</div>
              </div>
            </div>
          </div>
        )}

        <div className="mb-16">
          <h2 className="text-2xl font-bold text-text-primary mb-6">
            Common Use Cases
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {persona.useCases.map((useCase, idx) => (
              <div key={idx} className="flex items-center gap-3 p-4 bg-background-secondary border border-border-primary rounded-lg">
                <Check className="w-5 h-5 text-primary-base flex-shrink-0" />
                <span className="text-text-secondary">{useCase}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-r from-primary-base/10 to-primary-light/10 border border-primary-base/20 rounded-lg p-8 text-center">
          <h3 className="text-2xl font-bold text-text-primary mb-4">
            Ready to get started?
          </h3>
          <p className="text-text-secondary mb-6 max-w-2xl mx-auto">
            Join thousands of {persona.audience.toLowerCase()} using RankPulse for accurate,
            multi-datacenter rank tracking.
          </p>
          <Link
            to="/login"
            className="inline-block px-8 py-4 bg-primary-base text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors"
          >
            {persona.ctaText}
          </Link>
        </div>
      </div>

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
          </div>
          <div className="text-center text-text-tertiary text-sm">
            <p>&copy; {new Date().getFullYear()} RankPulse. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
