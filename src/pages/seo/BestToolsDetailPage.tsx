import { Link, useParams, Navigate } from 'react-router-dom';
import { SEOHead } from '../../components/seo/SEOHead';
import { ArticleJsonLd, BreadcrumbJsonLd, FAQPageJsonLd } from '../../components/seo/JsonLd';
import { getCurationBySlug } from '../../data/curation';
import { Header } from '../../components/layout/Header';
import { Check, X, Star, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

const categoryLabels = {
  'rank-tracking': 'Rank Tracking',
  'seo-tools': 'SEO Tools',
  'serp-analysis': 'SERP Analysis',
  'technical-seo': 'Technical SEO'
};

export function BestToolsDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const curation = slug ? getCurationBySlug(slug) : undefined;
  const [expandedFaqs, setExpandedFaqs] = useState<Set<number>>(new Set([0]));

  if (!curation) {
    return <Navigate to="/best" replace />;
  }

  const toggleFaq = (index: number) => {
    const newExpanded = new Set(expandedFaqs);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedFaqs(newExpanded);
  };

  return (
    <div className="min-h-screen bg-background-primary">
      <SEOHead
        title={curation.title}
        description={curation.metaDescription}
        canonical={`https://rankpulse.io/best/${curation.slug}`}
      />
      <ArticleJsonLd
        headline={curation.title}
        description={curation.metaDescription}
        datePublished={curation.datePublished}
        dateModified={curation.dateModified}
        authorName="RankPulse Team"
        url={`https://rankpulse.io/best/${curation.slug}`}
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://rankpulse.io' },
          { name: 'Best Tools', url: 'https://rankpulse.io/best' },
          { name: curation.title, url: `https://rankpulse.io/best/${curation.slug}` }
        ]}
      />
      <FAQPageJsonLd faqs={curation.faq} />
      <Header title="Best Tools" />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <nav className="mb-6 flex items-center gap-2 text-sm text-text-secondary">
          <Link to="/" className="hover:text-primary-base">Home</Link>
          <span>/</span>
          <Link to="/best" className="hover:text-primary-base">Best Tools</Link>
          <span>/</span>
          <span className="text-text-primary">{curation.title}</span>
        </nav>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm font-medium px-3 py-1 bg-primary-base/10 rounded text-primary-base">
              {categoryLabels[curation.category]}
            </span>
            <span className="text-sm font-medium px-3 py-1 bg-background-secondary rounded text-text-secondary">
              {curation.tools.length} Tools Reviewed
            </span>
            <span className="text-sm font-medium px-3 py-1 bg-background-secondary rounded text-text-secondary">
              Updated: {new Date(curation.dateModified).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
            </span>
          </div>
          <h1 className="text-4xl font-bold text-text-primary mb-4">{curation.title}</h1>
          <p className="text-xl text-text-secondary leading-relaxed">{curation.introduction}</p>
        </div>

        <div className="prose prose-invert max-w-none">
          <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-text-primary mb-4">Tool Comparisons</h2>
            <div className="space-y-6">
              {curation.tools.map((tool, idx) => (
                <div key={tool.slug} className="bg-background-primary border border-border-primary rounded-lg p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl font-bold text-primary-base">#{idx + 1}</span>
                        <h3 className="text-2xl font-bold text-text-primary">{tool.name}</h3>
                      </div>
                      <div className="flex items-center gap-2 mb-3">
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={`star-${i}`}
                              className={`w-4 h-4 ${
                                i < Math.floor(tool.rating)
                                  ? 'text-yellow-500 fill-yellow-500'
                                  : 'text-text-tertiary'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm font-semibold text-text-secondary">{tool.rating}/5</span>
                      </div>
                      <p className="text-text-secondary mb-4">{tool.description}</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <h4 className="font-semibold text-success mb-2 flex items-center gap-2">
                        <Check className="w-4 h-4" /> Pros
                      </h4>
                      <ul className="space-y-1 text-sm">
                        {tool.pros.map((pro) => (
                          <li key={pro} className="text-text-secondary pl-4 relative before:content-['•'] before:absolute before:left-0">
                            {pro}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-error mb-2 flex items-center gap-2">
                        <X className="w-4 h-4" /> Cons
                      </h4>
                      <ul className="space-y-1 text-sm">
                        {tool.cons.map((con) => (
                          <li key={con} className="text-text-secondary pl-4 relative before:content-['•'] before:absolute before:left-0">
                            {con}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="border-t border-border-primary pt-4">
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <div className="text-xs font-semibold text-text-tertiary uppercase mb-1">Pricing</div>
                        <div className="text-text-secondary">{tool.pricing}</div>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-text-tertiary uppercase mb-1">Best For</div>
                        <div className="text-text-secondary">{tool.bestFor}</div>
                      </div>
                    </div>
                    <a
                      href={tool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-primary-base text-white rounded-lg hover:bg-primary-dark transition-colors"
                    >
                      Visit {tool.name.split(' ')[0]} <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-text-primary mb-4">Selection Criteria</h2>
            <p className="text-text-secondary mb-4">
              Tools were evaluated based on the following criteria:
            </p>
            <ul className="space-y-2">
              {curation.selectionCriteria.map((criteria, idx) => (
                <li key={idx} className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-primary-base rounded-full"></div>
                  <span className="text-text-secondary">{criteria}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-text-primary mb-4">Testing Methodology</h2>
            <p className="text-text-secondary leading-relaxed">{curation.methodology}</p>
            <div className="mt-4 p-4 bg-primary-base/5 border border-primary-base/20 rounded-lg">
              <p className="text-sm text-text-secondary">
                <strong className="text-text-primary">Last Reviewed:</strong>{' '}
                {new Date(curation.lastReviewed).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </p>
            </div>
          </div>

          <div className="bg-background-secondary border border-border-primary rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-text-primary mb-6">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {curation.faq.map((faq, idx) => (
                <div key={idx} className="border border-border-primary rounded-lg overflow-hidden">
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full px-4 py-3 flex items-center justify-between bg-background-primary hover:bg-background-tertiary transition-colors text-left"
                  >
                    <span className="font-semibold text-text-primary">{faq.question}</span>
                    {expandedFaqs.has(idx) ? (
                      <ChevronUp className="w-5 h-5 text-text-tertiary flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-text-tertiary flex-shrink-0" />
                    )}
                  </button>
                  {expandedFaqs.has(idx) && (
                    <div className="px-4 py-3 bg-background-primary border-t border-border-primary">
                      <p className="text-text-secondary leading-relaxed">{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-primary-base/10 to-primary-light/10 border border-primary-base/20 rounded-lg p-8 text-center">
          <h3 className="text-2xl font-bold text-text-primary mb-4">
            Ready to try the most accurate rank tracking?
          </h3>
          <p className="text-text-secondary mb-6 max-w-2xl mx-auto">
            RankPulse tracks across 15 Google datacenters and uses a consensus algorithm to eliminate
            volatility, giving you the most accurate ranking data available.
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
            <Link to="/best" className="text-primary-base hover:underline font-medium">
              ← Back to all tool guides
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
