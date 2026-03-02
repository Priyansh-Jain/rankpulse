import { useEffect, useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { SEOHead } from '../components/seo/SEOHead';
import { supabase } from '../lib/supabase';
import { fetchWithRetry } from '../lib/fetchWithRetry';
import { useAuth } from '../contexts/AuthContext';
import { normalizeKeyword, canonicalizeUrl } from '../lib/utils';
import {
  Plus,
  Target,
  ArrowLeft,
  Zap,
  TrendingUp,
  TrendingDown,
  Minus,
  Trash2,
  Monitor as MonitorIcon,
  Smartphone,
  AlertTriangle,
  Crown,
  Search,
} from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { useAppStats } from '../contexts/AppStatsContext';
import type { Project, Monitor, ConsensusPosition } from '../types/database';

/** Subset of ConsensusPosition fields used by the project detail query */
type ConsensusRow = Pick<ConsensusPosition, 'monitor_id' | 'consensus_position' | 'computed_at'>;

/** Subset of Monitor fields returned from the partial select query */
type MonitorQueryRow = Pick<Monitor, 'id' | 'hid' | 'keyword' | 'canonical_url' | 'device' | 'locale' | 'search_engine' | 'is_active' | 'created_at' | 'last_check_at' | 'search_volume'>;

interface MonitorWithConsensus extends Monitor {
  latest_consensus?: ConsensusRow | null;
  previous_consensus?: ConsensusRow | null;
}

interface UsageLimits {
  plan_name: string;
  keyword_limit: number;
  project_limit: number;
  keywords_used: number;
  projects_used: number;
}

export function ProjectDetailPage() {
  const { hid } = useParams<{ hid: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { actions: { refreshStats } } = useAppStats();
  const [project, setProject] = useState<Project | null>(null);
  const [monitors, setMonitors] = useState<MonitorWithConsensus[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [deleteMonitor, setDeleteMonitor] = useState<Monitor | null>(null);
  const [formData, setFormData] = useState({
    keyword: '',
    url: '',
    device: 'desktop' as 'desktop' | 'mobile',
    locale: 'en-US',
    search_engine: 'google' as string,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [usage, setUsage] = useState<UsageLimits | null>(null);

  const filteredMonitors = useMemo(() =>
    monitors.filter(m => m.keyword.toLowerCase().includes(search.toLowerCase())),
    [monitors, search]
  );

  useEffect(() => {
    if (hid && user) loadProject();
  }, [hid, user]);

  async function loadProject() {
    if (!user) return;
    try {
      const [projectRes, usageRes] = await Promise.all([
        supabase
          .from('projects')
          .select('*')
          .eq('hid', hid as string)
          .eq('user_id', user.id)
          .maybeSingle() as unknown as { data: Project | null; error: { message: string } | null },
        // Cast needed: Supabase client RPC types require exact function name from Database type
        supabase.rpc('get_user_plan_limits', { p_user_id: user.id }) as unknown as { data: UsageLimits[] | null; error: { message: string } | null },
      ]);

      if (projectRes.error) {
        console.error('Error loading project:', projectRes.error);
      }
      if (usageRes.error) {
        console.error('Error loading usage:', usageRes.error);
      }

      if (projectRes.data) {
        setProject(projectRes.data);
        // Cast needed: partial select returns a subset of Monitor columns not captured by generated types
        const { data: monitorsData, error: monitorsError } = await supabase
          .from('monitors')
          .select('id, hid, keyword, canonical_url, device, locale, search_engine, is_active, created_at, last_check_at, search_volume')
          .eq('project_id', projectRes.data.id)
          .order('created_at', { ascending: false })
          .limit(50) as unknown as { data: MonitorQueryRow[] | null; error: { message: string } | null };

        if (monitorsError) {
          console.error('Error loading monitors:', monitorsError);
        }

        if (monitorsData && monitorsData.length > 0) {
          const monitorIds = monitorsData.map((m: MonitorQueryRow) => m.id);
          // Cast needed: partial select returns a subset of ConsensusPosition columns
          const { data: consensusData, error: consensusError } = await supabase
            .from('consensus_positions')
            .select('monitor_id, consensus_position, computed_at')
            .in('monitor_id', monitorIds)
            .order('computed_at', { ascending: false })
            .limit(Math.max(monitorIds.length * 5, 200)) as unknown as { data: ConsensusRow[] | null; error: { message: string } | null };

          if (consensusError) {
            console.error('Error loading consensus data:', consensusError);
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

          const monitorsWithConsensus: MonitorWithConsensus[] = monitorsData.map((m: MonitorQueryRow) => ({
            ...m,
            project_id: projectRes.data!.id,
            latest_consensus: consensusMap.get(m.id)?.latest || null,
            previous_consensus: consensusMap.get(m.id)?.previous || null,
          }));

          setMonitors(monitorsWithConsensus);
        } else {
          setMonitors([]);
        }
      }
      if (usageRes.data && usageRes.data.length > 0) {
        setUsage(usageRes.data[0]);
      }
    } catch (err) {
      console.error('Error loading project data:', err);
    } finally {
      setLoading(false);
    }
  }

  function handleAddMonitorClick() {
    if (usage && usage.keywords_used >= usage.keyword_limit) {
      setShowLimitModal(true);
    } else {
      setIsModalOpen(true);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!project) return;
    setError('');

    if (usage && usage.keywords_used >= usage.keyword_limit) {
      setIsModalOpen(false);
      setShowLimitModal(true);
      return;
    }

    let canonicalUrl: string;
    try {
      canonicalUrl = canonicalizeUrl(formData.url);
    } catch {
      setError('Please enter a valid URL');
      return;
    }

    const normalizedKeyword = normalizeKeyword(formData.keyword);
    if (!normalizedKeyword) {
      setError('Please enter a valid keyword');
      return;
    }

    setSubmitting(true);
    try {
      // Retry up to 3 times in case of hid collision
      let insertError = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        const newHid = `mon_${Math.random().toString(36).substring(2, 14)}`;
        const { error } = await supabase.from('monitors').insert({
          hid: newHid,
          project_id: project.id,
          keyword: normalizedKeyword,
          canonical_url: canonicalUrl,
          device: formData.device,
          locale: formData.locale,
          search_engine: formData.search_engine,
        });
        if (!error) {
          insertError = null;
          break;
        }
        if (error.code === '23505') { // unique_violation
          insertError = error;
          continue;
        }
        insertError = error;
        break;
      }

      if (insertError) {
        if (insertError.message?.includes('Monitor limit reached')) {
          setIsModalOpen(false);
          setShowLimitModal(true);
        } else {
          setError(insertError.message);
          toast.error('Failed to create monitor');
        }
      } else {
        setIsModalOpen(false);
        setFormData({ keyword: '', url: '', device: 'desktop', locale: 'en-US', search_engine: 'google' });
        toast.success('Monitor created');
        loadProject();
        refreshStats();
      }
    } catch (err) {
      console.error('Error creating monitor:', err);
      setError('Failed to create monitor. Please try again.');
      toast.error('Failed to create monitor');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleteMonitor) return;

    setSubmitting(true);
    try {
      const { error: deleteError } = await supabase.from('monitors').delete().eq('id', deleteMonitor.id).eq('project_id', deleteMonitor.project_id);
      if (deleteError) {
        setError(deleteError.message);
      } else {
        setDeleteMonitor(null);
        loadProject();
        refreshStats();
      }
    } catch (err) {
      setError('Failed to delete monitor. Please try again.');
      console.error('Error deleting monitor:', err);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleInstantCheck(monitor: Monitor) {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error('Session expired. Please sign in again.');
        return;
      }

      await supabase.from('instant_checks').insert({
        monitor_id: monitor.id,
        status: 'pending',
      });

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
        console.error('Instant check failed:', response.status);
        toast.error('Failed to start check');
      } else {
        toast.success('Instant check started');
      }
      loadProject();
    } catch (err) {
      console.error('Error running instant check:', err);
      toast.error('Failed to start check');
    }
  }

  if (loading) {
    return (
      <div>
        <Header title="Loading..." />
        <div className="p-8">
          <Card className="animate-pulse">
            <div className="h-8 bg-background-tertiary rounded w-1/3 mb-4" />
            <div className="h-4 bg-background-tertiary rounded w-1/2" />
          </Card>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div>
        <Header title="Project Not Found" />
        <div className="p-8">
          <Card>
            <EmptyState
              icon={Target}
              title="Project not found"
              description="The project you're looking for doesn't exist or you don't have access to it."
              action={
                <Link to="/app/projects">
                  <Button icon={<ArrowLeft className="w-4 h-4" />}>Back to Projects</Button>
                </Link>
              }
            />
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div>
      <SEOHead title="Project Details" description="View and manage keyword monitors for your project" noindex={true} />
      <Header
        title={project.name}
        subtitle={project.domain || 'No domain set'}
        actions={
          <div className="flex items-center gap-3">
            {usage && (
              <span className="text-sm text-text-muted">
                {usage.keywords_used} / {usage.keyword_limit} keywords
              </span>
            )}
            <Link to="/app/projects">
              <Button variant="outline" icon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
            </Link>
            <Button icon={<Plus className="w-4 h-4" />} onClick={handleAddMonitorClick}>
              Add Monitor
            </Button>
          </div>
        }
      />

      <div className="p-8">
        {monitors.length === 0 ? (
          <Card>
            <EmptyState
              icon={Target}
              title="No monitors yet"
              description="Add your first keyword monitor to start tracking rankings for this project."
              action={
                <Button icon={<Plus className="w-4 h-4" />} onClick={handleAddMonitorClick}>
                  Add Monitor
                </Button>
              }
            />
          </Card>
        ) : (
          <Card padding="none">
            <div className="p-6 border-b border-border-subtle flex items-center justify-between gap-4">
              <CardHeader
                title="Keyword Monitors"
                subtitle={`${monitors.length} keywords being tracked`}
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
                    <th className="px-6 py-3 font-medium">URL</th>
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
                            to={`/app/projects/${project.hid}/monitors/${monitor.hid}`}
                            className="font-medium text-text-primary hover:text-accent"
                          >
                            {monitor.keyword}
                          </Link>
                        </td>
                        <td className="px-6 py-4 text-text-muted max-w-xs truncate" title={monitor.canonical_url}>
                          {monitor.canonical_url}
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
                            <button
                              onClick={() => setDeleteMonitor(monitor)}
                              className="p-2 text-text-muted hover:text-rank-down hover:bg-rank-down/10 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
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

      <Modal.Root isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setFormData({ keyword: '', url: '', device: 'desktop', locale: 'en-US', search_engine: 'google' }); setError(''); }}>
        <Modal.Header title="Add Monitor" />
        <Modal.Body>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-label text-text-secondary mb-1.5">
                Keyword
              </label>
              <input
                type="text"
                value={formData.keyword}
                onChange={(e) => setFormData({ ...formData, keyword: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-tertiary border border-border-subtle rounded-lg text-text-primary placeholder:text-text-muted focus:ring-2 focus:ring-accent focus:border-transparent"
                placeholder="e.g., best coffee shops"
                required
              />
            </div>

            <div>
              <label className="block text-label text-text-secondary mb-1.5">
                URL to Track
              </label>
              <input
                type="url"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-tertiary border border-border-subtle rounded-lg text-text-primary placeholder:text-text-muted focus:ring-2 focus:ring-accent focus:border-transparent"
                placeholder="https://example.com/page"
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-label text-text-secondary mb-1.5">
                  Search Engine
                </label>
                <select
                  value={formData.search_engine}
                  onChange={(e) => setFormData({ ...formData, search_engine: e.target.value })}
                  className="w-full px-4 py-2.5 bg-background-tertiary border border-border-subtle rounded-lg text-text-primary focus:ring-2 focus:ring-accent focus:border-transparent"
                >
                  <option value="google">Google</option>
                  <option value="bing">Bing</option>
                  <option value="yahoo">Yahoo</option>
                  <option value="youtube">YouTube</option>
                  <option value="baidu">Baidu</option>
                </select>
              </div>

              <div>
                <label className="block text-label text-text-secondary mb-1.5">
                  Device
                </label>
                <select
                  value={formData.device}
                  onChange={(e) => setFormData({ ...formData, device: e.target.value as 'desktop' | 'mobile' })}
                  className="w-full px-4 py-2.5 bg-background-tertiary border border-border-subtle rounded-lg text-text-primary focus:ring-2 focus:ring-accent focus:border-transparent"
                >
                  <option value="desktop">Desktop</option>
                  <option value="mobile">Mobile</option>
                </select>
              </div>

              <div>
                <label className="block text-label text-text-secondary mb-1.5">
                  Locale
                </label>
                <select
                  value={formData.locale}
                  onChange={(e) => setFormData({ ...formData, locale: e.target.value })}
                  className="w-full px-4 py-2.5 bg-background-tertiary border border-border-subtle rounded-lg text-text-primary focus:ring-2 focus:ring-accent focus:border-transparent"
                >
                  <option value="en-US">United States (en-US)</option>
                  <option value="en-GB">United Kingdom (en-GB)</option>
                  <option value="en-IN">India (en-IN)</option>
                  <option value="en-AU">Australia (en-AU)</option>
                  <option value="en-CA">Canada (en-CA)</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-rank-down/10 border border-rank-down/20 rounded-lg text-sm text-rank-down">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" type="button" onClick={() => { setIsModalOpen(false); setFormData({ keyword: '', url: '', device: 'desktop', locale: 'en-US', search_engine: 'google' }); setError(''); }}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                Add Monitor
              </Button>
            </div>
          </form>
        </Modal.Body>
      </Modal.Root>

      <Modal.Root isOpen={!!deleteMonitor} onClose={() => setDeleteMonitor(null)} size="sm">
        <Modal.Header title="Delete Monitor" />
        <Modal.Body>
          <p className="text-text-secondary mb-6">
            Are you sure you want to delete the monitor for <strong className="text-text-primary">{deleteMonitor?.keyword}</strong>? All ranking history will be lost.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeleteMonitor(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} loading={submitting}>
              Delete Monitor
            </Button>
          </div>
        </Modal.Body>
      </Modal.Root>

      <Modal.Root isOpen={showLimitModal} onClose={() => setShowLimitModal(false)} size="sm">
        <Modal.Header title="Keyword Limit Reached" />
        <Modal.Body>
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-warning/10 flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-warning" />
            </div>
            <p className="text-text-secondary mb-2">
              You've reached your plan's keyword limit.
            </p>
            <p className="text-text-muted text-sm mb-6">
              Your <span className="text-text-primary font-medium capitalize">{usage?.plan_name}</span> plan allows {usage?.keyword_limit} keyword{usage?.keyword_limit !== 1 ? 's' : ''}.
              Upgrade to track more keywords.
            </p>
            <div className="flex justify-center gap-3">
              <Button variant="outline" onClick={() => setShowLimitModal(false)}>
                Cancel
              </Button>
              <Button icon={<Crown className="w-4 h-4" />} onClick={() => navigate('/app/billing')}>
                Upgrade Plan
              </Button>
            </div>
          </div>
        </Modal.Body>
      </Modal.Root>
    </div>
  );
}
