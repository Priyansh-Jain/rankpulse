import { createContext, useContext, useState, useCallback, useEffect, useRef, useMemo, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import type { Project, Monitor, IndexedUrl, ConsensusPosition, Ranking } from '../types/database';

/** Monitor row shape returned from Supabase join queries (may include nested projects relation) */
interface MonitorRow extends Monitor {
  projects?: { user_id: string };
}

/** IndexedUrl row shape returned from Supabase join queries (may include nested projects relation) */
interface IndexedUrlRow extends IndexedUrl {
  projects?: { user_id: string };
}

/** Subset of ConsensusPosition used in dashboard queries */
type ConsensusRow = Pick<ConsensusPosition, 'monitor_id' | 'consensus_position' | 'computed_at'>;

/** Subset of Ranking used in dashboard queries */
type RankingRow = Pick<Ranking, 'monitor_id' | 'position' | 'datacenter' | 'checked_at'>;

interface DashboardStats {
  visibilityScore: number;
  visibilityChange: number;
  avgRank: number;
  avgRankChange: number;
  indexedUrls: { indexed: number; total: number };
  alertCount: number;
}

export interface RankDataPoint {
  date: string;
  position: number;
  change?: number;
}

export interface RankMover {
  id: string;
  hid: string;
  keyword: string;
  url: string;
  position: number;
  change: number;
  lastChecked: string;
}

export interface DatacenterResult {
  name: string;
  position: number;
}

export interface IndexingIssue {
  id: string;
  url: string;
  status: 'indexed' | 'not_indexed' | 'pending' | 'error' | 'blocked';
  reason?: string;
  lastChecked: string;
}

interface DashboardState {
  selectedProject: Project | null;
  dateRange: '7d' | '30d' | '90d';
  loading: boolean;
  isRefreshing: boolean;
  error: string | null;
  projects: Project[];
  stats: DashboardStats;
  chartData: RankDataPoint[];
  gainers: RankMover[];
  losers: RankMover[];
  datacenterResults: DatacenterResult[];
  indexingIssues: IndexingIssue[];
  lastUpdated: Date | null;
  medianPosition: number;
}

interface DashboardActions {
  setSelectedProject: (project: Project | null) => void;
  setDateRange: (range: '7d' | '30d' | '90d') => void;
  refresh: () => void;
  clearError: () => void;
}

interface DashboardContextValue {
  state: DashboardState;
  actions: DashboardActions;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);

  const [stats, setStats] = useState<DashboardStats>({
    visibilityScore: 0,
    visibilityChange: 0,
    avgRank: 0,
    avgRankChange: 0,
    indexedUrls: { indexed: 0, total: 0 },
    alertCount: 0,
  });
  const [chartData, setChartData] = useState<RankDataPoint[]>([]);
  const [gainers, setGainers] = useState<RankMover[]>([]);
  const [losers, setLosers] = useState<RankMover[]>([]);
  const [datacenterResults, setDatacenterResults] = useState<DatacenterResult[]>([]);
  const [indexingIssues, setIndexingIssues] = useState<IndexingIssue[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const getDaysFromRange = useCallback(() => {
    switch (dateRange) {
      case '7d': return 7;
      case '30d': return 30;
      case '90d': return 90;
    }
  }, [dateRange]);

  const userId = user?.id;

  const loadDashboardData = useCallback(async (signal?: AbortSignal) => {
    if (!userId) return;
    setError(null);

    try {
      const days = getDaysFromRange();
      const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

      const [projectsRes, monitorsRes, indexedRes, alertsRes] = await Promise.all([
        supabase.from('projects').select('*').eq('user_id', userId),
        selectedProject
          ? supabase.from('monitors').select('*').eq('project_id', selectedProject.id).limit(100)
          : supabase.from('monitors').select('*, projects!inner(user_id)').eq('projects.user_id', userId).limit(100),
        selectedProject
          ? supabase.from('indexed_urls').select('*').eq('project_id', selectedProject.id).limit(100)
          : supabase.from('indexed_urls').select('*, projects!inner(user_id)').eq('projects.user_id', userId).limit(100),
        supabase.from('alerts').select('id', { count: 'exact', head: true }).eq('user_id', userId).eq('is_read', false),
      ]);
      if (signal?.aborted) return;

      // Check for query errors — throw so the outer catch sets error state
      if (projectsRes.error) throw new Error(`Projects: ${projectsRes.error.message}`);
      if (monitorsRes.error) throw new Error(`Monitors: ${monitorsRes.error.message}`);
      if (indexedRes.error) throw new Error(`Indexed URLs: ${indexedRes.error.message}`);

      setProjects(projectsRes.data || []);

      const monitors = (monitorsRes.data || []) as MonitorRow[];
      const indexedUrls = (indexedRes.data || []) as IndexedUrlRow[];
      const alertCount = alertsRes.count || 0;
      const monitorIds = monitors.map((m: MonitorRow) => m.id);

      let consensusData: ConsensusRow[] = [];
      let rankingsData: RankingRow[] = [];

      if (monitorIds.length > 0) {
        const [consensusRes, rankingsRes] = await Promise.all([
          supabase
            .from('consensus_positions')
            .select('monitor_id, consensus_position, computed_at')
            .in('monitor_id', monitorIds)
            .gte('computed_at', startDate)
            .order('computed_at', { ascending: true })
            .limit(100),
          supabase
            .from('rankings')
            .select('monitor_id, position, datacenter, checked_at')
            .in('monitor_id', monitorIds)
            .order('checked_at', { ascending: false })
            .limit(100),
        ]);
        if (consensusRes.error) console.error('Consensus query failed:', consensusRes.error.message);
        if (rankingsRes.error) console.error('Rankings query failed:', rankingsRes.error.message);
        consensusData = consensusRes.data || [];
        rankingsData = rankingsRes.data || [];
      }

      const filteredConsensus = consensusData;

      const dailyAvgByDate = new Map<string, { total: number; count: number }>();
      for (const c of filteredConsensus) {
        if (c.consensus_position === null) continue;
        const dateKey = new Date(c.computed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const existing = dailyAvgByDate.get(dateKey);
        if (existing) {
          existing.total += c.consensus_position;
          existing.count += 1;
        } else {
          dailyAvgByDate.set(dateKey, { total: c.consensus_position, count: 1 });
        }
      }

      const realChartData: RankDataPoint[] = [];
      let previousPosition: number | null = null;
      for (let i = 0; i < days; i++) {
        const date = new Date(Date.now() - (days - 1 - i) * 24 * 60 * 60 * 1000);
        const dateKey = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const dayData = dailyAvgByDate.get(dateKey);
        if (dayData) {
          const position = Math.round(dayData.total / dayData.count);
          const change = previousPosition !== null ? previousPosition - position : undefined;
          realChartData.push({ date: dateKey, position, change });
          previousPosition = position;
        } else if (previousPosition !== null) {
          // Fill gap with previous value to keep chart continuous
          realChartData.push({ date: dateKey, position: previousPosition });
        }
      }

      const latestConsensus = new Map<string, { current: number | null; previous: number | null }>();
      const sortedConsensus = [...filteredConsensus].sort(
        (a: ConsensusRow, b: ConsensusRow) => new Date(b.computed_at).getTime() - new Date(a.computed_at).getTime()
      );
      for (const c of sortedConsensus) {
        const existing = latestConsensus.get(c.monitor_id);
        if (!existing) {
          latestConsensus.set(c.monitor_id, { current: c.consensus_position, previous: null });
        } else if (existing.previous === null) {
          existing.previous = c.consensus_position;
        }
      }

      const realMovers: RankMover[] = monitors.map((m: MonitorRow) => {
        const consensus = latestConsensus.get(m.id);
        const current = consensus?.current ?? null;
        const previous = consensus?.previous ?? null;
        const change = current !== null && previous !== null ? previous - current : 0;
        return {
          id: m.id,
          hid: m.hid,
          keyword: m.keyword,
          url: m.canonical_url,
          position: current ?? 0,
          change,
          lastChecked: m.last_check_at || new Date().toISOString(),
        };
      }).filter((m: RankMover) => m.position > 0);

      const realGainers = realMovers.filter(m => m.change > 0).sort((a, b) => b.change - a.change).slice(0, 5);
      const realLosers = realMovers.filter(m => m.change < 0).sort((a, b) => a.change - b.change).slice(0, 5);

      const filteredRankings = rankingsData;

      let latestCheckMonitorId: string | null = null;
      if (filteredRankings.length > 0) {
        latestCheckMonitorId = filteredRankings[0].monitor_id;
      }

      const latestByDc = new Map<string, RankingRow>();
      for (const r of filteredRankings) {
        if (r.monitor_id !== latestCheckMonitorId) continue;
        if (r.position !== null && !latestByDc.has(r.datacenter)) {
          latestByDc.set(r.datacenter, r);
        }
      }
      const realDatacenterResults: DatacenterResult[] = Array.from(latestByDc.values()).map(r => ({
        name: r.datacenter,
        position: r.position ?? 0, // position is guaranteed non-null since we filter above
      }));

      const realIndexingIssues: IndexingIssue[] = indexedUrls.slice(0, 10).map((u: IndexedUrlRow) => ({
        id: u.id,
        url: u.canonical_url || u.url,
        status: u.status || 'pending',
        reason: u.status === 'not_indexed' ? (u.status_reason || 'Not found in index') : undefined,
        lastChecked: u.last_checked_at || new Date().toISOString(),
      }));

      const validPositions = realChartData.filter(d => d.position > 0).map(d => d.position);
      const avgRank = validPositions.length > 0
        ? Math.round(validPositions.reduce((sum, p) => sum + p, 0) / validPositions.length)
        : 0;

      const recentPositions = realChartData.slice(Math.max(0, realChartData.length - 7));
      const previousPositions = realChartData.slice(Math.max(0, realChartData.length - 14), Math.max(0, realChartData.length - 7));
      const recentAvg = recentPositions.length > 0
        ? Math.round(recentPositions.reduce((sum, d) => sum + d.position, 0) / recentPositions.length)
        : avgRank;
      const previousAvg = previousPositions.length > 0
        ? Math.round(previousPositions.reduce((sum, d) => sum + d.position, 0) / previousPositions.length)
        : recentAvg;
      const avgRankChange = previousAvg - recentAvg;

      const indexedCount = indexedUrls.filter((u: IndexedUrlRow) => u.status === 'indexed').length;
      const visibilityScore = monitors.length > 0 && avgRank > 0
        ? Math.round(Math.max(0, Math.min(100, (1 - (avgRank - 1) / 100) * 100)))
        : 0;

      if (signal?.aborted) return;

      setStats({
        visibilityScore,
        visibilityChange: avgRankChange,
        avgRank,
        avgRankChange,
        indexedUrls: { indexed: indexedCount, total: indexedUrls.length },
        alertCount,
      });
      setChartData(realChartData);
      setGainers(realGainers);
      setLosers(realLosers);
      setDatacenterResults(realDatacenterResults);
      setIndexingIssues(realIndexingIssues);
      setLastUpdated(new Date());
    } catch (err) {
      if (signal?.aborted) return;
      console.error('Error loading dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [userId, selectedProject, getDaysFromRange]);

  useEffect(() => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsRefreshing(false);
    loadDashboardData(controller.signal);
    return () => {
      controller.abort();
    };
  }, [loadDashboardData]);

  const refresh = useCallback(async () => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsRefreshing(true);
    try {
      await loadDashboardData(controller.signal);
    } finally {
      if (!controller.signal.aborted) {
        setIsRefreshing(false);
      }
    }
  }, [loadDashboardData]);

  const clearError = useCallback(() => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setError(null);
    setLoading(true);
    loadDashboardData(controller.signal);
  }, [loadDashboardData]);

  const medianPosition = useMemo(() => {
    if (datacenterResults.length === 0) return 0;
    const sorted = datacenterResults.map(d => d.position).sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)];
  }, [datacenterResults]);

  const value: DashboardContextValue = {
    state: {
      selectedProject,
      dateRange,
      loading,
      isRefreshing,
      error,
      projects,
      stats,
      chartData,
      gainers,
      losers,
      datacenterResults,
      indexingIssues,
      lastUpdated,
      medianPosition,
    },
    actions: {
      setSelectedProject,
      setDateRange,
      refresh,
      clearError,
    },
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
}
