import { Link } from 'react-router-dom';
import { SEOHead } from '../../components/seo/SEOHead';
import { BreadcrumbJsonLd } from '../../components/seo/JsonLd';
import { personas } from '../../data/personas';
import { Header } from '../../components/layout/Header';
import { Building2, ShoppingCart, Cloud, MapPin, Building, ArrowRight } from 'lucide-react';

const audienceIcons: Record<string, typeof Building2> = {
  'SEO Agencies': Building2,
  'E-commerce': ShoppingCart,
  'SaaS Companies': Cloud,
  'Local Businesses': MapPin,
  'Enterprise': Building
};

export function PersonasPage() {
  return (
    <div className="min-h-screen bg-background-primary">
      <SEOHead
        title="RankPulse Solutions - Rank Tracking for Your Industry"
        description="Discover how RankPulse multi-datacenter rank tracking works for agencies, e-commerce, SaaS, local businesses, and enterprise. Find the solution that fits your needs."
        canonical="https://rankpulse.io/for"
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://rankpulse.io' },
          { name: 'Solutions', url: 'https://rankpulse.io/for' }
        ]}
      />
      <Header title="Solutions" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <nav className="mb-6 flex items-center gap-2 text-sm text-text-secondary">
          <Link to="/" className="hover:text-primary-base">Home</Link>
          <span>/</span>
          <span className="text-text-primary">Solutions</span>
        </nav>

        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-text-primary mb-4">
            RankPulse for Your Business
          </h1>
          <p className="text-xl text-text-secondary max-w-3xl mx-auto">
            Multi-datacenter rank tracking tailored for your industry. See how RankPulse solves
            the unique challenges faced by agencies, e-commerce brands, SaaS companies, and more.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {personas.map(persona => {
            const Icon = audienceIcons[persona.audience] || Building2;
            return (
              <Link
                key={persona.id}
                to={`/for/${persona.slug}`}
                className="bg-background-secondary border border-border-primary rounded-lg p-6 hover:border-primary-base transition-colors group"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="p-3 bg-primary-base/10 rounded-lg">
                    <Icon className="w-6 h-6 text-primary-base" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-text-primary group-hover:text-primary-base transition-colors mb-2">
                      {persona.audience}
                    </h3>
                    <p className="text-text-secondary text-sm mb-4">
                      {persona.description}
                    </p>
                  </div>
                </div>
                <div className="space-y-2 mb-4">
                  {persona.solutions.slice(0, 3).map((solution, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-sm text-text-secondary">
                      <span className="text-success mt-0.5">+</span>
                      <span>{solution}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-t border-border-primary flex items-center justify-between">
                  <span className="text-sm text-primary-base font-medium">Learn more</span>
                  <ArrowRight className="w-4 h-4 text-primary-base" />
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-16 bg-background-secondary border border-border-primary rounded-lg p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              Why Choose RankPulse?
            </h2>
            <p className="text-text-secondary max-w-2xl mx-auto">
              No matter your industry, RankPulse provides the most accurate rank tracking available
              by checking 15 Google datacenters with our consensus algorithm.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-base mb-2">15</div>
              <div className="text-sm text-text-secondary">Google Datacenters</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-base mb-2">99.7%</div>
              <div className="text-sm text-text-secondary">Accuracy Rate</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-base mb-2">$29</div>
              <div className="text-sm text-text-secondary">Starting Price/mo</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-background-secondary border-t border-border-primary py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold text-text-primary mb-4">
            Not sure which solution is right for you?
          </h2>
          <p className="text-text-secondary mb-6 max-w-2xl mx-auto">
            Start a free trial and explore RankPulse features. Our team is here to help
            you find the right plan for your needs.
          </p>
          <Link
            to="/login"
            className="inline-block px-6 py-3 bg-primary-base text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors"
          >
            Start Free Trial
          </Link>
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
              <h4 className="font-semibold text-text-primary mb-4">Solutions</h4>
              <ul className="space-y-2">
                {personas.map(p => (
                  <li key={p.slug}><Link to={`/for/${p.slug}`} className="text-text-secondary hover:text-primary-base">{p.audience}</Link></li>
                ))}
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
