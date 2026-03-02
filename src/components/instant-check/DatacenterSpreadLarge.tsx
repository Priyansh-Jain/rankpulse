import { useMemo } from 'react';
import { Globe, Info } from 'lucide-react';

interface DatacenterResult {
  name: string;
  position: number;
  status: 'normal' | 'lagging' | 'outlier' | 'error';
  responseTime?: number;
}

interface DatacenterSpreadLargeProps {
  results: DatacenterResult[];
  medianPosition: number;
  isLoading?: boolean;
  checkedCount?: number;
  totalCount?: number;
}

export function DatacenterSpreadLarge({
  results,
  medianPosition,
  isLoading,
  checkedCount,
  totalCount,
}: DatacenterSpreadLargeProps) {
  const validResults = results.filter(r => r.status !== 'error');

  if (validResults.length === 0) {
    return <div className="text-center text-text-muted py-4">No valid datacenter results</div>;
  }

  // Filter out position 0 (not found) from statistical calculations
  const positions = validResults.map(r => r.position).filter(p => p > 0);
  if (positions.length === 0) {
    return <div className="text-center text-text-muted py-4">No valid datacenter results</div>;
  }
  const minPosition = Math.min(...positions);
  const maxPosition = Math.max(...positions);
  const range = maxPosition - minPosition || 1;

  const spreadMessage = useMemo(() => {
    if (range <= 1) return 'Excellent consistency across all datacenters';
    if (range <= 2) return `Most DCs show #${minPosition}-#${maxPosition}`;
    if (range <= 4) return 'Moderate spread suggests recent changes';
    return 'Wide spread suggests ongoing Google update';
  }, [range, minPosition, maxPosition]);

  const getPositionPercentage = (position: number) => {
    if (range === 0) return 50;
    // Pad 5% on each side so edge dots aren't clipped
    return 5 + ((position - minPosition) / range) * 90;
  };

  const getStatusColor = (status: DatacenterResult['status']) => {
    switch (status) {
      case 'normal': return 'bg-accent';
      case 'lagging': return 'bg-amber-400';
      case 'outlier': return 'bg-rank-down';
      case 'error': return 'bg-text-muted';
    }
  };

  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-h3 text-text-primary">Datacenter Spread</h3>
          <p className="text-muted text-text-muted mt-1">
            {isLoading && checkedCount !== undefined && totalCount
              ? `Checking ${checkedCount}/${totalCount} datacenters...`
              : spreadMessage}
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-accent rounded-full" />
            <span className="text-text-muted">Normal</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-amber-400 rounded-full" />
            <span className="text-text-muted">Lagging</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-rank-down rounded-full" />
            <span className="text-text-muted">Outlier</span>
          </div>
        </div>
      </div>

      <div className="relative mt-8 mb-6">
        <div className="flex items-center justify-between text-sm text-text-muted mb-2">
          <span>#{minPosition}</span>
          <span>#{maxPosition}</span>
        </div>

        <div className="relative h-16 bg-background-tertiary border border-border-subtle rounded-lg overflow-hidden">
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-rank-up z-10"
            style={{ left: `${getPositionPercentage(medianPosition)}%` }}
          >
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-rank-up text-white text-xs font-medium rounded whitespace-nowrap">
              Median #{medianPosition}
            </div>
          </div>

          <div className="absolute inset-y-0 left-0 right-0 flex items-center">
            {validResults.filter(r => r.position > 0).map((result) => (
              <div
                key={result.name}
                className="absolute group"
                style={{
                  left: `${getPositionPercentage(result.position)}%`,
                  transform: 'translateX(-50%)',
                }}
              >
                <div
                  className={`w-3.5 h-3.5 rounded-full ${getStatusColor(result.status)} border-2 border-background-secondary cursor-pointer transition-transform hover:scale-125`}
                />
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-background-primary border border-border-subtle rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 shadow-lg">
                  <p className="font-medium text-text-primary">{result.name}</p>
                  <p className="text-text-muted">Position: #{result.position}</p>
                  {result.responseTime && (
                    <p className="text-text-muted">{result.responseTime}ms</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-1 text-sm text-text-muted">
            <span className="font-medium text-rank-up">Best:</span> #{minPosition}
          </div>
          <div className="flex items-center gap-1 text-sm text-text-muted">
            <span className="font-medium text-rank-down">Worst:</span> #{maxPosition}
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-border-subtle">
        <div className="flex items-start gap-2 text-sm">
          <Info className="w-4 h-4 text-text-muted mt-0.5 flex-shrink-0" />
          <p className="text-text-muted">
            {range <= 2
              ? 'Your ranking is stable across Google\'s infrastructure. This is a reliable position.'
              : 'Rankings vary between datacenters. This is normal during Google updates or when your content is being re-indexed.'}
          </p>
        </div>
      </div>
    </div>
  );
}

export function DatacenterSpreadLargeSkeleton() {
  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl p-6 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="h-5 w-32 bg-background-tertiary rounded mb-2" />
          <div className="h-4 w-48 bg-background-tertiary rounded" />
        </div>
        <div className="flex gap-4">
          <div className="h-4 w-16 bg-background-tertiary rounded" />
          <div className="h-4 w-16 bg-background-tertiary rounded" />
          <div className="h-4 w-16 bg-background-tertiary rounded" />
        </div>
      </div>
      <div className="mt-8 mb-6">
        <div className="flex justify-between mb-2">
          <div className="h-4 w-6 bg-background-tertiary rounded" />
          <div className="h-4 w-6 bg-background-tertiary rounded" />
        </div>
        <div className="h-16 bg-background-tertiary rounded-lg" />
      </div>
      <div className="pt-4 border-t border-border-subtle">
        <div className="h-4 w-full bg-background-tertiary rounded" />
      </div>
    </div>
  );
}

export function DatacenterSpreadLargeEmpty() {
  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl p-6">
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <Globe className="w-12 h-12 text-text-muted mx-auto mb-3" />
          <p className="text-text-secondary font-medium">No datacenter data</p>
          <p className="text-sm text-text-muted mt-1">Run a check to see spread visualization</p>
        </div>
      </div>
    </div>
  );
}
