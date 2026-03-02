import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SEOHead } from '../components/seo/SEOHead';
import { Header } from '../components/layout/Header';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import {
  Plus,
  FolderKanban,
  Globe,
  Target,
  Trash2,
  ExternalLink,
  AlertTriangle,
  Crown,
  RefreshCw,
  Search,
} from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import type { Project } from '../types/database';

interface ProjectWithStats extends Project {
  monitor_count?: number;
}

/** Shape of project row returned from Supabase with aggregated monitors count */
interface ProjectQueryRow extends Project {
  monitors: { count: number }[];
}

interface UsageLimits {
  plan_name: string;
  keyword_limit: number;
  project_limit: number;
  keywords_used: number;
  projects_used: number;
}

export function ProjectsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [projects, setProjects] = useState<ProjectWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [deleteProject, setDeleteProject] = useState<Project | null>(null);
  const [formData, setFormData] = useState({ name: '', domain: '' });
  const [submitting, setSubmitting] = useState(false);
  const [usage, setUsage] = useState<UsageLimits | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filteredProjects = useMemo(() =>
    projects.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.domain || '').toLowerCase().includes(search.toLowerCase())),
    [projects, search]
  );

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  async function loadData() {
    if (!user) return;
    setError(null);
    try {
      const [projectsRes, usageRes] = await Promise.all([
        // Cast needed: Supabase generated types don't include aggregated relation counts
        supabase
          .from('projects')
          .select('*, monitors(count)')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }) as unknown as { data: ProjectQueryRow[] | null; error: { message: string } | null },
        // Cast needed: Supabase RPC return type inference for custom functions
        supabase.rpc('get_user_plan_limits', { p_user_id: user.id }) as unknown as { data: UsageLimits[] | null; error: { message: string } | null },
      ]);

      if (projectsRes.error) throw projectsRes.error;
      if (usageRes.error) throw usageRes.error;

      if (projectsRes.data) {
        setProjects(projectsRes.data.map((p: ProjectQueryRow) => ({
          ...p,
          monitor_count: p.monitors?.[0]?.count || 0,
        })));
      }
      if (usageRes.data && usageRes.data.length > 0) {
        setUsage(usageRes.data[0]);
      }
    } catch (err) {
      setError('Failed to load projects. Please try again.');
      console.error('Error loading projects:', err);
    } finally {
      setLoading(false);
    }
  }

  function handleNewProjectClick() {
    if (usage && usage.projects_used >= usage.project_limit) {
      setShowLimitModal(true);
    } else {
      setIsModalOpen(true);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError(null);

    if (usage && usage.projects_used >= usage.project_limit) {
      setIsModalOpen(false);
      setShowLimitModal(true);
      return;
    }

    setSubmitting(true);
    try {
      // Retry up to 3 times in case of hid collision
      let insertError = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        const newHid = `prj_${Math.random().toString(36).substring(2, 14)}`;
        const { error } = await supabase.from('projects').insert({
          hid: newHid,
          user_id: user.id,
          name: formData.name,
          domain: formData.domain || null,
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

      if (insertError) throw insertError;

      setIsModalOpen(false);
      setFormData({ name: '', domain: '' });
      loadData();
    } catch (err) {
      setError('Failed to create project. Please try again.');
      console.error('Error creating project:', err);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleteProject || !user) return;
    setError(null);

    setSubmitting(true);
    try {
      const { error: deleteError } = await supabase.from('projects').delete().eq('id', deleteProject.id).eq('user_id', user.id);
      if (deleteError) throw deleteError;

      setDeleteProject(null);
      toast.success('Project deleted successfully');
      loadData();
    } catch (err) {
      toast.error('Failed to delete project');
      setError('Failed to delete project. Please try again.');
      console.error('Error deleting project:', err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <SEOHead
        title="Projects"
        description="Manage your SEO tracking projects"
        noindex={true}
      />
      <Header
        title="Projects"
        subtitle="Organize your keywords by website or client"
        actions={
          <div className="flex items-center gap-4">
            {usage && (
              <span className="text-sm text-text-muted">
                {usage.projects_used} / {usage.project_limit} projects
              </span>
            )}
            <Button icon={<Plus className="w-4 h-4" />} onClick={handleNewProjectClick}>
              New Project
            </Button>
          </div>
        }
      />

      <div className="p-8">
        {projects.length > 0 && (
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects..."
                className="w-full pl-10 pr-4 py-2.5 bg-background-tertiary border border-border-subtle rounded-xl text-text-primary placeholder:text-text-muted focus:ring-2 focus:ring-accent focus:border-transparent text-sm"
              />
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-rank-down/10 border border-rank-down/30 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-rank-down" />
              <span className="text-rank-down font-medium">{error}</span>
            </div>
            <Button variant="outline" size="sm" icon={<RefreshCw className="w-4 h-4" />} onClick={loadData}>
              Retry
            </Button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <div className="h-6 bg-background-tertiary rounded w-1/2 mb-4" />
                <div className="h-4 bg-background-tertiary rounded w-3/4" />
              </Card>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <Card>
            <EmptyState
              icon={FolderKanban}
              title="No projects yet"
              description="Create your first project to start tracking keyword rankings for your websites."
              action={
                <Button icon={<Plus className="w-4 h-4" />} onClick={handleNewProjectClick}>
                  Create Project
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <Card key={project.id} className="hover:border-accent transition-colors group">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 bg-accent-soft rounded-lg flex items-center justify-center">
                    <FolderKanban className="w-5 h-5 text-accent" />
                  </div>
                  <div className="relative">
                    <button
                      onClick={() => setDeleteProject(project)}
                      className="p-2 text-text-muted hover:text-rank-down hover:bg-rank-down/10 rounded-lg sm:opacity-0 sm:group-hover:opacity-100 opacity-100 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <Link to={`/app/projects/${project.hid}`}>
                  <h3 className="text-h2 text-text-primary hover:text-accent transition-colors mb-2">
                    {project.name}
                  </h3>
                </Link>

                {project.domain && (
                  <div className="flex items-center gap-2 text-muted text-text-secondary mb-4">
                    <Globe className="w-4 h-4" />
                    <span className="truncate">{project.domain}</span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-border-subtle">
                  <div className="flex items-center gap-2 text-muted text-text-secondary">
                    <Target className="w-4 h-4" />
                    <span>{project.monitor_count || 0} monitors</span>
                  </div>
                  <Link
                    to={`/app/projects/${project.hid}`}
                    className="text-accent hover:text-accent-hover text-sm font-medium flex items-center gap-1"
                  >
                    View <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal.Root isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <Modal.Header title="Create Project" />
        <Modal.Body>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-label text-text-secondary mb-1.5">
                Project Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-tertiary border border-border-subtle rounded-lg text-text-primary placeholder:text-text-muted focus:ring-2 focus:ring-accent focus:border-transparent"
                placeholder="e.g., My Website"
                required
              />
            </div>

            <div>
              <label className="block text-label text-text-secondary mb-1.5">
                Domain (optional)
              </label>
              <input
                type="text"
                value={formData.domain}
                onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-tertiary border border-border-subtle rounded-lg text-text-primary placeholder:text-text-muted focus:ring-2 focus:ring-accent focus:border-transparent"
                placeholder="e.g., example.com"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                Create Project
              </Button>
            </div>
          </form>
        </Modal.Body>
      </Modal.Root>

      <Modal.Root isOpen={!!deleteProject} onClose={() => setDeleteProject(null)} size="sm">
        <Modal.Header title="Delete Project" />
        <Modal.Body>
          <p className="text-text-secondary mb-6">
            Are you sure you want to delete <strong className="text-text-primary">{deleteProject?.name}</strong>? This will also delete all monitors and ranking data associated with this project.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeleteProject(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} loading={submitting}>
              Delete Project
            </Button>
          </div>
        </Modal.Body>
      </Modal.Root>

      <Modal.Root isOpen={showLimitModal} onClose={() => setShowLimitModal(false)} size="sm">
        <Modal.Header title="Project Limit Reached" />
        <Modal.Body>
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-warning/10 flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-warning" />
            </div>
            <p className="text-text-secondary mb-2">
              You've reached your plan's project limit.
            </p>
            <p className="text-text-muted text-sm mb-6">
              Your <span className="text-text-primary font-medium capitalize">{usage?.plan_name}</span> plan allows {usage?.project_limit} project{usage?.project_limit !== 1 ? 's' : ''}.
              Upgrade to create more projects.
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
