import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div role="status" className="text-center py-12">
      <div className="w-16 h-16 mx-auto bg-background-tertiary border border-border-subtle rounded-full flex items-center justify-center mb-4" aria-hidden="true">
        <Icon className="w-8 h-8 text-text-muted" />
      </div>
      <h3 className="text-h2 text-text-primary mb-2">{title}</h3>
      <p className="text-text-secondary max-w-sm mx-auto mb-6">{description}</p>
      {action}
    </div>
  );
}
