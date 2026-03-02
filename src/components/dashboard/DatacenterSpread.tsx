import { useMemo } from 'react';
import { Globe } from 'lucide-react';

interface DatacenterResult {
  name: string;
  position: number;
}

interface DatacenterSpreadProps {
  results: DatacenterResult[];
  medianPosition: number;
}

export function DatacenterSpread({ results, medianPosition }: DatacenterSpreadProps) {
  const { min, max, variance } = useMemo(() => {
    if (results.length === 0) return { min: 0, max: 0, variance: 0 };
    // Filter out position 0 (not found) from statistical calculations
    const positions = results.map(r => r.position).filter((p): p is number => p != null && p > 0);
    if (positions.length === 0) return { min: 0, max: 0, variance: 0 };
    const minPos = Math.min(...positions);
    const maxPos = Math.max(...positions);
    const mean = positions.reduce((a, b) => a + b, 0) / positions.length;
    const variance = Math.round(
      Math.sqrt(positions.reduce((sum, p) => sum + Math.pow(p - mean, 2), 0) / positions.length) * 10
    ) / 10;
    return { min: minPos, max: maxPos, variance };
  }, [results]);

  const chartMin = Math.max(1, min - 2);
  const chartMax = max + 2;
  const range = chartMax - chartMin;

  const getBarPosition = (position: number) => {
    if (range === 0) return 50;
    return ((position - chartMin) / range) * 100;
  };

  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-text-muted" />
          <h3 className="text-h3 text-text-primary">Datacenter Spread</h3>
        </div>
        <div className="flex items-center gap-4 text-muted">
          <span className="text-text-muted">
            Variance: <span className={`font-medium ${variance > 3 ? 'text-rank-down' : 'text-text-secondary'}`}>{variance}</span>
          </span>
        </div>
      </div>

      <table className="sr-only">
        <caption>Datacenter position details</caption>
        <thead>
          <tr>
            <th>Datacenter</th>
            <th>Position</th>
          </tr>
        </thead>
        <tbody>
          {results.map((dc) => (
            <tr key={dc.name}>
              <td>{dc.name}</td>
              <td>#{dc.position}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="relative h-32 sm:h-40 mb-4" role="img" aria-label={`Datacenter position spread chart. Median position: ${medianPosition}, showing ${results.length} datacenters`}>
        <div className="absolute inset-x-0 top-0 flex justify-between text-label text-text-muted px-1">
          <span>#{chartMin}</span>
          <span>#{chartMax}</span>
        </div>

        <div className="absolute inset-x-0 top-6 bottom-6">
          <div className="h-full bg-background-tertiary rounded-lg relative overflow-hidden">
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-accent z-10"
              style={{ left: `${getBarPosition(medianPosition)}%` }}
            />
            <div
              className="absolute top-1 text-label text-accent font-medium"
              style={{ left: `${getBarPosition(medianPosition)}%`, transform: 'translateX(-50%)' }}
            >
              Median
            </div>

            <div className="absolute inset-x-0 bottom-0 h-8 flex items-end gap-1 px-2">
              {results.filter((dc) => dc.position > 0).map((dc) => {
                const left = getBarPosition(dc.position);
                const isOutlier = Math.abs(dc.position - medianPosition) > 3;
                return (
                  <div
                    key={dc.name}
                    className="absolute bottom-0 group"
                    style={{ left: `${left}%`, transform: 'translateX(-50%)' }}
                  >
                    <div
                      className={`w-2 sm:w-2 min-w-[12px] h-6 rounded-t ${
                        isOutlier ? 'bg-rank-down' : 'bg-accent'
                      } transition-all hover:h-8`}
                    />
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-background-primary border border-border-subtle rounded text-label text-text-primary whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
                      {dc.name}: #{dc.position}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 flex justify-between text-label text-text-muted">
          <span className="text-rank-up">Better</span>
          <span className="text-rank-down">Worse</span>
        </div>
      </div>

      <div className="flex items-center justify-between text-muted border-t border-border-subtle pt-3">
        <span className="text-text-muted">
          Range: <span className="text-text-secondary font-medium">#{min} - #{max}</span>
        </span>
        <span className="text-text-muted">
          {results.length} datacenters
        </span>
      </div>
    </div>
  );
}

export function DatacenterSpreadSkeleton() {
  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl p-5 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-5 w-36 bg-background-tertiary rounded" />
        <div className="h-4 w-24 bg-background-tertiary rounded" />
      </div>
      <div className="h-32 bg-background-tertiary rounded-lg mb-4" />
      <div className="flex justify-between pt-3 border-t border-border-subtle">
        <div className="h-4 w-24 bg-background-tertiary rounded" />
        <div className="h-4 w-20 bg-background-tertiary rounded" />
      </div>
    </div>
  );
}
