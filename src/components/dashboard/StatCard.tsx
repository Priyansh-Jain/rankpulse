import { memo } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  trend?: 'positive' | 'negative' | 'neutral';
  icon?: LucideIcon;
  format?: 'number' | 'position' | 'percentage';
}

export const StatCard = memo(function StatCard({
  label,
  value,
  change,
  changeLabel,
  trend = 'neutral',
  icon: Icon,
  format = 'number',
}: StatCardProps) {
  const formattedValue = () => {
    if (typeof value === 'number' && isNaN(value)) return '—';
    if (format === 'position' && typeof value === 'number') {
      return `#${value}`;
    }
    if (format === 'percentage' && typeof value === 'number') {
      return `${value}%`;
    }
    return value;
  };

  const trendColors = {
    positive: 'text-rank-up',
    negative: 'text-rank-down',
    neutral: 'text-rank-neutral',
  };

  const trendBgColors = {
    positive: 'bg-rank-up/10',
    negative: 'bg-rank-down/10',
    neutral: 'bg-background-tertiary',
  };

  const TrendIcon = trend === 'positive' ? TrendingUp : trend === 'negative' ? TrendingDown : Minus;

  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl p-5">
      <div className="flex items-start justify-between mb-3">
        <span className="text-muted text-text-muted font-medium">{label}</span>
        {Icon && (
          <div className={`w-9 h-9 ${trendBgColors[trend]} rounded-lg flex items-center justify-center`}>
            <Icon className={`w-5 h-5 ${trendColors[trend]}`} />
          </div>
        )}
      </div>

      <div className="flex items-end justify-between">
        <span className="text-3xl font-bold text-text-primary tracking-tight font-data">
          {formattedValue()}
        </span>

        {change !== undefined && (
          <div className={`flex items-center gap-1 ${trendColors[trend]}`}>
            <TrendIcon className="w-4 h-4" aria-hidden="true" />
            <span className="text-sm font-medium">
              {change > 0 ? '+' : ''}{change}
              {changeLabel && <span className="text-text-muted ml-1">{changeLabel}</span>}
            </span>
            <span className="sr-only">{trend === 'positive' ? 'Trending up' : trend === 'negative' ? 'Trending down' : 'Stable'}: {change} {changeLabel || ''}</span>
          </div>
        )}
      </div>
    </div>
  );
});

export function StatCardSkeleton() {
  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl p-5 animate-pulse">
      <div className="flex items-start justify-between mb-3">
        <div className="h-4 w-24 bg-background-tertiary rounded" />
        <div className="w-9 h-9 bg-background-tertiary rounded-lg" />
      </div>
      <div className="flex items-end justify-between">
        <div className="h-9 w-20 bg-background-tertiary rounded" />
        <div className="h-5 w-12 bg-background-tertiary rounded" />
      </div>
    </div>
  );
}
