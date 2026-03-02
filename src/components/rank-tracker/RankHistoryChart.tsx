import { useState, useMemo, useCallback, useId } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceDot,
} from 'recharts';
import { Calendar } from 'lucide-react';

interface RankDataPoint {
  date: string;
  consensus: number;
  median?: number;
  annotation?: string;
}

interface RankHistoryChartProps {
  data: RankDataPoint[];
  dateRange: '7d' | '30d' | '90d' | 'custom';
  onDateRangeChange: (range: '7d' | '30d' | '90d' | 'custom') => void;
}

export function RankHistoryChart({ data, dateRange, onDateRangeChange }: RankHistoryChartProps) {
  const [showMedian, setShowMedian] = useState(false);
  const gradientId = useId().replace(/:/g, '');

  const annotations = useMemo(() => data ? data.filter(d => d.annotation) : [], [data]);

  const minRank = useMemo(() => data && data.length > 0 ? Math.min(...data.map(d => d.consensus)) : 0, [data]);
  const maxRank = useMemo(() => data && data.length > 0 ? Math.max(...data.map(d => d.consensus)) : 0, [data]);

  const tooltipContent = useCallback(({ active, payload, label }: { active?: boolean; payload?: readonly { payload: RankDataPoint }[]; label?: string | number }) => {
    if (!active || !payload?.length) return null;
    const point = payload[0].payload;
    return (
      <div className="bg-background-primary border border-border-subtle rounded-lg p-3 shadow-lg">
        <p className="text-text-muted text-sm mb-2">{label}</p>
        <p className="text-text-primary font-bold text-lg">
          #{point.consensus}
        </p>
        {showMedian && point.median && (
          <p className="text-text-secondary text-sm mt-1">
            Median: #{point.median}
          </p>
        )}
        {point.annotation && (
          <p className="text-amber-400 text-sm mt-2 pt-2 border-t border-border-subtle">
            {point.annotation}
          </p>
        )}
      </div>
    );
  }, [showMedian]);

  if (!data || data.length === 0) {
    return (
      <div className="bg-background-secondary border border-border-subtle rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-h2 text-text-primary">Rank History</h2>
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
          <h2 className="text-h2 text-text-primary">Rank History</h2>
          <p className="text-muted text-text-muted mt-1">
            Position #{minRank} - #{maxRank} in this period
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 mr-2">
            <button
              onClick={() => setShowMedian(false)}
              aria-pressed={!showMedian}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                !showMedian
                  ? 'bg-accent text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Consensus
            </button>
            <button
              onClick={() => setShowMedian(true)}
              aria-pressed={showMedian}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                showMedian
                  ? 'bg-accent text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              + Median
            </button>
          </div>

          <div className="flex items-center gap-1 bg-background-tertiary border border-border-subtle rounded-lg p-1">
            {(['7d', '30d', '90d', 'custom'] as const).map((range) => (
              <button
                key={range}
                onClick={() => onDateRangeChange(range)}
                aria-pressed={dateRange === range}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors flex items-center gap-1.5 ${
                  dateRange === range
                    ? 'bg-accent text-white'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {range === 'custom' && <Calendar className="w-3.5 h-3.5" />}
                {range === 'custom' ? 'Custom' : range}
              </button>
            ))}
          </div>
        </div>
      </div>

      <span className="sr-only">Current position: {data[data.length - 1]?.consensus ?? 'N/A'}, showing data for the last {dateRange === '7d' ? '7' : dateRange === '30d' ? '30' : dateRange === '90d' ? '90' : 'custom'} days</span>
      <div className="h-80" role="img" aria-label="Rank history chart showing position changes over time">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`consensusGradient-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4F7CFF" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#4F7CFF" stopOpacity={0} />
              </linearGradient>
              <linearGradient id={`medianGradient-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#71717A" stopOpacity={0.1} />
                <stop offset="95%" stopColor="#71717A" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#1F242C"
              vertical={false}
              strokeOpacity={0.5}
            />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: '#71717A' }}
              tickLine={false}
              axisLine={{ stroke: '#1F242C' }}
              tickMargin={12}
            />
            <YAxis
              reversed
              domain={[1, 'dataMax + 5']}
              tick={{ fontSize: 11, fill: '#71717A' }}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => `#${value}`}
              width={45}
            />
            <Tooltip
              content={tooltipContent}
            />

            {showMedian && (
              <Area
                type="monotone"
                dataKey="median"
                stroke="#71717A"
                strokeWidth={1}
                strokeDasharray="4 4"
                fill={`url(#medianGradient-${gradientId})`}
                animationDuration={300}
              />
            )}

            <Area
              type="monotone"
              dataKey="consensus"
              stroke="#4F7CFF"
              strokeWidth={2}
              fill={`url(#consensusGradient-${gradientId})`}
              animationDuration={500}
            />

            {annotations.map((point) => (
              <ReferenceDot
                key={point.date}
                x={point.date}
                y={point.consensus}
                r={6}
                fill="#F59E0B"
                stroke="#161A20"
                strokeWidth={2}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {annotations.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-3">
          {annotations.map((point) => (
            <div
              key={point.date}
              className="flex items-center gap-2 px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg"
            >
              <div className="w-2 h-2 bg-amber-500 rounded-full" />
              <span className="text-sm text-amber-400">{point.date}: {point.annotation}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function RankHistoryChartSkeleton() {
  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl p-6 animate-pulse">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="h-6 w-32 bg-background-tertiary rounded mb-2" />
          <div className="h-4 w-48 bg-background-tertiary rounded" />
        </div>
        <div className="flex gap-3">
          <div className="h-10 w-32 bg-background-tertiary rounded-lg" />
          <div className="h-10 w-48 bg-background-tertiary rounded-lg" />
        </div>
      </div>
      <div className="h-80 bg-background-tertiary rounded-lg" />
    </div>
  );
}
