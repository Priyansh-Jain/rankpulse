import { Shield, AlertTriangle, CheckCircle, TrendingUp, TrendingDown, Minus } from 'lucide-react';

type ConfidenceLevel = 'high' | 'medium' | 'low';

interface ConsensusCardProps {
  rank: number | null;
  confidence: number;
  variance: number;
  minRank: number;
  maxRank: number;
  previousRank?: number;
  checkedDatacenters: number;
  totalDatacenters: number;
}

function getConfidenceLevel(confidence: number): ConfidenceLevel {
  if (confidence >= 80) return 'high';
  if (confidence >= 50) return 'medium';
  return 'low';
}

function getConfidenceConfig(level: ConfidenceLevel) {
  switch (level) {
    case 'high':
      return {
        label: 'High Confidence',
        color: 'text-rank-up',
        bgColor: 'bg-rank-up/10',
        borderColor: 'border-rank-up/30',
        icon: CheckCircle,
      };
    case 'medium':
      return {
        label: 'Medium Confidence',
        color: 'text-amber-400',
        bgColor: 'bg-amber-400/10',
        borderColor: 'border-amber-400/30',
        icon: AlertTriangle,
      };
    case 'low':
      return {
        label: 'Low Confidence',
        color: 'text-rank-down',
        bgColor: 'bg-rank-down/10',
        borderColor: 'border-rank-down/30',
        icon: AlertTriangle,
      };
  }
}

function getVarianceLabel(variance: number): string {
  if (variance <= 1) return 'Very stable';
  if (variance <= 2) return 'Stable';
  if (variance <= 3) return 'Moderate fluctuation';
  if (variance <= 5) return 'High fluctuation';
  return 'Significant volatility';
}

export function ConsensusCard({
  rank,
  confidence,
  variance,
  minRank,
  maxRank,
  previousRank,
  checkedDatacenters,
  totalDatacenters,
}: ConsensusCardProps) {
  const safeConfidence = confidence ?? 0;
  const confidenceLevel = getConfidenceLevel(safeConfidence);
  const config = getConfidenceConfig(confidenceLevel);
  const ConfidenceIcon = config.icon;
  const varianceLabel = getVarianceLabel(variance);

  const change = previousRank && rank ? previousRank - rank : null;
  const ChangeIcon = change === null || change === 0 ? Minus : change > 0 ? TrendingUp : TrendingDown;
  const changeColor = change === null || change === 0 ? 'text-rank-neutral' : change > 0 ? 'text-rank-up' : 'text-rank-down';

  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl p-6">
      <div className="flex flex-col md:flex-row md:items-center gap-6">
        <div className="flex-1">
          <p className="text-label text-text-muted mb-2">Consensus Rank</p>
          <div className="flex items-baseline gap-3">
            {rank !== null ? (
              <>
                <span className="text-5xl font-bold text-text-primary">#{rank}</span>
                {change !== null && change !== 0 && (
                  <div className={`flex items-center gap-1 ${changeColor}`}>
                    <ChangeIcon className="w-5 h-5" />
                    <span className="font-semibold">{Math.abs(change)}</span>
                  </div>
                )}
              </>
            ) : (
              <span className="text-5xl font-bold text-text-muted">--</span>
            )}
          </div>
          {rank !== null && (
            <p className="text-sm text-text-muted mt-2">
              Range: #{minRank} - #{maxRank}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className={`px-4 py-3 rounded-xl border ${config.bgColor} ${config.borderColor}`}>
            <div className="flex items-center gap-2 mb-1">
              <ConfidenceIcon className={`w-4 h-4 ${config.color}`} />
              <span className={`text-sm font-medium ${config.color}`}>{config.label}</span>
            </div>
            <p className="text-2xl font-bold text-text-primary">{safeConfidence}%</p>
            <p className="text-xs text-text-muted mt-1">
              {checkedDatacenters}/{totalDatacenters} DCs responded
            </p>
          </div>

          <div className="px-4 py-3 bg-background-tertiary border border-border-subtle rounded-xl">
            <div className="flex items-center gap-2 mb-1">
              <Shield className="w-4 h-4 text-text-muted" />
              <span className="text-sm font-medium text-text-secondary">Variance</span>
            </div>
            <p className="text-2xl font-bold text-text-primary">±{variance}</p>
            <p className="text-xs text-text-muted mt-1">{varianceLabel}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ConsensusCardSkeleton() {
  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl p-6 animate-pulse">
      <div className="flex flex-col md:flex-row md:items-center gap-6">
        <div className="flex-1">
          <div className="h-3 w-24 bg-background-tertiary rounded mb-3" />
          <div className="h-12 w-24 bg-background-tertiary rounded mb-2" />
          <div className="h-4 w-32 bg-background-tertiary rounded" />
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="w-40 h-24 bg-background-tertiary rounded-xl" />
          <div className="w-40 h-24 bg-background-tertiary rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function ConsensusCardEmpty() {
  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl p-6">
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <Shield className="w-12 h-12 text-text-muted mx-auto mb-3" />
          <p className="text-text-secondary font-medium">No check results yet</p>
          <p className="text-sm text-text-muted mt-1">Run an instant check to see consensus data</p>
        </div>
      </div>
    </div>
  );
}
