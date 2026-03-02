import { useEffect, useState, useCallback, useMemo, lazy, Suspense } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { SEOHead } from '../components/seo/SEOHead';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Breadcrumb } from '../components/rank-tracker/Breadcrumb';
import { KeywordHeader, KeywordHeaderSkeleton } from '../components/rank-tracker/KeywordHeader';
import { CompactStatCard, CompactStatCardSkeleton } from '../components/rank-tracker/CompactStatCard';
import { RankHistoryChartSkeleton } from '../components/rank-tracker/RankHistoryChart';
const RankHistoryChart = lazy(() => import('../components/rank-tracker/RankHistoryChart').then(m => ({ default: m.RankHistoryChart })));
import { SERPFeatureRow, SERPFeatureRowSkeleton } from '../components/rank-tracker/SERPFeatureRow';
import { RankChangeLog, RankChangeLogSkeleton } from '../components/rank-tracker/RankChangeLog';
import { DatacenterSpread, DatacenterSpreadSkeleton } from '../components/dashboard/DatacenterSpread';
import { ArrowLeft, Zap, Target } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import type { Monitor, Ranking, Project, ConsensusPosition } from '../types/database';

interface MonitorWithProject extends Monitor {
  projects: Project;
}

interface RankDataPoint {
  date: string;
  consensus: number;
  median?: number;
  annotation?: string;
}

interface RankChangeEntry {
  id: string;
  date: string;
  rank: number;
  change: number;
  note?: string;
  noteType?: 'info' | 'warning' | 'success';
}

interface DatacenterResult {
  name: string;
  position: number;
}

type SERPFeature =
  | 'featured_snippet'
  | 'people_also_ask'
  | 'image_pack'
  | 'video'
  | 'sitelinks'
  | 'shopping'
  | 'local_pack'
  | 'reviews'
  | 'top_stories'
  | 'knowledge_panel';

