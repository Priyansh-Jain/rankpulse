import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { Header } from '../components/layout/Header';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { SEOHead } from '../components/seo/SEOHead';
import { supabase } from '../lib/supabase';
import { fetchWithRetry } from '../lib/fetchWithRetry';
import { useAuth } from '../contexts/AuthContext';
import { canonicalizeUrl } from '../lib/utils';
import {
  FileSearch,
  Plus,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  ExternalLink,
  Trash2,
  RefreshCw,
  Loader2,
  ChevronDown,
  Check,
  FolderOpen,
} from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import type { IndexedUrl, Project } from '../types/database';

interface IndexedUrlWithProject extends IndexedUrl {
  projects: Project;
}

const statusConfig = {
  indexed: { icon: CheckCircle, color: 'text-rank-up', bg: 'bg-rank-up/10', label: 'Indexed' },
  not_indexed: { icon: XCircle, color: 'text-rank-down', bg: 'bg-rank-down/10', label: 'Not Indexed' },
  pending: { icon: Clock, color: 'text-amber-400', bg: 'bg-amber-400/10', label: 'Pending' },
  error: { icon: AlertTriangle, color: 'text-rank-down', bg: 'bg-rank-down/10', label: 'Error' },
  blocked: { icon: AlertTriangle, color: 'text-orange-400', bg: 'bg-orange-400/10', label: 'Blocked' },
};

interface CheckResultItem {
  id: string;
  status: string;
  statusReason: string | null;
  cachedLink: string | null;
}

interface CheckResponse {
  ok: boolean;
  results: CheckResultItem[];
  errorMessage?: string;
}

