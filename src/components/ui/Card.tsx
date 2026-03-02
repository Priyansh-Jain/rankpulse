import { cn } from '../../lib/utils';
import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onClick?: () => void;
}

const paddingClasses = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export function Card({ children, className, padding = 'md', interactive, onClick }: CardProps) {
  const isInteractive = interactive || !!onClick;
  return (
    <div
      className={cn(
        'bg-background-secondary rounded-xl border border-border-subtle shadow-card transition-all duration-300',
        isInteractive && 'hover:shadow-card-hover hover:border-border-subtle/80 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        paddingClasses[padding],
        className
      )}
      onClick={onClick}
      {...(isInteractive ? {
        role: 'button',
        tabIndex: 0,
        onKeyDown: (e: React.KeyboardEvent) => {
          if ((e.key === 'Enter' || e.key === ' ') && onClick) {
            e.preventDefault();
            onClick();
          }
        },
      } : {})}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  headingLevel?: 'h2' | 'h3' | 'h4';
}

export function CardHeader({ title, subtitle, action, headingLevel = 'h3' }: CardHeaderProps) {
  const Tag = headingLevel;
  return (
    <div className="flex items-start justify-between mb-4">
      <div>
        <Tag className="text-h3 text-text-primary">{title}</Tag>
        {subtitle && <p className="text-muted text-text-secondary mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
