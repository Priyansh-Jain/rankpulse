import { Link, useParams, Navigate } from 'react-router-dom';
import { SEOHead } from '../../components/seo/SEOHead';
import { ArticleJsonLd, BreadcrumbJsonLd } from '../../components/seo/JsonLd';
import { getTermBySlug, categoryLabels, glossaryTerms } from '../../data/glossary';
import { Header } from '../../components/layout/Header';
import { BookOpen, ArrowRight } from 'lucide-react';

export function GlossaryTermPage() {
  const { slug } = useParams<{ slug: string }>();
  const term = slug ? getTermBySlug(slug) : undefined;

  if (!term) {
    return <Navigate to="/glossary" replace />;
  }

  const relatedTermObjects = term.relatedTerms
    .map(relatedSlug => glossaryTerms.find(t => t.slug === relatedSlug))
    .filter((t): t is typeof glossaryTerms[number] => t !== undefined);

  return (
    <div className="min-h-screen bg-background-primary">
      <SEOHead
        title={`${term.term} - SEO Glossary`}
        description={term.shortDefinition}
        canonical={`https://rankpulse.io/glossary/${term.slug}`}
      />
      <ArticleJsonLd
        headline={term.term}
        description={term.shortDefinition}
        datePublished={term.datePublished}
        dateModified={term.dateModified}
        authorName="RankPulse Team"
        url={`https://rankpulse.io/glossary/${term.slug}`}
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://rankpulse.io' },
          { name: 'Glossary', url: 'https://rankpulse.io/glossary' },
          { name: term.term, url: `https://rankpulse.io/glossary/${term.slug}` }
        ]}
      />
      <Header title="Glossary" />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <nav className="mb-6 flex items-center gap-2 text-sm text-text-secondary">
          <Link to="/" className="hover:text-primary-base">Home</Link>
          <span>/</span>
          <Link to="/glossary" className="hover:text-primary-base">Glossary</Link>
          <span>/</span>
          <span className="text-text-primary">{term.term}</span>
        </nav>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm font-medium px-3 py-1 bg-primary-base/10 rounded text-primary-base">
              {categoryLabels[term.category]}
            </span>
          </div>
          <h1 className="text-4xl font-bold text-text-primary mb-4">{term.term}</h1>
          <p className="text-xl text-text-secondary">{term.shortDefinition}</p>
        </div>

        <div className="prose prose-invert max-w-none">
          <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="w-5 h-5 text-primary-base" />
              <h2 className="text-2xl font-bold text-text-primary">Definition</h2>
            </div>
            <p className="text-text-secondary leading-relaxed">
              {term.fullDefinition}
            </p>
          </div>

          {term.usageExample && (
            <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
              <h2 className="text-2xl font-bold text-text-primary mb-4">Example Usage</h2>
              <p className="text-text-secondary leading-relaxed italic">
                "{term.usageExample}"
              </p>
            </div>
          )}

          {relatedTermObjects.length > 0 && (
            <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
              <h2 className="text-2xl font-bold text-text-primary mb-4">Related Terms</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {relatedTermObjects.map(relatedTerm => (
                  <Link
                    key={relatedTerm.id}
                    to={`/glossary/${relatedTerm.slug}`}
                    className="flex items-center gap-3 p-4 bg-background-tertiary rounded-lg hover:bg-background-primary transition-colors group"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-text-primary group-hover:text-primary-base transition-colors">
                        {relatedTerm.term}
                      </h3>
                      <p className="text-sm text-text-tertiary line-clamp-1">
                        {relatedTerm.shortDefinition}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-text-tertiary group-hover:text-primary-base transition-colors" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-gradient-to-r from-primary-base/10 to-primary-light/10 border border-primary-base/20 rounded-lg p-8 text-center">
          <h3 className="text-2xl font-bold text-text-primary mb-4">
            Understand {term.term} with RankPulse
          </h3>
          <p className="text-text-secondary mb-6 max-w-2xl mx-auto">
            See how {term.term.toLowerCase()} impacts your search rankings with RankPulse's
            multi-datacenter tracking and consensus algorithm.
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
            <Link to="/glossary" className="text-primary-base hover:underline font-medium">
              Back to glossary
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
