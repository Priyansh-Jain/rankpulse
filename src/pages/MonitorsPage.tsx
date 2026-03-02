import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SEOHead } from '../components/seo/SEOHead';
import { Header } from '../components/layout/Header';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { supabase } from '../lib/supabase';
import { fetchWithRetry } from '../lib/fetchWithRetry';
import { useAuth } from '../contexts/AuthContext';
import {
  Target,
  TrendingUp,
  TrendingDown,
  Minus,
  Zap,
  Monitor as MonitorIcon,
  Smartphone,
  ExternalLink,
  Search,
  ChevronDown,
  Check,
  AlertTriangle,
  RefreshCw,
  Download,
} from 'lucide-react';
import { downloadCSV, formatCSVDate } from '../lib/export';
import { useToast } from '../contexts/ToastContext';
import type { Monitor, Project, ConsensusPosition } from '../types/database';

/** Subset of ConsensusPosition fields used by the monitors list query */
type ConsensusRow = Pick<ConsensusPosition, 'monitor_id' | 'consensus_position' | 'computed_at'>;

/** Monitor row with joined project relation and computed consensus data */
interface MonitorWithProject extends Monitor {
  projects: Project;
  latest_consensus?: ConsensusRow | null;
  previous_consensus?: ConsensusRow | null;
}

/** Shape of monitor data returned from Supabase join query (before consensus enrichment) */
interface MonitorQueryRow extends Monitor {
  projects: Project;
}

