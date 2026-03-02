import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  ExternalLink,
  RefreshCw,
  Eye,
} from 'lucide-react';
import { Button } from '../ui/Button';

interface IndexingIssue {
  id: string;
  url: string;
  status: 'indexed' | 'not_indexed' | 'pending' | 'error' | 'blocked';
  reason?: string;
  lastChecked: string;
}

interface IndexingIssuesProps {
  issues: IndexingIssue[];
  onRetryCheck?: (id: string) => void;
  onInspectUrl?: (url: string) => void;
}

const statusConfig = {
  indexed: { icon: CheckCircle, color: 'text-rank-up', bg: 'bg-rank-up/10', label: 'Indexed' },
  not_indexed: { icon: XCircle, color: 'text-rank-down', bg: 'bg-rank-down/10', label: 'Not Indexed' },
  pending: { icon: Clock, color: 'text-amber-400', bg: 'bg-amber-400/10', label: 'Pending' },
  error: { icon: AlertTriangle, color: 'text-rank-down', bg: 'bg-rank-down/10', label: 'Error' },
  blocked: { icon: AlertTriangle, color: 'text-orange-400', bg: 'bg-orange-400/10', label: 'Blocked' },
};

export function IndexingIssues({ issues, onRetryCheck, onInspectUrl }: IndexingIssuesProps) {
  const problemIssues = useMemo(() => issues.filter(i => i.status !== 'indexed'), [issues]);
  const hasIssues = problemIssues.length > 0;

  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 ${hasIssues ? 'bg-rank-down/10' : 'bg-rank-up/10'} rounded-lg flex items-center justify-center`}>
            {hasIssues ? (
              <AlertTriangle className="w-4 h-4 text-rank-down" />
            ) : (
              <CheckCircle className="w-4 h-4 text-rank-up" />
            )}
          </div>
          <div>
            <h3 className="text-h3 text-text-primary">Indexing Issues</h3>
            <p className="text-muted text-text-muted">
              {hasIssues
                ? `${problemIssues.length} URL${problemIssues.length !== 1 ? 's' : ''} need attention`
                : 'All URLs indexed'}
            </p>
          </div>
        </div>
        <Link to="/app/indexing">
          <Button variant="ghost" size="sm" icon={<ExternalLink className="w-4 h-4" />}>
            View All
          </Button>
        </Link>
      </div>

      {hasIssues ? (
        <div className="divide-y divide-border-subtle max-h-64 overflow-auto">
          {problemIssues.slice(0, 5).map((issue) => {
            const config = statusConfig[issue.status];
            const Icon = config.icon;

            return (
              <div key={issue.id} className="px-5 py-3 hover:bg-background-tertiary transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className={`w-6 h-6 ${config.bg} rounded flex items-center justify-center flex-shrink-0 mt-0.5`}>
                      <Icon className={`w-3.5 h-3.5 ${config.color}`} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-text-primary truncate">{issue.url}</p>
                      <p className="text-muted text-text-muted">
                        {config.label}
                        {issue.reason && ` - ${issue.reason}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {onRetryCheck && (
                      <button
                        onClick={() => onRetryCheck(issue.id)}
                        className="p-1.5 text-text-muted hover:text-accent hover:bg-accent-soft rounded transition-colors"
                        aria-label="Retry indexing check"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    )}
                    {onInspectUrl && (
                      <button
                        onClick={() => onInspectUrl(issue.url)}
                        className="p-1.5 text-text-muted hover:text-accent hover:bg-accent-soft rounded transition-colors"
                        aria-label="Inspect URL"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="px-5 py-8 text-center">
          <CheckCircle className="w-10 h-10 text-rank-up mx-auto mb-3 opacity-50" />
          <p className="text-text-secondary">All tracked URLs are indexed</p>
          <p className="text-muted text-text-muted mt-1">Great job maintaining indexation!</p>
        </div>
      )}

      {problemIssues.length > 5 && (
        <div className="px-5 py-3 bg-background-tertiary border-t border-border-subtle">
          <Link to="/app/indexing" className="text-sm text-accent hover:text-accent-hover font-medium">
            View {problemIssues.length - 5} more issues
          </Link>
        </div>
      )}
    </div>
  );
}

export function IndexingIssuesSkeleton() {
  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl overflow-hidden animate-pulse">
      <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-background-tertiary rounded-lg" />
          <div>
            <div className="h-5 w-28 bg-background-tertiary rounded mb-1" />
            <div className="h-3 w-36 bg-background-tertiary rounded" />
          </div>
        </div>
        <div className="h-8 w-20 bg-background-tertiary rounded" />
      </div>
      <div className="divide-y divide-border-subtle">
        {[0, 1, 2].map((i) => (
          <div key={i} className="px-5 py-3">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-background-tertiary rounded" />
              <div className="flex-1">
                <div className="h-4 w-48 bg-background-tertiary rounded mb-2" />
                <div className="h-3 w-32 bg-background-tertiary rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
