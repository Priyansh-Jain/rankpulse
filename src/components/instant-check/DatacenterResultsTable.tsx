import { useState } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, CheckCircle, Clock, AlertTriangle, XCircle, Globe } from 'lucide-react';

type SortField = 'name' | 'position' | 'difference' | 'status';
type SortDirection = 'asc' | 'desc';
type DCStatus = 'normal' | 'lagging' | 'outlier' | 'error';

interface DatacenterResult {
  name: string;
  region: string;
  position: number;
  difference: number;
  status: DCStatus;
  responseTime: number;
}

interface DatacenterResultsTableProps {
  results: DatacenterResult[];
  medianPosition: number;
}

const statusConfig: Record<DCStatus, { label: string; icon: typeof CheckCircle; color: string; bgColor: string; dotColor: string }> = {
  normal: { label: 'Normal', icon: CheckCircle, color: 'text-rank-up', bgColor: 'bg-rank-up/10', dotColor: 'bg-rank-up' },
  lagging: { label: 'Lagging', icon: Clock, color: 'text-amber-400', bgColor: 'bg-amber-400/10', dotColor: 'bg-amber-400' },
  outlier: { label: 'Outlier', icon: AlertTriangle, color: 'text-rank-down', bgColor: 'bg-rank-down/10', dotColor: 'bg-rank-down' },
  error: { label: 'Error', icon: XCircle, color: 'text-text-muted', bgColor: 'bg-background-tertiary', dotColor: 'bg-text-muted' },
};

function SortIcon({ field, sortField, sortDirection }: { field: SortField; sortField: SortField; sortDirection: SortDirection }) {
  if (sortField !== field) return <ArrowUpDown className="w-3.5 h-3.5 text-text-muted" />;
  return sortDirection === 'asc'
    ? <ArrowUp className="w-3.5 h-3.5 text-accent" />
    : <ArrowDown className="w-3.5 h-3.5 text-accent" />;
}

export function DatacenterResultsTable({ results, medianPosition }: DatacenterResultsTableProps) {
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedResults = [...results].sort((a, b) => {
    let comparison = 0;
    switch (sortField) {
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'position':
        comparison = a.position - b.position;
        break;
      case 'difference':
        comparison = Math.abs(a.difference) - Math.abs(b.difference);
        break;
      case 'status':
        const statusOrder = { normal: 0, lagging: 1, outlier: 2, error: 3 };
        comparison = statusOrder[a.status] - statusOrder[b.status];
        break;
    }
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between">
        <div>
          <h3 className="text-h3 text-text-primary">Datacenter Results</h3>
          <p className="text-muted text-text-muted mt-1">
            {results.length} datacenters checked / Median: #{medianPosition}
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm">
          {Object.entries(statusConfig).map(([status, config]) => {
            const count = results.filter(r => r.status === status).length;
            if (count === 0) return null;
            return (
              <div key={status} className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${config.dotColor}`} />
                <span className="text-text-muted">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="overflow-auto max-h-96">
        <table className="w-full">
          <thead className="sticky top-0 bg-background-tertiary z-10">
            <tr className="text-left text-label text-text-muted">
              <th className="px-5 py-3 font-medium">
                <button
                  onClick={() => handleSort('name')}
                  className="flex items-center gap-1.5 hover:text-text-primary transition-colors"
                >
                  Datacenter
                  <SortIcon field="name" sortField={sortField} sortDirection={sortDirection} />
                </button>
              </th>
              <th className="px-5 py-3 font-medium text-right">
                <button
                  onClick={() => handleSort('position')}
                  className="flex items-center gap-1.5 ml-auto hover:text-text-primary transition-colors"
                >
                  Rank
                  <SortIcon field="position" sortField={sortField} sortDirection={sortDirection} />
                </button>
              </th>
              <th className="px-5 py-3 font-medium text-right">
                <button
                  onClick={() => handleSort('difference')}
                  className="flex items-center gap-1.5 ml-auto hover:text-text-primary transition-colors"
                >
                  vs Median
                  <SortIcon field="difference" sortField={sortField} sortDirection={sortDirection} />
                </button>
              </th>
              <th className="px-5 py-3 font-medium">
                <button
                  onClick={() => handleSort('status')}
                  className="flex items-center gap-1.5 hover:text-text-primary transition-colors"
                >
                  Status
                  <SortIcon field="status" sortField={sortField} sortDirection={sortDirection} />
                </button>
              </th>
              <th className="px-5 py-3 font-medium text-right">Response</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {sortedResults.map((result) => {
              const config = statusConfig[result.status];
              const StatusIcon = config.icon;
              const isMedian = result.position === medianPosition;

              return (
                <tr
                  key={result.name}
                  className={`hover:bg-background-tertiary transition-colors ${
                    result.status === 'outlier' ? 'bg-rank-down/5' : ''
                  }`}
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Globe className="w-4 h-4 text-text-muted" />
                      <div>
                        <p className="font-medium text-text-primary">{result.name}</p>
                        <p className="text-xs text-text-muted">{result.region}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <span className={`font-bold text-lg ${isMedian ? 'text-accent' : 'text-text-primary'}`}>
                      #{result.position}
                    </span>
                    {isMedian && (
                      <span className="ml-2 text-xs text-accent font-medium">MEDIAN</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-right">
                    {result.difference === 0 ? (
                      <span className="text-text-muted">—</span>
                    ) : (
                      <span className={result.difference > 0 ? 'text-rank-down' : 'text-rank-up'}>
                        {result.difference > 0 ? '+' : ''}{result.difference}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${config.bgColor}`}>
                      <StatusIcon className={`w-3.5 h-3.5 ${config.color}`} />
                      <span className={`text-xs font-medium ${config.color}`}>{config.label}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right text-text-muted text-sm">
                    {result.status === 'error' || !result.responseTime ? '—' : `${result.responseTime}ms`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function DatacenterResultsTableSkeleton() {
  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl overflow-hidden animate-pulse">
      <div className="px-5 py-4 border-b border-border-subtle">
        <div className="h-5 w-36 bg-background-tertiary rounded mb-2" />
        <div className="h-4 w-48 bg-background-tertiary rounded" />
      </div>
      <div className="divide-y divide-border-subtle">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="px-5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-background-tertiary rounded" />
              <div>
                <div className="h-4 w-20 bg-background-tertiary rounded mb-1" />
                <div className="h-3 w-16 bg-background-tertiary rounded" />
              </div>
            </div>
            <div className="h-5 w-10 bg-background-tertiary rounded" />
            <div className="h-5 w-8 bg-background-tertiary rounded" />
            <div className="h-6 w-20 bg-background-tertiary rounded-full" />
            <div className="h-4 w-12 bg-background-tertiary rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
