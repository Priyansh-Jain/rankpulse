import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import {
  Sparkles,
  CheckCircle,
  XCircle,
  Loader2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

interface AiOverviewRow {
  id: string;
  monitor_id: string;
  ai_overview_detected: boolean;
  site_cited: boolean;
  checked_at: string;
  monitors: {
    keyword: string;
    canonical_url: string;
  } | null;
}

interface AIOverviewTrackerProps {
  projectId?: string;
}

export function AIOverviewTracker({ projectId }: AIOverviewTrackerProps) {
  const { user } = useAuth();
  const [data, setData] = useState<AiOverviewRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) loadData();
  }, [user, projectId]);

  async function loadData() {
    if (!user) return;
    try {
      let query = supabase
        .from('ai_overview_tracking')
        .select('*, monitors!inner(keyword, canonical_url, project_id)')
        .order('checked_at', { ascending: false })
        .limit(100);

      if (projectId) {
        query = query.eq('monitors.project_id', projectId);
      }

      const { data: rows, error } = await query;
      if (error) console.error('Error loading AI overview data:', error);
      setData((rows as unknown as AiOverviewRow[]) || []);
    } catch (err) {
      console.error('Error loading AI overview data:', err);
    } finally {
      setLoading(false);
    }
  }

  const stats = useMemo(() => {
    if (data.length === 0) return { triggerRate: 0, citedRate: 0, total: 0, detected: 0, cited: 0 };
    const detected = data.filter((d) => d.ai_overview_detected).length;
    const cited = data.filter((d) => d.site_cited).length;
    return {
      triggerRate: Math.round((detected / data.length) * 100),
      citedRate: detected > 0 ? Math.round((cited / detected) * 100) : 0,
      total: data.length,
      detected,
      cited,
    };
  }, [data]);

  // Deduplicate by monitor_id to show latest status per keyword
  const latestByKeyword = useMemo(() => {
    const seen = new Map<string, AiOverviewRow>();
    for (const row of data) {
      if (!seen.has(row.monitor_id)) {
        seen.set(row.monitor_id, row);
      }
    }
    return Array.from(seen.values());
  }, [data]);

  if (loading) {
    return (
      <Card>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-accent" />
        </div>
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Sparkles}
          title="No AI Overview data"
          description="AI Overview tracking data will appear here once keywords are checked."
        />
      </Card>
    );
  }

  return (
    <Card padding="none">
      {/* Header Stats */}
      <div className="p-6 border-b border-border-subtle">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-accent" />
          <h3 className="text-h3 text-text-primary">AI Overview Tracker</h3>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-background-tertiary rounded-lg">
            <p className="text-2xl font-bold text-text-primary">{stats.triggerRate}%</p>
            <p className="text-xs text-text-muted mt-1">Keywords Trigger AI Overviews</p>
          </div>
          <div className="text-center p-3 bg-background-tertiary rounded-lg">
            <p className="text-2xl font-bold text-rank-up">{stats.citedRate}%</p>
            <p className="text-xs text-text-muted mt-1">Your Site Cited</p>
          </div>
          <div className="text-center p-3 bg-background-tertiary rounded-lg">
            <p className="text-2xl font-bold text-text-primary">{stats.total}</p>
            <p className="text-xs text-text-muted mt-1">Keywords Tracked</p>
          </div>
        </div>

        {/* Impact Insight */}
        <div className="mt-4 p-3 bg-accent/5 border border-accent/20 rounded-lg">
          <div className="flex items-center gap-2">
            {stats.triggerRate > 50 ? (
              <TrendingDown className="w-4 h-4 text-amber-400" />
            ) : (
              <TrendingUp className="w-4 h-4 text-rank-up" />
            )}
            <p className="text-sm text-text-secondary">
              {stats.triggerRate > 50
                ? `${stats.triggerRate}% of your keywords trigger AI Overviews. Keywords with AI Overviews may see lower organic CTR.`
                : `Only ${stats.triggerRate}% of your keywords trigger AI Overviews. Your organic traffic is less affected by AI summaries.`}
            </p>
          </div>
        </div>
      </div>

      {/* Keywords Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border-subtle bg-background-tertiary">
              <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">Keyword</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">AI Overview</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">Your Site Cited</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {latestByKeyword.slice(0, 20).map((row) => (
              <tr key={row.id} className="hover:bg-background-tertiary transition-colors">
                <td className="px-6 py-3 text-sm font-medium text-text-primary">
                  {row.monitors?.keyword || '--'}
                </td>
                <td className="px-6 py-3 text-sm">
                  {row.ai_overview_detected ? (
                    <span className="inline-flex items-center gap-1 text-amber-400">
                      <Sparkles className="w-3.5 h-3.5" />
                      Detected
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-text-muted">
                      <XCircle className="w-3.5 h-3.5" />
                      None
                    </span>
                  )}
                </td>
                <td className="px-6 py-3 text-sm">
                  {row.ai_overview_detected ? (
                    row.site_cited ? (
                      <span className="inline-flex items-center gap-1 text-rank-up">
                        <CheckCircle className="w-3.5 h-3.5" />
                        Cited
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rank-down">
                        <XCircle className="w-3.5 h-3.5" />
                        Not Cited
                      </span>
                    )
                  ) : (
                    <span className="text-text-muted">--</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
