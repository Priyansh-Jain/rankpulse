import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <div key={item.href || item.label} className="flex items-center gap-1.5">
            {index > 0 && (
              <ChevronRight className="w-3.5 h-3.5 text-text-muted" />
            )}
            {item.href && !isLast ? (
              <Link
                to={item.href}
                className="text-text-muted hover:text-text-secondary transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-1 rounded"
              >
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? 'text-text-primary font-medium' : 'text-text-muted'} {...(isLast ? { 'aria-current': 'page' as const } : {})}>
                {item.label}
              </span>
            )}
          </div>
        );
      })}
    </nav>
  );
}
