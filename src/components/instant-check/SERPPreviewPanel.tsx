import { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, Globe, Star } from 'lucide-react';

interface SERPResult {
  position: number;
  title: string;
  url: string;
  description: string;
  isTarget?: boolean;
}

interface SERPPreviewPanelProps {
  datacenterName: string;
  results: SERPResult[];
  keyword: string;
}

export function SERPPreviewPanel({ datacenterName, results, keyword }: SERPPreviewPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const targetPosition = results.find(r => r.isTarget)?.position;

  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-5 py-4 flex items-center justify-between hover:bg-background-tertiary transition-colors"
      >
        <div className="flex items-center gap-3">
          <Globe className="w-5 h-5 text-text-muted" />
          <div className="text-left">
            <h3 className="text-h3 text-text-primary">Raw SERP Preview</h3>
            <p className="text-muted text-text-muted">
              {datacenterName} - Top {results.length} results for "{keyword}"
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {targetPosition && (
            <span className="px-3 py-1 bg-accent-soft border border-accent/30 rounded-full text-sm font-medium text-accent">
              Your site: #{targetPosition}
            </span>
          )}
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-text-muted" />
          ) : (
            <ChevronDown className="w-5 h-5 text-text-muted" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-border-subtle">
          <div className="p-5 space-y-4">
            {results.length === 0 && (
              <p className="text-center text-text-muted py-4">No SERP results available for this datacenter.</p>
            )}
            {results.map((result) => (
              <div
                key={`${result.position}-${result.url}`}
                className={`p-4 rounded-lg border transition-colors ${
                  result.isTarget
                    ? 'bg-accent-soft border-accent/30'
                    : 'bg-background-tertiary border-border-subtle hover:border-border-subtle/80'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-sm font-bold ${result.isTarget ? 'text-accent' : 'text-text-muted'}`}>
                        #{result.position}
                      </span>
                      {result.isTarget && (
                        <span className="flex items-center gap-1 text-xs text-accent font-medium">
                          <Star className="w-3 h-3" />
                          YOUR SITE
                        </span>
                      )}
                    </div>
                    <a
                      href={result.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`text-lg font-medium hover:underline ${
                        result.isTarget ? 'text-accent' : 'text-[#8AB4F8]'
                      }`}
                    >
                      {result.title}
                    </a>
                    <p className="text-sm text-rank-up mt-0.5 truncate">{result.url}</p>
                    <p className="text-sm text-text-secondary mt-2 line-clamp-2">{result.description}</p>
                  </div>
                  <a
                    href={result.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-text-muted hover:text-text-secondary transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div className="px-5 py-3 border-t border-border-subtle bg-background-tertiary">
            <p className="text-xs text-text-muted text-center">
              Results from {datacenterName} datacenter. Actual SERP may vary based on personalization and location.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export function SERPPreviewPanelSkeleton() {
  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl overflow-hidden animate-pulse">
      <div className="px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 bg-background-tertiary rounded" />
          <div>
            <div className="h-5 w-32 bg-background-tertiary rounded mb-1" />
            <div className="h-4 w-48 bg-background-tertiary rounded" />
          </div>
        </div>
        <div className="w-5 h-5 bg-background-tertiary rounded" />
      </div>
    </div>
  );
}
