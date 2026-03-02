import { TrendingUp, TrendingDown, Minus, AlertCircle, Info } from 'lucide-react';

interface RankChangeEntry {
  id: string;
  date: string;
  rank: number;
  change: number;
  note?: string;
  noteType?: 'info' | 'warning' | 'success';
}

interface RankChangeLogProps {
  entries: RankChangeEntry[];
  maxHeight?: number;
}

function getChangeDisplay(change: number) {
  if (change === 0) {
    return {
      icon: Minus,
      color: 'text-rank-neutral',
      label: '—',
    };
  }
  if (change > 0) {
    return {
      icon: TrendingUp,
      color: 'text-rank-up',
      label: `+${change}`,
    };
  }
  return {
    icon: TrendingDown,
    color: 'text-rank-down',
    label: `${change}`,
  };
}

function getNoteIcon(type?: string) {
  switch (type) {
    case 'warning':
      return AlertCircle;
    default:
      return Info;
  }
}

function getNoteColor(type?: string) {
  switch (type) {
    case 'warning':
      return 'text-amber-400';
    case 'success':
      return 'text-rank-up';
    default:
      return 'text-text-muted';
  }
}

export function RankChangeLog({ entries, maxHeight = 320 }: RankChangeLogProps) {
  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-border-subtle">
        <h3 className="text-h3 text-text-primary">Rank Change Log</h3>
        <p className="text-muted text-text-muted mt-1">{entries.length} recorded changes</p>
      </div>

      <div className="overflow-auto" style={{ maxHeight }}>
        <table className="w-full">
          <caption className="sr-only">Rank Change Log</caption>
          <thead className="sticky top-0 bg-background-tertiary z-10">
            <tr className="text-left text-label text-text-muted">
              <th scope="col" className="px-5 py-3 font-medium">Date</th>
              <th scope="col" className="px-5 py-3 font-medium text-right">Rank</th>
              <th scope="col" className="px-5 py-3 font-medium text-right">Change</th>
              <th scope="col" className="px-5 py-3 font-medium">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {entries.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-12 text-center">
                  <Minus className="w-8 h-8 text-text-muted mx-auto mb-2 opacity-40" />
                  <p className="text-text-muted text-sm">No rank changes recorded yet</p>
                </td>
              </tr>
            ) : (
              entries.map((entry) => {
                const changeDisplay = getChangeDisplay(entry.change);
                const ChangeIcon = changeDisplay.icon;
                const NoteIcon = getNoteIcon(entry.noteType);

                return (
                  <tr key={entry.id} className="hover:bg-background-tertiary transition-colors">
                    <td className="px-5 py-3 text-text-secondary whitespace-nowrap">
                      {entry.date}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <span className="font-bold text-text-primary">#{entry.rank}</span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className={`flex items-center justify-end gap-1 ${changeDisplay.color}`}>
                        <ChangeIcon className="w-4 h-4" aria-label={entry.change > 0 ? 'Position improved' : entry.change < 0 ? 'Position dropped' : 'No change'} />
                        <span className="font-medium">{changeDisplay.label}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      {entry.note ? (
                        <div className={`flex items-center gap-2 ${getNoteColor(entry.noteType)}`}>
                          <NoteIcon className="w-4 h-4 flex-shrink-0" />
                          <span className="text-sm truncate max-w-[300px]" title={entry.note}>{entry.note}</span>
                        </div>
                      ) : (
                        <span className="text-text-muted">—</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function RankChangeLogSkeleton() {
  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl overflow-hidden animate-pulse">
      <div className="px-5 py-4 border-b border-border-subtle">
        <div className="h-5 w-32 bg-background-tertiary rounded mb-2" />
        <div className="h-3 w-24 bg-background-tertiary rounded" />
      </div>
      <div className="divide-y divide-border-subtle">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="px-5 py-3 flex items-center gap-8">
            <div className="h-4 w-20 bg-background-tertiary rounded" />
            <div className="h-4 w-10 bg-background-tertiary rounded" />
            <div className="h-4 w-12 bg-background-tertiary rounded" />
            <div className="h-4 w-32 bg-background-tertiary rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
