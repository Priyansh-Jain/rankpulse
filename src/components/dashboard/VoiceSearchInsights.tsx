import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import {
  Mic,
  CheckCircle,
  XCircle,
  Loader2,
  HelpCircle,
} from 'lucide-react';

interface VoiceSearchRow {
  id: string;
  monitor_id: string;
  original_keyword: string;
  voice_variant: string;
  has_featured_snippet: boolean;
  voice_readiness_score: number;
  created_at: string;
}

interface VoiceSearchInsightsProps {
  projectId?: string;
}

function getReadinessColor(score: number): string {
  if (score >= 75) return 'text-rank-up';
  if (score >= 50) return 'text-amber-400';
  return 'text-rank-down';
}

function getReadinessBg(score: number): string {
  if (score >= 75) return 'bg-rank-up';
  if (score >= 50) return 'bg-amber-400';
  return 'bg-rank-down';
}

function getReadinessLabel(score: number): string {
  if (score >= 75) return 'Ready';
  if (score >= 50) return 'Partial';
  return 'Not Ready';
}

export function VoiceSearchInsights({ projectId }: VoiceSearchInsightsProps) {
  const { user } = useAuth();
  const [data, setData] = useState<VoiceSearchRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) loadData();
  }, [user, projectId]);

  async function loadData() {
    if (!user) return;
    try {
      let query = supabase
        .from('voice_search_variants')
        .select('*, monitors!inner(project_id)')
        .order('voice_readiness_score', { ascending: false })
        .limit(100);

      if (projectId) {
        query = query.eq('monitors.project_id', projectId);
      }

      const { data: rows, error } = await query;
      if (error) console.error('Error loading voice search data:', error);
      setData((rows as unknown as VoiceSearchRow[]) || []);
    } catch (err) {
      console.error('Error loading voice search data:', err);
    } finally {
      setLoading(false);
    }
  }

  const avgReadiness = useMemo(() => {
    if (data.length === 0) return 0;
    return Math.round(data.reduce((sum, d) => sum + d.voice_readiness_score, 0) / data.length);
  }, [data]);

  const snippetCount = useMemo(() => data.filter((d) => d.has_featured_snippet).length, [data]);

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
          icon={Mic}
          title="No voice search data"
          description="Voice search variant data will appear here once keywords are analyzed."
        />
      </Card>
    );
  }

  return (
    <Card padding="none">
      {/* Header */}
      <div className="p-6 border-b border-border-subtle">
        <div className="flex items-center gap-2 mb-4">
          <Mic className="w-5 h-5 text-accent" />
          <h3 className="text-h3 text-text-primary">Voice Search Insights</h3>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-background-tertiary rounded-lg">
            <p className={`text-2xl font-bold ${getReadinessColor(avgReadiness)}`}>{avgReadiness}</p>
            <p className="text-xs text-text-muted mt-1">Avg. Voice Readiness</p>
          </div>
          <div className="text-center p-3 bg-background-tertiary rounded-lg">
            <p className="text-2xl font-bold text-text-primary">{data.length}</p>
            <p className="text-xs text-text-muted mt-1">Voice Variants</p>
          </div>
          <div className="text-center p-3 bg-background-tertiary rounded-lg">
            <p className="text-2xl font-bold text-rank-up">{snippetCount}</p>
            <p className="text-xs text-text-muted mt-1">Featured Snippets</p>
          </div>
        </div>

        {/* Readiness Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-text-muted">Overall Voice Readiness</span>
            <span className={`text-xs font-medium ${getReadinessColor(avgReadiness)}`}>{avgReadiness}/100</span>
          </div>
          <div className="w-full h-2 bg-background-tertiary rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${getReadinessBg(avgReadiness)}`}
              style={{ width: `${avgReadiness}%` }}
            />
          </div>
        </div>
      </div>

      {/* Keywords Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border-subtle bg-background-tertiary">
              <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">Original Keyword</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">Voice Variant</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">
                <div className="flex items-center gap-1">
                  Featured Snippet
                  <HelpCircle className="w-3 h-3 text-text-muted" />
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">Readiness</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {data.map((row) => (
              <tr key={row.id} className="hover:bg-background-tertiary transition-colors">
                <td className="px-6 py-3 text-sm font-medium text-text-primary">{row.original_keyword}</td>
                <td className="px-6 py-3 text-sm text-text-secondary italic">{row.voice_variant}</td>
                <td className="px-6 py-3 text-sm">
                  {row.has_featured_snippet ? (
                    <span className="inline-flex items-center gap-1 text-rank-up">
                      <CheckCircle className="w-3.5 h-3.5" />
                      Yes
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-text-muted">
                      <XCircle className="w-3.5 h-3.5" />
                      No
                    </span>
                  )}
                </td>
                <td className="px-6 py-3 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-background-primary rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${getReadinessBg(row.voice_readiness_score)}`}
                        style={{ width: `${row.voice_readiness_score}%` }}
                      />
                    </div>
                    <span className={`text-xs font-medium ${getReadinessColor(row.voice_readiness_score)}`}>
                      {row.voice_readiness_score}
                    </span>
                    <span className={`text-xs px-1.5 py-0.5 rounded ${getReadinessColor(row.voice_readiness_score)} ${
                      row.voice_readiness_score >= 75 ? 'bg-rank-up/10' : row.voice_readiness_score >= 50 ? 'bg-amber-400/10' : 'bg-rank-down/10'
                    }`}>
                      {getReadinessLabel(row.voice_readiness_score)}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