async function triggerIndexingCheck(urlIds: string[]): Promise<CheckResponse> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return { ok: false, results: [], errorMessage: 'Not authenticated' };

    const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/indexing-check`;
    const response = await fetchWithRetry(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ urlIds }),
    }, { maxRetries: 2 });

    if (!response.ok) {
      let errorMessage = `Server error (${response.status})`;
      try {
        const errData = await response.json();
        if (errData.error) errorMessage = errData.error;
      } catch { /* ignore parse failure */ }
      return { ok: false, results: [], errorMessage };
    }

    const data = await response.json();
    return { ok: true, results: data.results || [] };
  } catch {
    return { ok: false, results: [], errorMessage: 'Network error — check your connection' };
  }
}

export function IndexingPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [urls, setUrls] = useState<IndexedUrlWithProject[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ projectId: '', url: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [checkingIds, setCheckingIds] = useState<Set<string>>(new Set());
  const [checkingAll, setCheckingAll] = useState(false);
  const [projectDropdownOpen, setProjectDropdownOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<IndexedUrlWithProject | null>(null);
  const [deleting, setDeleting] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    return () => { mountedRef.current = false; };
  }, []);

  // Apply edge function results to local state immediately (no DB round-trip)
  const applyResults = useCallback((results: CheckResultItem[]) => {
    if (results.length === 0) return;
    const resultMap = new Map(results.map(r => [r.id, r]));
    setUrls(prev => prev.map(u => {
      const r = resultMap.get(u.id);
      if (!r) return u;
      return {
        ...u,
        status: r.status as IndexedUrl['status'],
        status_reason: r.statusReason,
        cached_link: r.cachedLink,
        last_checked_at: new Date().toISOString(),
      };
    }));
  }, []);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  async function loadData() {
    if (!user) return;
    try {
      const [urlsRes, projectsRes] = await Promise.all([
        supabase
          .from('indexed_urls')
          .select('*, projects!inner(*)')
          .eq('projects.user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(50),
        supabase.from('projects').select('*').eq('user_id', user.id).order('name'),
      ]);

      if (urlsRes.error) console.error('Error loading URLs:', urlsRes.error);
      if (projectsRes.error) console.error('Error loading projects:', projectsRes.error);

      setUrls((urlsRes.data as IndexedUrlWithProject[]) || []);
      setProjects(projectsRes.data || []);
    } catch (err) {
      console.error('Error loading indexing data:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!formData.projectId) {
      setError('Please select a project');
      return;
    }

    let canonical: string;
    try {
      canonical = canonicalizeUrl(formData.url);
    } catch {
      setError('Please enter a valid URL');
      return;
    }

    setSubmitting(true);
    const { data: inserted, error: insertError } = await supabase
      .from('indexed_urls')
      .insert({
        project_id: formData.projectId,
        url: formData.url,
        canonical_url: canonical,
        status: 'pending' as const,
      })
      .select('id')
      .single();

    if (insertError) {
      if (insertError.code === '23505') {
        setError('This URL is already being tracked');
      } else {
        setError(insertError.message);
      }
      setSubmitting(false);
      return;
    }

    setIsModalOpen(false);
    setProjectDropdownOpen(false);
    setFormData({ projectId: '', url: '' });
    setSubmitting(false);
    toast.success('URL added — checking indexation...');
    await loadData();

    // Auto-trigger indexing check for the newly added URL
    if (inserted?.id) {
      setCheckingIds(prev => new Set(prev).add(inserted.id));
      try {
        const { ok, results, errorMessage } = await triggerIndexingCheck([inserted.id]);
        if (!mountedRef.current) return;
        if (ok) {
          applyResults(results);
          toast.success('Indexation check complete');
        } else {
          toast.error(errorMessage || 'Indexation check failed');
        }
      } finally {
        if (mountedRef.current) {
          setCheckingIds(prev => {
            const next = new Set(prev);
            next.delete(inserted.id);
            return next;
          });
          await loadData();
        }
      }
    }
  }

  async function handleRefresh(url: IndexedUrl) {
    setCheckingIds(prev => new Set(prev).add(url.id));

    // Set to pending in DB immediately for UI feedback
    await supabase
      .from('indexed_urls')
      .update({ status: 'pending' as const })
      .eq('id', url.id)
      .eq('project_id', url.project_id);

    // Optimistically update local state
    setUrls(prev => prev.map(u => u.id === url.id ? { ...u, status: 'pending' as const } : u));

    try {
      const { ok, results, errorMessage } = await triggerIndexingCheck([url.id]);
      if (!mountedRef.current) return;
      if (ok) {
        applyResults(results);
        toast.success('Check complete');
      } else {
        toast.error(errorMessage || 'Check failed');
      }
    } finally {
      if (mountedRef.current) {
        setCheckingIds(prev => {
          const next = new Set(prev);
          next.delete(url.id);
          return next;
        });
        await loadData();
      }
    }
  }

  async function handleCheckAllPending() {
    const pendingUrls = urls.filter(u => u.status === 'pending' || u.status === 'error');
    if (pendingUrls.length === 0) {
      toast.info('No pending URLs to check');
      return;
    }

    setCheckingAll(true);
    const ids = pendingUrls.map(u => u.id);
    setCheckingIds(prev => {
      const next = new Set(prev);
      ids.forEach(id => next.add(id));
      return next;
    });

    try {
      const { ok, results, errorMessage } = await triggerIndexingCheck(ids);
      if (!mountedRef.current) return;
      if (ok) {
        applyResults(results);
        toast.success(`Checked ${ids.length} URL${ids.length > 1 ? 's' : ''}`);
      } else {
        toast.error(errorMessage || 'Batch check failed');
      }
    } finally {
      if (mountedRef.current) {
        setCheckingIds(prev => {
          const next = new Set(prev);
          ids.forEach(id => next.delete(id));
          return next;
        });
        setCheckingAll(false);
        await loadData();
      }
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { error } = await supabase.from('indexed_urls').delete().eq('id', deleteTarget.id).eq('project_id', deleteTarget.project_id);
      if (error) {
        console.error('Error deleting URL:', error);
        toast.error('Failed to delete URL');
        return;
      }
      toast.success('URL removed from tracking');
      await loadData();
    } catch (err) {
      console.error('Error deleting URL:', err);
      toast.error('Failed to delete URL');
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  const filteredUrls = useMemo(() =>
    urls.filter((u) => statusFilter === 'all' || u.status === statusFilter),
    [urls, statusFilter]
  );

  const stats = useMemo(() => ({
    total: urls.length,
    indexed: urls.filter((u) => u.status === 'indexed').length,
    notIndexed: urls.filter((u) => u.status === 'not_indexed').length,
    pending: urls.filter((u) => u.status === 'pending').length,
  }), [urls]);

  const hasPendingOrError = urls.some(u => u.status === 'pending' || u.status === 'error');

  return (
    <div>
      <SEOHead title="Indexing" description="Monitor and track URL indexing status in search engines" noindex={true} />
      <Header
        title="URL Indexing"
        subtitle="Track which URLs are indexed in search engines"
        actions={
          <div className="flex items-center gap-3">
            {urls.length > 0 && hasPendingOrError && (
              <Button
                variant="outline"
                icon={checkingAll ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                onClick={handleCheckAllPending}
                disabled={checkingAll}
              >
                {checkingAll ? 'Checking...' : 'Check All Pending'}
              </Button>
            )}
            <Button icon={<Plus className="w-4 h-4" />} onClick={() => setIsModalOpen(true)}>
              Add URL
            </Button>
          </div>
        }
      />

      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted text-text-muted">Total URLs</p>
                <p className="text-2xl font-bold text-text-primary">{stats.total}</p>
              </div>
              <div className="w-10 h-10 bg-background-tertiary border border-border-subtle rounded-lg flex items-center justify-center">
                <FileSearch className="w-5 h-5 text-text-secondary" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted text-text-muted">Indexed</p>
                <p className="text-2xl font-bold text-rank-up">{stats.indexed}</p>
              </div>
              <div className="w-10 h-10 bg-rank-up/10 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-rank-up" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted text-text-muted">Not Indexed</p>
                <p className="text-2xl font-bold text-rank-down">{stats.notIndexed}</p>
              </div>
              <div className="w-10 h-10 bg-rank-down/10 rounded-lg flex items-center justify-center">
                <XCircle className="w-5 h-5 text-rank-down" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted text-text-muted">Pending</p>
                <p className="text-2xl font-bold text-amber-400">{stats.pending}</p>
              </div>
              <div className="w-10 h-10 bg-amber-400/10 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-400" />
              </div>
            </div>
          </Card>
        </div>

        {loading ? (
          <Card className="animate-pulse">
            <div className="h-64 bg-background-tertiary rounded" />
          </Card>
        ) : urls.length === 0 ? (
          <Card>
            <EmptyState
              icon={FileSearch}
              title="No URLs tracked"
              description="Add URLs to monitor their indexation status in search engines."
              action={
                <Button icon={<Plus className="w-4 h-4" />} onClick={() => setIsModalOpen(true)}>
                  Add URL
                </Button>
              }
            />
          </Card>
        ) : (
          <Card padding="none">
            <div className="p-6 border-b border-border-subtle flex items-center justify-between">
              <CardHeader title="Tracked URLs" subtitle={`${filteredUrls.length} URLs`} />
              <div className="flex items-center gap-2">
                {[
                  { value: 'all', label: 'All' },
                  { value: 'indexed', label: 'Indexed' },
                  { value: 'not_indexed', label: 'Not Indexed' },
                  { value: 'pending', label: 'Pending' },
                  { value: 'error', label: 'Error' },
                ].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setStatusFilter(opt.value)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      statusFilter === opt.value
                        ? 'bg-accent text-white'
                        : 'text-text-secondary hover:bg-background-tertiary'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-label text-text-muted bg-background-tertiary">
                    <th className="px-6 py-3 font-medium">URL</th>
                    <th className="px-6 py-3 font-medium">Project</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                    <th className="px-6 py-3 font-medium">Last Checked</th>
                    <th className="px-6 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {filteredUrls.map((url) => {
                    const status = statusConfig[url.status];
                    const Icon = status.icon;
                    const isChecking = checkingIds.has(url.id);

                    return (
                      <tr key={url.id} className="hover:bg-background-tertiary transition-colors">
                        <td className="px-6 py-4">
                          <a
                            href={url.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-text-primary hover:text-accent flex items-center gap-2 max-w-md truncate"
                          >
                            {url.canonical_url}
                            <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                          </a>
                        </td>
                        <td className="px-6 py-4 text-text-secondary">
                          {url.projects.name}
                        </td>
                        <td className="px-6 py-4">
                          {isChecking ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-accent/10 rounded-full text-sm font-medium text-accent">
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              Checking...
                            </span>
                          ) : (
                            <div>
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 ${status.bg} rounded-full text-sm font-medium ${status.color}`}>
                                <Icon className="w-3.5 h-3.5" />
                                {status.label}
                              </span>
                              {url.status_reason && (
                                <p className="text-xs text-text-muted mt-1 max-w-xs truncate" title={url.status_reason}>
                                  {url.status_reason}
                                </p>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 text-text-secondary text-sm">
                          {url.last_checked_at
                            ? new Date(url.last_checked_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                            : url.status === 'pending' ? 'Queued' : 'Never'}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleRefresh(url)}
                              disabled={isChecking}
                              className="p-2 text-text-muted hover:text-accent hover:bg-accent-soft rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                              title="Re-check indexation"
                            >
                              {isChecking ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <RefreshCw className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              onClick={() => setDeleteTarget(url)}
                              className="p-2 text-text-muted hover:text-rank-down hover:bg-rank-down/10 rounded-lg transition-colors"
                              title="Remove from tracking"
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

      <Modal.Root isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} size="sm">
        <Modal.Header title="Remove URL" />
        <Modal.Body>
          <div className="space-y-3">
            <p className="text-text-secondary">
              Are you sure you want to remove this URL from tracking? This action cannot be undone.
            </p>
            {deleteTarget && (
              <div className="px-3 py-2 bg-background-tertiary rounded-lg">
                <p className="text-sm text-text-primary font-mono truncate">{deleteTarget.canonical_url}</p>
                <p className="text-xs text-text-muted mt-1">{deleteTarget.projects.name}</p>
              </div>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button
            onClick={confirmDelete}
            loading={deleting}
            className="!bg-rank-down hover:!bg-rank-down/80 text-white"
            icon={<Trash2 className="w-4 h-4" />}
          >
            Remove
          </Button>
        </Modal.Footer>
      </Modal.Root>

      <Modal.Root isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setProjectDropdownOpen(false); }}>
        <Modal.Header title="Add URL to Track" />
        <Modal.Body>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-label text-text-secondary mb-1.5">
                Project
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProjectDropdownOpen(!projectDropdownOpen)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 bg-background-tertiary border rounded-lg text-sm transition-colors ${
                    projectDropdownOpen
                      ? 'border-accent ring-2 ring-accent/20'
                      : 'border-border-subtle hover:border-accent/50'
                  }`}
                >
                  <span className={formData.projectId ? 'text-text-primary' : 'text-text-muted'}>
                    {projects.find(p => p.id === formData.projectId)?.name || 'Select a project'}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-text-muted transition-transform ${projectDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {projectDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setProjectDropdownOpen(false)}
                    />
                    <div
                      role="listbox"
                      className="absolute top-full left-0 right-0 mt-1 bg-background-secondary border border-border-subtle rounded-lg shadow-lg z-20 py-1 max-h-48 overflow-auto"
                    >
                      {projects.length === 0 ? (
                        <div className="px-4 py-3 text-sm text-text-muted text-center">
                          No projects yet
                        </div>
                      ) : (
                        projects.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            role="option"
                            aria-selected={formData.projectId === p.id}
                            onClick={() => {
                              setFormData({ ...formData, projectId: p.id });
                              setProjectDropdownOpen(false);
                            }}
                            className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 hover:bg-background-tertiary transition-colors ${
                              formData.projectId === p.id ? 'text-accent' : 'text-text-primary'
                            }`}
                          >
                            <FolderOpen className="w-4 h-4 text-text-muted flex-shrink-0" />
                            <span className="flex-1 truncate">{p.name}</span>
                            {formData.projectId === p.id && <Check className="w-4 h-4 flex-shrink-0" />}
                          </button>
                        ))
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            <div>
              <label className="block text-label text-text-secondary mb-1.5">
                URL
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

            {error && (
              <div className="p-3 bg-rank-down/10 border border-rank-down/20 rounded-lg text-sm text-rank-down">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" type="button" onClick={() => { setIsModalOpen(false); setProjectDropdownOpen(false); }}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                Add URL
              </Button>
            </div>
          </form>
        </Modal.Body>
      </Modal.Root>
    </div>
  );
}