export function MonitorDetailPage() {
  const { hid, projectHid } = useParams<{ hid: string; projectHid?: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [monitor, setMonitor] = useState<MonitorWithProject | null>(null);
  const [rankings, setRankings] = useState<Ranking[]>([]);
  const [consensusHistory, setConsensusHistory] = useState<ConsensusPosition[]>([]);
  const [loading, setLoading] = useState(true);
  const [isChecking, setIsChecking] = useState(false);
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | 'custom'>('30d');

  useEffect(() => {
    if (user && hid) loadMonitor();
  }, [hid, user]);

  async function loadMonitor() {
    if (!user) return;
    try {
      const { data: monitorData, error: monitorError } = await supabase
        .from('monitors')
        .select('id, hid, keyword, canonical_url, device, locale, search_engine, is_active, project_id, projects!inner(id, hid, name, domain, user_id)')
        .eq('hid', hid as string)
        .eq('projects.user_id', user.id)
        .maybeSingle() as any;

      if (monitorError) {
        console.error('Error loading monitor:', monitorError);
        toast.error('Failed to load monitor');
      }

      if (monitorData) {
        setMonitor(monitorData as MonitorWithProject);

        const [rankingsRes, consensusRes] = await Promise.all([
          supabase
            .from('rankings')
            .select('id, monitor_id, position, datacenter, url_found, raw_data, checked_at')
            .eq('monitor_id', monitorData.id)
            .order('checked_at', { ascending: false })
            .limit(100),
          supabase
            .from('consensus_positions')
            .select('id, monitor_id, consensus_position, confidence, variance, datacenter_count, details, computed_at')
            .eq('monitor_id', monitorData.id)
            .order('computed_at', { ascending: true })
            .limit(100),
        ]);

        if (rankingsRes.error) {
          console.error('Error loading rankings:', rankingsRes.error);
          toast.error('Failed to load ranking data');
        }
        if (consensusRes.error) {
          console.error('Error loading consensus:', consensusRes.error);
          toast.error('Failed to load consensus data');
        }

        setRankings(rankingsRes.data || []);
        setConsensusHistory(consensusRes.data || []);
      }
    } catch (err) {
      console.error('Error loading monitor data:', err);
      toast.error('Failed to load monitor data');
    } finally {
      setLoading(false);
    }
  }

  async function handleInstantCheck() {
    if (!monitor || isChecking) return;
    setIsChecking(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error('Please sign in to run a check');
        return;
      }

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/serp-check`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ monitorId: monitor.id }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        toast.error(errData.error || 'Failed to start check');
        return;
      }

      toast.success('Instant check triggered');
      await loadMonitor();
    } catch (err) {
      console.error('Error running instant check:', err);
      toast.error('Failed to start check');
    } finally {
      setIsChecking(false);
    }
  }

  const getDaysFromRange = useCallback(() => {
    switch (dateRange) {
      case '7d': return 7;
      case '30d': return 30;
      case '90d': return 90;
      case 'custom': return 30;
    }
  }, [dateRange]);

  const chartData: RankDataPoint[] = useMemo(() => {
    const days = getDaysFromRange();
    const now = new Date();
    const startDate = new Date(now.getTime() - (days - 1) * 24 * 60 * 60 * 1000);

    if (consensusHistory.length === 0) {
      return [];
    }

    const dataByDate = new Map<string, ConsensusPosition>();
    for (const c of consensusHistory) {
      const dateKey = new Date(c.computed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (!dataByDate.has(dateKey) || new Date(c.computed_at) > new Date(dataByDate.get(dateKey)!.computed_at)) {
        dataByDate.set(dateKey, c);
      }
    }

    const result: RankDataPoint[] = [];
    let previousPosition: number | null = null;
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000);
      const dateKey = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const consensus = dataByDate.get(dateKey);

      if (consensus && consensus.consensus_position !== null) {
        result.push({
          date: dateKey,
          consensus: consensus.consensus_position,
          median: consensus.consensus_position,
        });
        previousPosition = consensus.consensus_position;
      } else if (previousPosition !== null) {
        // Fill gap with previous value to keep chart continuous
        result.push({
          date: dateKey,
          consensus: previousPosition,
          median: previousPosition,
        });
      }
    }

    return result;
  }, [consensusHistory, getDaysFromRange]);

  const currentPosition = chartData.length > 0 ? chartData[chartData.length - 1]?.consensus : null;
  const previousPosition = chartData.length > 1 ? chartData[chartData.length - 2]?.consensus : null;
  const change = currentPosition !== null && previousPosition !== null
    ? previousPosition - currentPosition
    : 0;

  const validPositions = chartData.filter(d => d.consensus > 0).map(d => d.consensus);
  const bestPosition = validPositions.length > 0 ? Math.min(...validPositions) : null;
  const worstPosition = validPositions.length > 0 ? Math.max(...validPositions) : null;

  const volatility = (() => {
    if (validPositions.length < 2) return 0;
    const mean = validPositions.reduce((a, b) => a + b, 0) / validPositions.length;
    return Math.round(
      Math.sqrt(validPositions.reduce((sum, p) => sum + Math.pow(p - mean, 2), 0) / validPositions.length) * 10
    ) / 10;
  })();

  // Build change log from real consensus data (not gap-filled chart data)
  const changeLogEntries: RankChangeEntry[] = useMemo(() => {
    // Deduplicate by date, keeping the latest per day
    const dataByDate = new Map<string, ConsensusPosition>();
    for (const c of consensusHistory) {
      if (c.consensus_position === null) continue;
      const dateKey = new Date(c.computed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (!dataByDate.has(dateKey) || new Date(c.computed_at) > new Date(dataByDate.get(dateKey)!.computed_at)) {
        dataByDate.set(dateKey, c);
      }
    }

    // Sort newest first, take the most recent 15 real data points
    const sorted = Array.from(dataByDate.values())
      .sort((a, b) => new Date(b.computed_at).getTime() - new Date(a.computed_at).getTime())
      .slice(0, 15);

    return sorted.map((d, i, arr) => {
      const prevEntry = arr[i + 1];
      const prevRank = prevEntry?.consensus_position ?? d.consensus_position;
      const rankChange = (prevRank ?? 0) - (d.consensus_position ?? 0);
      const dateKey = new Date(d.computed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return {
        id: d.id,
        date: dateKey,
        rank: d.consensus_position ?? 0,
        change: rankChange,
      };
    });
  }, [consensusHistory]);

  const datacenterResults: DatacenterResult[] = useMemo(() => {
    if (rankings.length === 0) return [];

    const latestByDc = new Map<string, Ranking>();
    for (const r of rankings) {
      if (r.position !== null && !latestByDc.has(r.datacenter)) {
        latestByDc.set(r.datacenter, r);
      }
    }

    return Array.from(latestByDc.values())
      .filter(r => r.position !== null)
      .map(r => ({
        name: r.datacenter,
        position: r.position!,
      }));
  }, [rankings]);

  const medianPosition = useMemo(() => datacenterResults.length > 0
    ? datacenterResults.map(d => d.position).sort((a, b) => a - b)[Math.floor(datacenterResults.length / 2)]
    : currentPosition ?? 0, [datacenterResults, currentPosition]);

  const { activeFeatures, ownedFeatures } = useMemo((): { activeFeatures: SERPFeature[]; ownedFeatures: SERPFeature[] } => {
    if (rankings.length === 0) return { activeFeatures: [], ownedFeatures: [] };

    // Get the latest check's rankings (all datacenters from the most recent checked_at batch)
    const latestCheckedAt = rankings[0]?.checked_at;
    if (!latestCheckedAt) return { activeFeatures: [], ownedFeatures: [] };

    // Rankings are ordered by checked_at DESC, so grab all from the latest batch
    const latestBatch = rankings.filter(r => r.checked_at === latestCheckedAt);

    // Count how many datacenters detected each feature
    const activeCounts = new Map<string, number>();
    const ownedCounts = new Map<string, number>();
    let validDcCount = 0;

    for (const r of latestBatch) {
      const rawData = r.raw_data as Record<string, unknown> | null;
      if (!rawData || rawData.error) continue;
      validDcCount++;

      const active = (rawData.serp_features_active as string[] | undefined) || [];
      const owned = (rawData.serp_features_owned as string[] | undefined) || [];

      for (const f of active) activeCounts.set(f, (activeCounts.get(f) || 0) + 1);
      for (const f of owned) ownedCounts.set(f, (ownedCounts.get(f) || 0) + 1);
    }

    if (validDcCount === 0) return { activeFeatures: [], ownedFeatures: [] };

    // Feature is "active" if seen in >= 50% of valid datacenter results
    const threshold = validDcCount * 0.5;
    const allFeatureKeys: SERPFeature[] = ['featured_snippet', 'people_also_ask', 'image_pack', 'video', 'sitelinks', 'shopping', 'local_pack', 'reviews', 'top_stories', 'knowledge_panel'];

    const activeResult = allFeatureKeys.filter(f => (activeCounts.get(f) || 0) >= threshold);
    const ownedResult = allFeatureKeys.filter(f => (ownedCounts.get(f) || 0) >= threshold);

    return { activeFeatures: activeResult, ownedFeatures: ownedResult };
  }, [rankings]);

  if (loading) {
    return (
      <div className=" p-6">
        <div className="h-4 w-48 bg-background-tertiary rounded mb-2 animate-pulse" />
        <KeywordHeaderSkeleton />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <CompactStatCardSkeleton />
          <CompactStatCardSkeleton />
          <CompactStatCardSkeleton />
          <CompactStatCardSkeleton />
        </div>
        <RankHistoryChartSkeleton />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          <div className="lg:col-span-2">
            <SERPFeatureRowSkeleton />
          </div>
          <DatacenterSpreadSkeleton />
        </div>
        <div className="mt-6">
          <RankChangeLogSkeleton />
        </div>
      </div>
    );
  }

  if (!monitor) {
    return (
      <div className=" p-6">
        <div className="bg-background-secondary border border-border-subtle rounded-xl p-8">
          <EmptyState
            icon={Target}
            title="Monitor not found"
            description="The monitor you're looking for doesn't exist or you don't have access to it."
            action={
              <Link to="/app/monitors">
                <Button icon={<ArrowLeft className="w-4 h-4" />}>Back to Monitors</Button>
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const locationCode = monitor.locale
    ? monitor.locale.split('-').pop() || monitor.locale
    : 'US';

  return (
    <div className="">
      <SEOHead title="Monitor Details" description="View detailed ranking statistics and history for this keyword monitor" noindex={true} />
      <div className="px-6 pt-6 pb-4 bg-background-secondary border-b border-border-subtle sticky top-0 z-30">
        <Breadcrumb
          items={projectHid
            ? [
                { label: 'Projects', href: '/app/projects' },
                { label: monitor.projects.name, href: `/app/projects/${monitor.projects.hid}` },
                { label: monitor.keyword },
              ]
            : [
                { label: 'Monitors', href: '/app/monitors' },
                { label: monitor.keyword },
              ]
          }
        />

        <div className="flex items-start justify-between">
          <KeywordHeader
            keyword={monitor.keyword}
            url={monitor.canonical_url}
            device={monitor.device as 'desktop' | 'mobile'}
            location={locationCode}
            searchEngine={monitor.search_engine}
          />

          <div className="flex items-center gap-3 mt-6">
            <Button icon={<Zap className="w-4 h-4" />} onClick={handleInstantCheck} loading={isChecking}>
              Instant Check
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CompactStatCard
            label="Current Rank"
            value={currentPosition !== null ? currentPosition : '--'}
            change={change}
            showTrend={currentPosition !== null}
            highlight
          />
          <CompactStatCard
            label="Best Rank"
            value={bestPosition !== null ? bestPosition : '--'}
          />
          <CompactStatCard
            label="Worst Rank"
            value={worstPosition !== null ? worstPosition : '--'}
          />
          <div>
            <CompactStatCard
              label="Volatility"
              value={validPositions.length > 0 ? volatility.toString() : '--'}
            />
            {volatility > 0 && (
              <p className={`text-xs font-medium mt-1 pl-1 ${
                volatility < 2 ? 'text-rank-up' : volatility < 5 ? 'text-amber-400' : 'text-rank-down'
              }`}>
                {volatility < 2 ? 'Low' : volatility < 5 ? 'Moderate' : 'High'}
              </p>
            )}
          </div>
        </div>

        <Suspense fallback={<RankHistoryChartSkeleton />}>
          <RankHistoryChart
            data={chartData}
            dateRange={dateRange}
            onDateRangeChange={setDateRange}
          />
        </Suspense>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <SERPFeatureRow
              activeFeatures={activeFeatures}
              ownedFeatures={ownedFeatures}
            />
          </div>
          <DatacenterSpread
            results={datacenterResults}
            medianPosition={medianPosition}
          />
        </div>

        <RankChangeLog entries={changeLogEntries} />
      </div>
    </div>
  );
}
