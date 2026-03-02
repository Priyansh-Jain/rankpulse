import { useState } from 'react';
import { Monitor, Smartphone, MapPin, Copy, Check, ExternalLink } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';

interface KeywordHeaderProps {
  keyword: string;
  url: string;
  device: 'desktop' | 'mobile';
  location: string;
  searchEngine?: string;
}

export function KeywordHeader({ keyword, url, device, location, searchEngine = 'Google' }: KeywordHeaderProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy URL to clipboard');
    }
  };

  const DeviceIcon = device === 'desktop' ? Monitor : Smartphone;

  return (
    <div className="py-6">
      <h1 className="text-2xl font-bold text-text-primary mb-3">{keyword}</h1>

      <div className="flex flex-wrap items-center gap-4 text-sm">
        <div className="flex items-center gap-2 group">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-secondary hover:text-accent transition-colors truncate max-w-[300px]"
          >
            {url.replace(/^https?:\/\//, '')}
          </a>
          <button
            onClick={handleCopyUrl}
            className="p-1 text-text-muted hover:text-text-secondary transition-colors"
            aria-label="Copy URL to clipboard"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-rank-up" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1 text-text-muted hover:text-text-secondary transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <span className="text-text-muted">|</span>

        <div className="flex items-center gap-1.5 text-text-muted">
          <DeviceIcon className="w-4 h-4" />
          <span className="capitalize">{device}</span>
        </div>

        <span className="text-text-muted">|</span>

        <div className="flex items-center gap-1.5 text-text-muted">
          <MapPin className="w-4 h-4" />
          <span>{location}</span>
        </div>

        {searchEngine && (
          <>
            <span className="text-text-muted">|</span>
            <span className="text-text-muted">{searchEngine}</span>
          </>
        )}
      </div>
    </div>
  );
}

export function KeywordHeaderSkeleton() {
  return (
    <div className="py-6 animate-pulse">
      <div className="h-8 w-64 bg-background-tertiary rounded mb-3" />
      <div className="flex items-center gap-4">
        <div className="h-4 w-48 bg-background-tertiary rounded" />
        <div className="h-4 w-24 bg-background-tertiary rounded" />
        <div className="h-4 w-20 bg-background-tertiary rounded" />
      </div>
    </div>
  );
}
