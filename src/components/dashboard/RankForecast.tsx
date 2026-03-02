import { useMemo, useState, useId } from 'react';
import { Card } from '../ui/Card';
import {
  generateForecast,
  getTrendDirection,
  getConfidenceLevel,
} from '../../lib/forecasting';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Brain,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

interface RankDataPoint {
  date: string;
  position: number;
}

interface RankForecastProps {
  historicalData: RankDataPoint[];
  keyword?: string;
}

const FORECAST_PERIODS = [
  { value: 30, label: '30 Days' },
  { value: 60, label: '60 Days' },
  { value: 90, label: '90 Days' },
] as const;

const trendConfig = {
  improving: { icon: TrendingUp, label: 'Improving', color: 'text-rank-up', bg: 'bg-rank-up/10' },
  declining: { icon: TrendingDown, label: 'Declining', color: 'text-rank-down', bg: 'bg-rank-down/10' },
  stable: { icon: Minus, label: 'Stable', color: 'text-amber-400', bg: 'bg-amber-400/10' },
};

const confidenceConfig = {
  high: { label: 'High Confidence', color: 'text-rank-up', bg: 'bg-rank-up/10', border: 'border-rank-up/30' },
  medium: { label: 'Medium Confidence', color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/30' },
  low: { label: 'Low Confidence', color: 'text-text-muted', bg: 'bg-background-tertiary', border: 'border-border-subtle' },
};

export function RankForecast({ historicalData, keyword }: RankForecastProps) {
  const [period, setPeriod] = useState<30 | 60 | 90>(30);
  const gradientId = useId().replace(/:/g, '');

  const forecast = useMemo(() => generateForecast(historicalData, period), [historicalData, period]);
  const trend = useMemo(() => getTrendDirection(historicalData), [historicalData]);
  const confidence = useMemo(() => getConfidenceLevel(historicalData), [historicalData]);

  const trendInfo = trendConfig[trend];
  const confidenceInfo = confidenceConfig[confidence];
  const TrendIcon = trendInfo.icon;

  // Combine historical tail + forecast for a seamless chart
  const chartData = useMemo(() => {
    const histTail = historicalData.slice(-7).map((d) => ({
      date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      actual: d.position,
      predicted: null as number | null,
      upper: null as number | null,
      lower: null as number | null,
    }));

    const forecastData = forecast.map((f) => ({
      date: f.date,
      actual: null as number | null,
      predicted: f.predicted,
      upper: f.upper,
      lower: f.lower,
    }));

    // Bridge point: last historical value as the first forecast point
    if (histTail.length > 0 && forecastData.length > 0) {
      const lastHist = histTail[histTail.length - 1];
      lastHist.predicted = lastHist.actual;
      lastHist.upper = lastHist.actual;
      lastHist.lower = lastHist.actual;
    }

    return [...histTail, ...forecastData];
  }, [historicalData, forecast]);

  if (historicalData.length < 7) {
    return (
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Brain className="w-5 h-5 text-accent" />
          <h3 className="text-h3 text-text-primary">Rank Forecast</h3>
        </div>
        <div className="text-center py-8 text-text-muted">
          <p>Need at least 7 data points for forecasting.</p>
          <p className="text-xs mt-1">Currently: {historicalData.length} data points</p>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-accent" />
          <div>
            <h3 className="text-h3 text-text-primary">Rank Forecast</h3>
            {keyword && <p className="text-xs text-text-muted mt-0.5">{keyword}</p>}
          </div>
        </div>

        <div className="flex items-center gap-1 bg-background-tertiary border border-border-subtle rounded-lg p-1">
          {FORECAST_PERIODS.map((fp) => (
            <button
              key={fp.value}
              onClick={() => setPeriod(fp.value)}
              aria-pressed={period === fp.value}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                period === fp.value
                  ? 'bg-accent text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {fp.label}
            </button>
          ))}
        </div>
      </div>

      {/* Trend + Confidence */}
      <div className="flex items-center gap-3 mb-4">
        <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${trendInfo.bg}`}>
          <TrendIcon className={`w-4 h-4 ${trendInfo.color}`} />
          <span className={`text-sm font-medium ${trendInfo.color}`}>{trendInfo.label}</span>
        </div>
        <div className={`inline-flex items-center px-3 py-1.5 rounded-lg border ${confidenceInfo.bg} ${confidenceInfo.border}`}>
          <span className={`text-sm font-medium ${confidenceInfo.color}`}>{confidenceInfo.label}</span>
        </div>
      </div>

      {/* Forecast Chart */}
      <div className="h-64" role="img" aria-label="Rank forecast chart">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`forecastGradient-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4F7CFF" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#4F7CFF" stopOpacity={0} />
              </linearGradient>
              <linearGradient id={`confidenceGradient-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4F7CFF" stopOpacity={0.08} />
                <stop offset="95%" stopColor="#4F7CFF" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1F242C" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: '#71717A' }}
              tickLine={false}
              axisLine={{ stroke: '#1F242C' }}
              tickMargin={8}
            />
            <YAxis
              reversed
              domain={[1, 'dataMax + 3']}
              tick={{ fontSize: 11, fill: '#71717A' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `#${value}`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#161A20',
                border: '1px solid #1F242C',
                borderRadius: '8px',
              }}
              labelStyle={{ color: '#A1A1AA', marginBottom: 4 }}
              formatter={((value: number | null | undefined, name: string) => {
                if (value == null) return ['\u2014', name];
                const labels: Record<string, string> = {
                  actual: 'Actual',
                  predicted: 'Predicted',
                  upper: 'Upper Bound',
                  lower: 'Lower Bound',
                };
                return [`#${value}`, labels[name] || name];
              }) as never}
            />
            {/* Confidence interval band */}
            <Area
              type="monotone"
              dataKey="upper"
              stroke="none"
              fill={`url(#confidenceGradient-${gradientId})`}
              connectNulls={false}
            />
            <Area
              type="monotone"
              dataKey="lower"
              stroke="none"
              fill={`url(#confidenceGradient-${gradientId})`}
              connectNulls={false}
            />
            {/* Actual line */}
            <Area
              type="monotone"
              dataKey="actual"
              stroke="#4F7CFF"
              strokeWidth={2}
              fill={`url(#forecastGradient-${gradientId})`}
              connectNulls={false}
            />
            {/* Predicted line */}
            <Area
              type="monotone"
              dataKey="predicted"
              stroke="#4F7CFF"
              strokeWidth={2}
              strokeDasharray="5 5"
              fill="none"
              connectNulls={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center gap-4 mt-3 text-xs text-text-muted">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-0.5 bg-[#4F7CFF]" />
          <span>Actual</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-0.5 bg-[#4F7CFF]" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #4F7CFF 0, #4F7CFF 3px, transparent 3px, transparent 6px)' }} />
          <span>Predicted</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-3 bg-[#4F7CFF]/10 rounded-sm" />
          <span>Confidence Interval</span>
        </div>
      </div>
    </Card>
  );
}
