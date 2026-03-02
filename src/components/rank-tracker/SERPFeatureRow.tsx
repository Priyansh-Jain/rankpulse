import {
  MessageSquare,
  HelpCircle,
  Image,
  Video,
  Link2,
  ShoppingBag,
  Map,
  Star,
  Newspaper,
  Calculator,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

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

interface SERPFeatureConfig {
  icon: LucideIcon;
  label: string;
}

const featureConfig: Record<SERPFeature, SERPFeatureConfig> = {
  featured_snippet: { icon: MessageSquare, label: 'Featured Snippet' },
  people_also_ask: { icon: HelpCircle, label: 'People Also Ask' },
  image_pack: { icon: Image, label: 'Image Pack' },
  video: { icon: Video, label: 'Video' },
  sitelinks: { icon: Link2, label: 'Sitelinks' },
  shopping: { icon: ShoppingBag, label: 'Shopping' },
  local_pack: { icon: Map, label: 'Local Pack' },
  reviews: { icon: Star, label: 'Reviews' },
  top_stories: { icon: Newspaper, label: 'Top Stories' },
  knowledge_panel: { icon: Calculator, label: 'Knowledge Panel' },
};

interface SERPFeatureRowProps {
  activeFeatures: SERPFeature[];
  ownedFeatures?: SERPFeature[];
}

export function SERPFeatureRow({ activeFeatures, ownedFeatures = [] }: SERPFeatureRowProps) {
  const allFeatures = Object.keys(featureConfig) as SERPFeature[];

  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-h3 text-text-primary">SERP Features</h3>
        <span className="text-muted text-text-muted">
          {activeFeatures.length} active
          {ownedFeatures.length > 0 && ` / ${ownedFeatures.length} owned`}
        </span>
      </div>

      <ul role="list" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {allFeatures.map((feature) => {
          const config = featureConfig[feature];
          const Icon = config.icon;
          const isActive = activeFeatures.includes(feature);
          const isOwned = ownedFeatures.includes(feature);

          return (
            <li
              key={feature}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
                isOwned
                  ? 'bg-rank-up/10 border-rank-up/30 text-rank-up'
                  : isActive
                    ? 'bg-accent-soft border-accent/30 text-accent'
                    : 'bg-background-tertiary border-border-subtle text-text-muted'
              }`}
              aria-label={`${config.label}: ${isOwned ? 'You own this feature' : isActive ? 'Present in SERP' : 'Not present'}`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span className="text-sm font-medium truncate">{config.label}</span>
            </li>
          );
        })}
      </ul>

      {ownedFeatures.length > 0 && (
        <div className="mt-4 pt-4 border-t border-border-subtle">
          <p className="text-sm text-text-secondary">
            <span className="text-rank-up font-medium">You own {ownedFeatures.length} feature{ownedFeatures.length !== 1 ? 's' : ''}</span>
            {' '} - These give you additional SERP visibility
          </p>
        </div>
      )}
    </div>
  );
}

export function SERPFeatureRowSkeleton() {
  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl p-5 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-5 w-28 bg-background-tertiary rounded" />
        <div className="h-4 w-16 bg-background-tertiary rounded" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="h-10 bg-background-tertiary rounded-lg" />
        ))}
      </div>
    </div>
  );
}
