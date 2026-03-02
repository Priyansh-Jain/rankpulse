import { memo } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, ExternalLink } from 'lucide-react';

interface RankMover {
  id: string;
  hid: string;
  keyword: string;
  url: string;
  position: number;
  change: number;
  lastChecked: string;
}

interface RankMoversProps {
  gainers: RankMover[];
  losers: RankMover[];
}

export function RankMovers({ gainers, losers }: RankMoversProps) {
  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-2 md:divide-x divide-y md:divide-y-0 divide-border-subtle">
        <section aria-label="Top gainers">
          <div className="px-5 py-3 border-b border-border-subtle bg-background-tertiary">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-rank-up" />
              <h3 className="text-h3 text-text-primary">Top Gainers</h3>
            </div>
          </div>
          <div className="divide-y divide-border-subtle">
            {gainers.length === 0 ? (
              <div className="px-5 py-8 text-center text-text-muted text-muted">
                No gainers in this period
              </div>
            ) : (
              gainers.map((item) => (
                <MoverRow key={item.id} item={item} type="gainer" />
              ))
            )}
          </div>
        </section>

        <section aria-label="Top losers">
          <div className="px-5 py-3 border-b border-border-subtle bg-background-tertiary">
            <div className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-rank-down" />
              <h3 className="text-h3 text-text-primary">Top Losers</h3>
            </div>
          </div>
          <div className="divide-y divide-border-subtle">
            {losers.length === 0 ? (
              <div className="px-5 py-8 text-center text-text-muted text-muted">
                No losers in this period
              </div>
            ) : (
              losers.map((item) => (
                <MoverRow key={item.id} item={item} type="loser" />
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

const MoverRow = memo(function MoverRow({ item, type }: { item: RankMover; type: 'gainer' | 'loser' }) {
  const changeColor = type === 'gainer' ? 'text-rank-up' : 'text-rank-down';
  const Icon = type === 'gainer' ? TrendingUp : TrendingDown;

  return (
    <Link
      to={`/app/monitors/${item.hid}`}
      className="block px-5 py-3 hover:bg-background-tertiary transition-colors group"
      aria-label={`View monitor for keyword ${item.keyword}`}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="font-medium text-text-primary truncate group-hover:text-accent transition-colors">
            {item.keyword}
          </p>
          <p className="text-muted text-text-muted truncate">{item.url}</p>
        </div>

        <div className="flex items-center gap-4 flex-shrink-0">
          <div className="text-right">
            <p className="text-lg font-bold text-text-primary">#{item.position}</p>
            <div className={`flex items-center gap-1 ${changeColor}`}>
              <Icon className="w-3 h-3" />
              <span className="text-sm font-medium">
                {type === 'gainer' ? '+' : ''}{item.change}
              </span>
            </div>
          </div>
          <ExternalLink className="w-4 h-4 text-text-muted opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity" />
        </div>
      </div>
    </Link>
  );
});

export function RankMoversSkeleton() {
  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl overflow-hidden animate-pulse">
      <div className="grid grid-cols-2 divide-x divide-border-subtle">
        {[0, 1].map((col) => (
          <div key={col}>
            <div className="px-5 py-3 border-b border-border-subtle bg-background-tertiary">
              <div className="h-5 w-24 bg-background-primary rounded" />
            </div>
            <div className="divide-y divide-border-subtle">
              {[0, 1, 2, 3, 4].map((row) => (
                <div key={row} className="px-5 py-3">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="h-4 w-32 bg-background-tertiary rounded mb-2" />
                      <div className="h-3 w-48 bg-background-tertiary rounded" />
                    </div>
                    <div className="text-right">
                      <div className="h-5 w-8 bg-background-tertiary rounded mb-1" />
                      <div className="h-4 w-10 bg-background-tertiary rounded" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