export function MonitorsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [monitors, setMonitors] = useState<MonitorWithProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [filter, setFilter] = useState<'all' | 'desktop' | 'mobile'>('all');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (user) loadMonitors();
  }, [user]);

  async function loadMonitors() {
    if (!user) return;
    setLoadError(false);
    try {
      // Cast needed: Supabase generated types don't include joined relations in the return type
      const { data: monitorsData, error: monitorsError } = await supabase
        .from('monitors')
        .select('id, hid, keyword, canonical_url, device, locale, search_engine, is_active, created_at, last_check_at, project_id, search_volume, projects!inner(id, hid, name, domain, user_id)')
        .eq('projects.user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50) as unknown as { data: MonitorQueryRow[] | null; error: { message: string } | null };

      if (monitorsError) {
        console.error('Error loading monitors:', monitorsError);
        setLoadError(true);
        toast.error('Failed to load monitors');
        return;
      }

      if (!monitorsData || monitorsData.length === 0) {
        setMonitors([]);
        return;
      }

      const monitorIds = monitorsData.map((m: MonitorQueryRow) => m.id);
      // Cast needed: Supabase generated types don't match partial select return type
      const { data: consensusData, error: consensusError } = await supabase
        .from('consensus_positions')
        .select('monitor_id, consensus_position, computed_at')
        .in('monitor_id', monitorIds)
        .order('computed_at', { ascending: false })
        .limit(Math.max(monitorIds.length * 5, 200)) as unknown as { data: ConsensusRow[] | null; error: { message: string } | null };

      if (consensusError) {
        console.error('Error loading consensus data:', consensusError);
        toast.error('Failed to load ranking data');
      }

      const consensusMap = new Map<string, { latest: ConsensusRow | null; previous: ConsensusRow | null }>();

      if (consensusData) {
        for (const c of consensusData) {
          const existing = consensusMap.get(c.monitor_id);
          if (!existing) {
            consensusMap.set(c.monitor_id, { latest: c, previous: null });
          } else if (!existing.previous) {
            existing.previous = c;
          }
        }
      }

      const monitorsWithData: MonitorWithProject[] = monitorsData.map((m: MonitorQueryRow) => ({
        ...m,
        latest_consensus: consensusMap.get(m.id)?.latest || null,
        previous_consensus: consensusMap.get(m.id)?.previous || null,
      }));

      setMonitors(monitorsWithData);
    } catch (err) {
      console.error('Error loading monitors:', err);
      setLoadError(true);
      toast.error('Failed to load monitors');
    } finally {
      setLoading(false);
    }
  }

  async function handleInstantCheck(monitor: Monitor) {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error('Please sign in to run a check');
        return;
      }

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/serp-check`;
      const response = await fetchWithRetry(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ monitorId: monitor.id }),
      }, { maxRetries: 2 });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        toast.error(errData.error || 'Failed to start check');
        return;
      }

      toast.success('Instant check triggered');
      await loadMonitors();
    } catch (err) {
      console.error('Error running instant check:', err);
      toast.error('Failed to start check');
    }
  }

  const filteredMonitors = useMemo(() =>
    monitors.filter(
      (m) => (filter === 'all' || m.device === filter) && m.keyword.toLowerCase().includes(search.toLowerCase())
    ),
    [monitors, filter, search]
  );

  function handleExportCSV() {
    const headers = ['Keyword', 'Project', 'URL', 'Engine', 'Device', 'Position', 'Change'];
    const rows = filteredMonitors.map((m) => {
      const position = m.latest_consensus?.consensus_position ?? null;
      const previousPosition = m.previous_consensus?.consensus_position ?? null;
      const change = position !== null && previousPosition !== null ? previousPosition - position : 0;
      return [
        m.keyword,
        m.projects.name,
        m.canonical_url,
        m.search_engine || 'google',
        m.device,
        position !== null ? `#${position}` : '--',
        change > 0 ? `+${change}` : String(change),
      ];
    });
    downloadCSV(`monitors-${formatCSVDate(new Date())}`, headers, rows);
  }

  return (
    <div>
      <SEOHead
        title="Monitors"
        description="View and manage your keyword ranking monitors"
        noindex={true}
      />
      <Header
        title="All Monitors"
        subtitle="Track keyword rankings across all projects"
        actions={
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" icon={<Download className="w-4 h-4" />} onClick={handleExportCSV}>
              Export CSV
            </Button>
          <div className="relative">
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              aria-expanded={isFilterOpen}
              aria-haspopup="listbox"
              className="flex items-center gap-2 px-3 py-2 bg-background-tertiary border border-border-subtle rounded-lg text-sm font-medium text-text-primary hover:border-accent transition-colors min-w-[150px] leading-none"
            >
              <span className="truncate leading-none">
                {filter === 'all' ? 'All Devices' : filter === 'desktop' ? 'Desktop' : 'Mobile'}
              </span>
              <ChevronDown className="w-4 h-4 text-text-muted flex-shrink-0" />
            </button>

            {isFilterOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setIsFilterOpen(false)}
                />
                <div role="listbox" className="absolute top-full right-0 mt-1 w-44 bg-background-secondary border border-border-subtle rounded-lg shadow-lg z-20 py-1">
                  {([['all', 'All Devices'], ['desktop', 'Desktop'], ['mobile', 'Mobile']] as const).map(([value, label]) => (
                    <button
                      key={value}
                      role="option"
                      aria-selected={filter === value}
                      onClick={() => {
                        setFilter(value);
                        setIsFilterOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-sm flex items-center justify-between hover:bg-background-tertiary ${
                        filter === value ? 'text-accent' : 'text-text-primary'
                      }`}
                    >
                      {label}
                      {filter === value && <Check className="w-4 h-4" />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          </div>
        }
      />

      <div className="p-8">
        {loading ? (
          <Card className="animate-pulse">
            <div className="h-64 bg-background-tertiary rounded" />
          </Card>
        ) : loadError ? (
          <Card>
            <EmptyState
              icon={AlertTriangle}
              title="Failed to load monitors"
              description="Something went wrong while loading your monitors."
              action={
                <Button icon={<RefreshCw className="w-4 h-4" />} onClick={loadMonitors}>
                  Retry
                </Button>
              }
            />
          </Card>
        ) : monitors.length === 0 ? (
          <Card>
            <EmptyState
              icon={Target}
              title="No monitors yet"
              description="Create a project first, then add keyword monitors to start tracking rankings."
              action={
                <Link to="/app/projects">
                  <Button>Go to Projects</Button>
                </Link>
              }
            />
          </Card>
        ) : (
          <Card padding="none">
            <div className="p-6 border-b border-border-subtle flex items-center justify-between gap-4">
              <CardHeader
                title="Keyword Monitors"
                subtitle={`${filteredMonitors.length} keywords`}
              />
              <div className="relative min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search keywords..."
                  className="w-full pl-10 pr-4 py-2 bg-background-tertiary border border-border-subtle rounded-lg text-text-primary placeholder:text-text-muted focus:ring-2 focus:ring-accent focus:border-transparent text-sm"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-label text-text-muted bg-background-tertiary">
                    <th className="px-6 py-3 font-medium">Keyword</th>
                    <th className="px-6 py-3 font-medium">Project</th>
                    <th className="px-6 py-3 font-medium">URL</th>
                    <th className="px-6 py-3 font-medium">Engine</th>
                    <th className="px-6 py-3 font-medium">Device</th>
                    <th className="px-6 py-3 font-medium">Position</th>
                    <th className="px-6 py-3 font-medium">Change</th>
                    <th className="px-6 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {filteredMonitors.map((monitor) => {
                    const position = monitor.latest_consensus?.consensus_position ?? null;
                    const previousPosition = monitor.previous_consensus?.consensus_position ?? null;
                    const change = position !== null && previousPosition !== null
                      ? previousPosition - position
                      : 0;

                    return (
                      <tr key={monitor.id} className="hover:bg-background-tertiary transition-colors">
                        <td className="px-6 py-4">
                          <Link
                            to={`/app/monitors/${monitor.hid}`}
                            className="font-medium text-text-primary hover:text-accent"
                          >
                            {monitor.keyword}
                          </Link>
                        </td>
                        <td className="px-6 py-4">
                          <Link
                            to={`/app/projects/${monitor.projects.hid}`}
                            className="text-text-secondary hover:text-accent"
                          >
                            {monitor.projects.name}
                          </Link>
                        </td>
                        <td className="px-6 py-4 text-text-muted max-w-xs truncate">
                          {monitor.canonical_url}
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2.5 py-1 bg-background-tertiary border border-border-subtle rounded-full text-muted text-text-secondary capitalize">
                            {monitor.search_engine || 'google'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-background-tertiary border border-border-subtle rounded-full text-muted text-text-secondary">
                            {monitor.device === 'desktop' ? (
                              <MonitorIcon className="w-3.5 h-3.5" />
                            ) : (
                              <Smartphone className="w-3.5 h-3.5" />
                            )}
                            {monitor.device}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {position !== null ? (
                            <span className="text-lg font-bold text-text-primary">#{position}</span>
                          ) : (
                            <span className="text-text-muted">--</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {position !== null ? (
                            <span
                              className={`inline-flex items-center gap-1 font-medium ${
                                change > 0
                                  ? 'text-rank-up'
                                  : change < 0
                                  ? 'text-rank-down'
                                  : 'text-rank-neutral'
                              }`}
                            >
                              {change > 0 ? (
                                <TrendingUp className="w-4 h-4" />
                              ) : change < 0 ? (
                                <TrendingDown className="w-4 h-4" />
                              ) : (
                                <Minus className="w-4 h-4" />
                              )}
                              {Math.abs(change)}
                            </span>
                          ) : (
                            <span className="text-text-muted">--</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              icon={<Zap className="w-4 h-4" />}
                              onClick={() => handleInstantCheck(monitor)}
                            >
                              Check
                            </Button>
                            <Link to={`/app/monitors/${monitor.hid}`}>
                              <Button variant="outline" size="sm" icon={<ExternalLink className="w-4 h-4" />}>
                                View
                              </Button>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
