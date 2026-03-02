import { Link } from 'react-router-dom';
import { SEOHead } from '../components/seo/SEOHead';
import { Header } from '../components/layout/Header';
import { Home, Search, BookOpen, BarChart3 } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-background-primary">
      <SEOHead
        title="Page Not Found"
        description="The page you're looking for doesn't exist."
        noindex={true}
      />
      <Header title="Page Not Found" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <div className="mb-8">
          <div className="text-8xl font-bold text-primary-base mb-4">404</div>
          <h1 className="text-4xl font-bold text-text-primary mb-4">Page Not Found</h1>
          <p className="text-xl text-text-secondary mb-8">
            The page you're looking for doesn't exist or has been moved.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          <Link
            to="/"
            className="flex flex-col items-center gap-2 p-6 bg-background-secondary border border-border-primary rounded-lg hover:border-primary-base transition-colors group"
          >
            <Home className="w-8 h-8 text-primary-base" />
            <span className="font-semibold text-text-primary group-hover:text-primary-base">Home</span>
          </Link>

          <Link
            to="/tools/serp-checker"
            className="flex flex-col items-center gap-2 p-6 bg-background-secondary border border-border-primary rounded-lg hover:border-primary-base transition-colors group"
          >
            <Search className="w-8 h-8 text-primary-base" />
            <span className="font-semibold text-text-primary group-hover:text-primary-base">SERP Checker</span>
          </Link>

          <Link
            to="/glossary"
            className="flex flex-col items-center gap-2 p-6 bg-background-secondary border border-border-primary rounded-lg hover:border-primary-base transition-colors group"
          >
            <BookOpen className="w-8 h-8 text-primary-base" />
            <span className="font-semibold text-text-primary group-hover:text-primary-base">Glossary</span>
          </Link>

          <Link
            to="/examples"
            className="flex flex-col items-center gap-2 p-6 bg-background-secondary border border-border-primary rounded-lg hover:border-primary-base transition-colors group"
          >
            <BarChart3 className="w-8 h-8 text-primary-base" />
            <span className="font-semibold text-text-primary group-hover:text-primary-base">Examples</span>
          </Link>
        </div>

        <div>
          <Link
            to="/"
            className="inline-block px-6 py-3 bg-primary-base text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors"
          >
            Go Home
          </Link>
        </div>
      </div>

      <footer className="bg-background-secondary border-t border-border-primary py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-text-tertiary text-sm">
          <p>&copy; {new Date().getFullYear()} RankPulse. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
