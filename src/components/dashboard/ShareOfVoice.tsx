import { useEffect, useMemo, useState } from 'react';
import { Card, CardHeader } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import {
  PieChart as PieChartIcon,
  Loader2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { Project, Monitor, ConsensusPosition } from '../../types/database';

// CTR curve by position (click-through rate percentages)
const CTR_CURVE: Record<number, number> = {
  1: 31.7,
  2: 24.7,
  3: 18.7,
  4: 13.6,
  5: 9.5,
  6: 6.2,
  7: 4.2,
  8: 3.2,
  9: 2.8,
  10: 2.5,
};

function getCTR(position: number): number {
  if (position < 1) return 0;
  if (position <= 10) return CTR_CURVE[position] ?? 0;
  return Math.max(0.5, 2.5 - (position - 10) * 0.15);
}

interface MonitorWithData {
  id: string;
  keyword: string;
  project_id: string;
  search_volume: number | null;
  consensus_position: number | null;
}

interface ProjectSOV {
  project_id: string;
  project_name: string;
  sov: number;
  keywords: number;
  total_search_volume: number;
}

const COLORS = ['#6366F1', '#F59E0B', '#EF4444', '#10B981', '#EC4899', '#8B5CF6', '#06B6D4', '#F97316'];

export function ShareOfVoice() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [monitorsData, setMonitorsData] = useState<MonitorWithData[]>([]);
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState<'pie' | 'bar'>('pie');

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  async function loadData() {
    if (!user) return;

    const { data: projectsData } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', user.id);

    if (projectsData) setProjects(projectsData);

    const { data: monitorData } = await supabase
      .from('monitors')
      .select('id, keyword, project_id, search_volume, projects!inner(user_id)')
      .eq('projects.user_id', user.id)
      .eq('is_active', true) as unknown as {
        data: (Pick<Monitor, 'id' | 'keyword' | 'project_id' | 'search_volume'> & { projects: { user_id: string } })[] | null
      };

    if (!monitorData || monitorData.length === 0) {
      setLoading(false);
      return;
    }

    const monitorIds = monitorData.map(m => m.id);
    const { data: consensusData } = await supabase
      .from('consensus_positions')
      .select('monitor_id, consensus_position, computed_at')
      .in('monitor_id', monitorIds)
      .order('computed_at', { ascending: false }) as unknown as {
        data: Pick<ConsensusPosition, 'monitor_id' | 'consensus_position' | 'computed_at'>[] | null
      };

    const latestMap = new Map<string, number | null>();
    if (consensusData) {
      for (const c of consensusData) {
        if (!latestMap.has(c.monitor_id)) {
          latestMap.set(c.monitor_id, c.consensus_position);
        }
      }
    }

    setMonitorsData(monitorData.map(m => ({
      id: m.id,
      keyword: m.keyword,
      project_id: m.project_id,
      search_volume: m.search_volume,
      consensus_position: latestMap.get(m.id) ?? null,
    })));

    setLoading(false);
  }

  const projectSOVs = useMemo<ProjectSOV[]>(() => {
    const map = new Map<string, { sov: number; keywords: number; totalSV: number }>();

    for (const m of monitorsData) {
      const sv = m.search_volume || 0;
      const pos = m.consensus_position;
      const ctr = pos !== null ? getCTR(pos) : 0;
      const rawTraffic = (ctr / 100) * sv;
      const estimatedTraffic = Number.isFinite(rawTraffic) ? rawTraffic : 0;

      const existing = map.get(m.project_id) || { sov: 0, keywords: 0, totalSV: 0 };
      existing.sov += estimatedTraffic;
      existing.keywords += 1;
      existing.totalSV += sv;
      map.set(m.project_id, existing);
    }

    return Array.from(map.entries()).map(([projectId, data]) => {
      const proj = projects.find(p => p.id === projectId);
      return {
        project_id: projectId,
        project_name: proj?.name || 'Unknown',
        sov: Math.round(data.sov),
        keywords: data.keywords,
        total_search_volume: data.totalSV,
      };
    }).sort((a, b) => b.sov - a.sov);
  }, [monitorsData, projects]);

  const totalSOV = projectSOVs.reduce((acc, p) => acc + p.sov, 0);

  if (loading) {
    return (
      <Card>
        <CardHeader title="Share of Voice" />
        <div className="flex justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-accent" />
        </div>
      </Card>
    );
  }

  if (projectSOVs.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={PieChartIcon}
          title="No SOV data"
          description="Add monitors with search volume data to see your Share of Voice."
        />
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader
        title="Share of Voice"
        subtitle={`Total estimated traffic: ${totalSOV.toLocaleString()}`}
        action={
          <div className="flex items-center gap-1 bg-background-tertiary rounded-lg p-0.5">
            <button
              onClick={() => setChartType('pie')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                chartType === 'pie' ? 'bg-accent text-white' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              Pie
            </button>
            <button
              onClick={() => setChartType('bar')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                chartType === 'bar' ? 'bg-accent text-white' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              Bar
            </button>
          </div>
        }
      />

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'pie' ? (
            <PieChart>
              <Pie
                data={projectSOVs as Array<ProjectSOV & { [key: string]: unknown }>}
                dataKey="sov"
                nameKey="project_name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                innerRadius={50}
                paddingAngle={2}
                label={((props: Record<string, unknown>) => {
                  const name = (props as { project_name?: string }).project_name ?? '';
                  const pct = (props as { percent?: number }).percent ?? 0;
                  return `${name} (${(pct * 100).toFixed(0)}%)`;
                }) as never}
                labelLine={false}
              >
                {projectSOVs.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  color: '#F9FAFB',
                }}
                formatter={((value: number | undefined) => [`${(value ?? 0).toLocaleString()} est. traffic`, 'SOV']) as never}
              />
            </PieChart>
          ) : (
            <BarChart data={projectSOVs}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis
                dataKey="project_name"
                stroke="#6B7280"
                tick={{ fill: '#9CA3AF', fontSize: 12 }}
              />
              <YAxis
                stroke="#6B7280"
                tick={{ fill: '#9CA3AF', fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  color: '#F9FAFB',
                }}
                formatter={((value: number | undefined) => [`${(value ?? 0).toLocaleString()} est. traffic`, 'SOV']) as never}
              />
              <Bar dataKey="sov" fill="#6366F1" radius={[4, 4, 0, 0]}>
                {projectSOVs.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* SOV Table */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-text-muted border-b border-border-subtle">
              <th className="pb-2 font-medium">Project</th>
              <th className="pb-2 font-medium text-right">Keywords</th>
              <th className="pb-2 font-medium text-right">Search Volume</th>
              <th className="pb-2 font-medium text-right">Est. Traffic</th>
              <th className="pb-2 font-medium text-right">SOV %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {projectSOVs.map((p, i) => (
              <tr key={p.project_id} className="hover:bg-background-tertiary transition-colors">
                <td className="py-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="font-medium text-text-primary">{p.project_name}</span>
                  </div>
                </td>
                <td className="py-2 text-right text-text-secondary">{p.keywords}</td>
                <td className="py-2 text-right text-text-secondary">{p.total_search_volume.toLocaleString()}</td>
                <td className="py-2 text-right font-medium text-text-primary">{p.sov.toLocaleString()}</td>
                <td className="py-2 text-right font-medium text-accent">
                  {totalSOV > 0 ? ((p.sov / totalSOV) * 100).toFixed(1) : 0}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
