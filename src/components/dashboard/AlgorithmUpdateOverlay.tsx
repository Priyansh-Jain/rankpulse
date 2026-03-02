import { useMemo, useState } from 'react';
import { ReferenceLine } from 'recharts';
import { algorithmUpdates, updateTypeColors, updateTypeLabels, type AlgorithmUpdate } from '../../data/algorithmUpdates';
import { Eye, EyeOff } from 'lucide-react';

interface AlgorithmOverlayProps {
  dateRange?: { start: string; end: string };
}

interface OverlayResult {
  referenceLines: React.ReactNode[];
  toggleUI: React.ReactNode;
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
}

export function useAlgorithmOverlay({ dateRange }: AlgorithmOverlayProps = {}): OverlayResult {
  const [enabled, setEnabled] = useState(true);

  const filteredUpdates = useMemo(() => {
    if (!dateRange) return algorithmUpdates;
    return algorithmUpdates.filter(u => u.date >= dateRange.start && u.date <= dateRange.end);
  }, [dateRange]);

  const referenceLines = useMemo(() => {
    if (!enabled) return [];

    return filteredUpdates.map((update, i) => (
      <ReferenceLine
        key={`algo-${update.date}-${i}`}
        x={update.date}
        stroke={updateTypeColors[update.type]}
        strokeDasharray="4 4"
        strokeWidth={1.5}
        label={{
          value: '',
          position: 'top',
        }}
      />
    ));
  }, [enabled, filteredUpdates]);

  const toggleUI = useMemo(() => (
    <AlgorithmToggle enabled={enabled} onToggle={setEnabled} count={filteredUpdates.length} />
  ), [enabled, filteredUpdates.length]);

  return { referenceLines, toggleUI, enabled, setEnabled };
}

interface AlgorithmToggleProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  count: number;
}

function AlgorithmToggle({ enabled, onToggle, count }: AlgorithmToggleProps) {
  return (
    <button
      onClick={() => onToggle(!enabled)}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
        enabled
          ? 'border-accent/30 bg-accent/10 text-accent'
          : 'border-border-subtle bg-background-tertiary text-text-muted'
      }`}
    >
      {enabled ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
      Algorithm Updates ({count})
    </button>
  );
}

// Standalone component for rendering the overlay with a legend
interface AlgorithmUpdateOverlayProps {
  dateRange?: { start: string; end: string };
  showLegend?: boolean;
}

export function AlgorithmUpdateOverlay({ dateRange, showLegend = true }: AlgorithmUpdateOverlayProps) {
  const { toggleUI, enabled } = useAlgorithmOverlay({ dateRange });

  const filteredUpdates = useMemo(() => {
    if (!dateRange) return algorithmUpdates;
    return algorithmUpdates.filter(u => u.date >= dateRange.start && u.date <= dateRange.end);
  }, [dateRange]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        {toggleUI}
      </div>

      {enabled && showLegend && filteredUpdates.length > 0 && (
        <div className="space-y-1.5">
          {filteredUpdates.map((update, i) => (
            <div
              key={`${update.date}-${i}`}
              className="flex items-start gap-2 text-xs"
            >
              <div
                className="w-2.5 h-2.5 rounded-full flex-shrink-0 mt-0.5"
                style={{ backgroundColor: updateTypeColors[update.type] }}
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-text-primary">{update.name}</span>
                  <span className="text-text-muted">{new Date(update.date).toLocaleDateString()}</span>
                </div>
                <p className="text-text-muted">{update.description}</p>
              </div>
            </div>
          ))}

          {/* Type Legend */}
          <div className="flex flex-wrap gap-3 pt-2 border-t border-border-subtle mt-2">
            {Object.entries(updateTypeLabels).map(([type, label]) => {
              const hasType = filteredUpdates.some(u => u.type === type);
              if (!hasType) return null;
              return (
                <div key={type} className="flex items-center gap-1.5 text-xs text-text-muted">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: updateTypeColors[type as AlgorithmUpdate['type']] }}
                  />
                  {label}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
