import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface CompactStatCardProps {
  label: string;
  value: string | number;
  change?: number;
  showTrend?: boolean;
  highlight?: boolean;
  format?: 'number' | 'position' | 'percentage';
}

export function CompactStatCard({ label, value, change, showTrend = false, highlight = false, format = 'position' }: CompactStatCardProps) {
  const getTrendColor = () => {
    if (change === undefined || change === 0) return 'text-rank-neutral';
    return change > 0 ? 'text-rank-up' : 'text-rank-down';
  };

  const TrendIcon = change === undefined || change === 0
    ? Minus
    : change > 0
      ? TrendingUp
      : TrendingDown;

  return (
    <div className={`bg-background-secondary border rounded-xl p-4 ${
      highlight ? 'border-accent/30' : 'border-border-subtle'
    }`}>
      <p className="text-muted text-text-muted font-medium mb-1">{label}</p>
      <div className="flex items-end justify-between">
        <span className={`text-2xl font-bold font-data ${highlight ? 'text-accent' : 'text-text-primary'}`}>
          {typeof value === 'number'
            ? format === 'position' ? `#${value}` : format === 'percentage' ? `${value}%` : value
            : value}
        </span>
        {showTrend && change !== undefined && (
          <div className={`flex items-center gap-1 ${getTrendColor()}`}>
            <TrendIcon className="w-4 h-4" aria-hidden="true" />
            <span className="text-sm font-medium">
              {change > 0 ? '+' : ''}{change}
            </span>
            <span className="sr-only">{change > 0 ? 'improved by' : 'dropped by'} {Math.abs(change)} positions</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function CompactStatCardSkeleton() {
  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl p-4 animate-pulse">
      <div className="h-3 w-16 bg-background-tertiary rounded mb-2" />
      <div className="h-7 w-12 bg-background-tertiary rounded" />
    </div>
  );
}
