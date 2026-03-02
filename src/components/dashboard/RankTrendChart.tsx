import { useMemo, useCallback, useId } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';

interface RankDataPoint {
  date: string;
  position: number;
  change?: number;
}

interface RankTrendChartProps {
  data: RankDataPoint[];
  dateRange: '7d' | '30d' | '90d';
  onDateRangeChange: (range: '7d' | '30d' | '90d') => void;
}

export function RankTrendChart({ data, dateRange, onDateRangeChange }: RankTrendChartProps) {
  const gradientId = useId().replace(/:/g, '');

  const avgPosition = useMemo(() => {
    if (!data || data.length === 0) return 0;
    const valid = data.filter(d => d.position != null);
    if (valid.length === 0) return 0;
    return Math.round(valid.reduce((sum, d) => sum + d.position, 0) / valid.length);
  }, [data]);

  const hasSharpDrop = useMemo(() => data ? data.some((d, i) => {
    if (i === 0) return false;
    return d.position - data[i - 1].position > 5;
  }) : false, [data]);

  const tooltipFormatter = useCallback((value: number | undefined) => {
    if (value === undefined) return ['--', 'Position'];
    return [`#${value}`, 'Position'];
  }, []);

  if (!data || data.length === 0) {
    return (
      <div className="bg-background-secondary border border-border-subtle rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-h2 text-text-primary">Keyword Visibility</h2>
            <p className="text-muted text-text-muted mt-1">No data available</p>
          </div>
        </div>
        <div className="p-8 text-center text-text-muted">No ranking data yet</div>
      </div>
    );
  }

  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-h2 text-text-primary">Keyword Visibility</h2>
          <p className="text-muted text-text-muted mt-1">
            Average position: <span className="text-text-secondary font-medium">#{avgPosition}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-background-tertiary border border-border-subtle rounded-lg p-1">
            {(['7d', '30d', '90d'] as const).map((range) => (
              <button
                key={range}
                onClick={() => onDateRangeChange(range)}
                aria-pressed={dateRange === range}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  dateRange === range
                    ? 'bg-accent text-white'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>
      </div>

      <span className="sr-only">Average position: {avgPosition}, showing data for the last {dateRange === '7d' ? '7' : dateRange === '30d' ? '30' : '90'} days</span>
      <div className="h-72" role="img" aria-label="Rank trend chart showing position over time">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`rankGradient-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4F7CFF" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#4F7CFF" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#1F242C"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 12, fill: '#71717A' }}
              tickLine={false}
              axisLine={{ stroke: '#1F242C' }}
              tickMargin={8}
            />
            <YAxis
              reversed
              domain={[1, 'dataMax + 3']}
              tick={{ fontSize: 12, fill: '#71717A' }}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => `#${value}`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#161A20',
                border: '1px solid #1F242C',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              }}
              labelStyle={{ color: '#A1A1AA', marginBottom: 4 }}
              formatter={tooltipFormatter}
            />
            <ReferenceLine
              y={avgPosition}
              stroke="#4F7CFF"
              strokeDasharray="5 5"
              strokeOpacity={0.5}
            />
            <Area
              type="monotone"
              dataKey="position"
              stroke="#4F7CFF"
              strokeWidth={2}
              fill={`url(#rankGradient-${gradientId})`}
              animationDuration={500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {hasSharpDrop && (
        <div role="alert" className="mt-4 px-4 py-3 bg-rank-down/10 border border-rank-down/20 rounded-lg flex items-center gap-3">
          <div className="w-2 h-2 bg-rank-down rounded-full animate-pulse" />
          <p className="text-sm text-rank-down">
            Sharp rank drop detected - check for algorithm updates or technical issues
          </p>
        </div>
      )}
    </div>
  );
}

export function RankTrendChartSkeleton() {
  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl p-6 animate-pulse">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="h-6 w-40 bg-background-tertiary rounded mb-2" />
          <div className="h-4 w-32 bg-background-tertiary rounded" />
        </div>
        <div className="flex gap-3">
          <div className="h-10 w-28 bg-background-tertiary rounded-lg" />
          <div className="h-10 w-32 bg-background-tertiary rounded-lg" />
        </div>
      </div>
      <div className="h-72 bg-background-tertiary rounded-lg" />
    </div>
  );
}
