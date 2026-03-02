import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { DashboardProvider, useDashboard } from '../contexts/DashboardContext';
import { SEOHead } from '../components/seo/SEOHead';
import { TopBar } from '../components/dashboard/TopBar';
import { StatCard, StatCardSkeleton } from '../components/dashboard/StatCard';
import { RankTrendChartSkeleton } from '../components/dashboard/RankTrendChart';
const RankTrendChart = lazy(() => import('../components/dashboard/RankTrendChart').then(m => ({ default: m.RankTrendChart })));
import { RankMovers, RankMoversSkeleton } from '../components/dashboard/RankMovers';
import { DatacenterSpread, DatacenterSpreadSkeleton } from '../components/dashboard/DatacenterSpread';
import { IndexingIssues, IndexingIssuesSkeleton } from '../components/dashboard/IndexingIssues';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Target, TrendingUp, FileSearch, Bell, BarChart3, Plus, AlertTriangle, Download } from 'lucide-react';
import { downloadCSV, exportToPDF, formatCSVDate } from '../lib/export';

function DashboardContent() {
  const { state, actions } = useDashboard();
  const {
    selectedProject, dateRange, loading, isRefreshing, error,
    projects, stats, chartData, gainers, losers,
    datacenterResults, indexingIssues, lastUpdated, medianPosition,
  } = state;

  return (
    <div>
      <SEOHead
        title="Dashboard"
        description="Monitor your SEO rankings and track performance across multiple Google datacenters"
        noindex={true}
      />
      <TopBar
        selectedProject={selectedProject}
        onProjectChange={actions.setSelectedProject}
        dateRange={dateRange}
        onDateRangeChange={actions.setDateRange}
        onRefresh={actions.refresh}
        isRefreshing={isRefreshing}
        lastUpdated={lastUpdated}
        projects={projects}
      />

      <div className="flex justify-end gap-2 px-6 pt-4">
        <Button
          variant="outline"
          size="sm"
          icon={<Download className="w-4 h-4" />}
          onClick={() => {
            const headers = ['Date', 'Avg Position', 'Change'];
            const rows = chartData.map(d => [d.date, `#${d.position}`, d.change !== undefined ? String(d.change) : '']);
            downloadCSV(`dashboard-rankings-${formatCSVDate(new Date())}`, headers, rows);
          }}
        >
          Export CSV
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => exportToPDF('Dashboard Report')}
        >
          Export PDF
        </Button>
      </div>

      <div className="p-6 space-y-6">
        {error && (
          <div className="mb-6 p-4 bg-rank-down/10 border border-rank-down/30 rounded-xl flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-rank-down flex-shrink-0" />
            <span className="text-rank-down text-sm">{error}</span>
            <button onClick={actions.clearError} className="ml-auto text-sm text-accent hover:underline">Retry</button>
          </div>
        )}

        {selectedProject && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-text-muted">Filtering by:</span>
            <span className="px-2 py-0.5 bg-accent/10 text-accent rounded-full font-medium">{selectedProject.name}</span>
            <button onClick={() => actions.setSelectedProject(null)} className="text-text-muted hover:text-text-primary text-xs ml-1">&times; Clear</button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {loading ? (
            <>
              <StatCardSkeleton />
              <StatCardSkeleton />
              <StatCardSkeleton />
              <StatCardSkeleton />
            </>
          ) : (
            <>
              <StatCard
                label="Visibility Score"
                value={stats.visibilityScore}
                format="percentage"
                change={stats.visibilityChange}
                trend={stats.visibilityChange > 0 ? 'positive' : stats.visibilityChange < 0 ? 'negative' : 'neutral'}
                icon={TrendingUp}
              />
              <StatCard
                label="Avg Rank"
                value={stats.avgRank}
                format="position"
                change={stats.avgRankChange}
                trend={stats.avgRankChange > 0 ? 'positive' : stats.avgRankChange < 0 ? 'negative' : 'neutral'}
                icon={Target}
              />
              <StatCard
                label="Indexed URLs"
                value={`${stats.indexedUrls.indexed}/${stats.indexedUrls.total}`}
                trend={stats.indexedUrls.indexed === stats.indexedUrls.total ? 'positive' : 'negative'}
                icon={FileSearch}
              />
              <StatCard
                label="Active Alerts"
                value={stats.alertCount}
                trend={stats.alertCount === 0 ? 'positive' : 'negative'}
                icon={Bell}
              />
            </>
          )}
        </div>

        {projects.length === 0 && !loading && (
          <Card className="mb-6">
            <EmptyState
              icon={BarChart3}
              title="Welcome to RankPulse!"
              description="Get started by creating your first project and adding keywords to track."
              action={
                <Link to="/app/projects">
                  <Button icon={<Plus className="w-4 h-4" />}>Create First Project</Button>
                </Link>
              }
            />
          </Card>
        )}

        {loading ? (
          <RankTrendChartSkeleton />
        ) : (
          <Suspense fallback={<RankTrendChartSkeleton />}>
            <RankTrendChart
              data={chartData}
              dateRange={dateRange}
              onDateRangeChange={actions.setDateRange}
            />
          </Suspense>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {loading ? <RankMoversSkeleton /> : <RankMovers gainers={gainers} losers={losers} />}
          </div>
          <div>
            {loading ? (
              <DatacenterSpreadSkeleton />
            ) : (
              <DatacenterSpread results={datacenterResults} medianPosition={medianPosition} />
            )}
          </div>
        </div>

        {loading ? <IndexingIssuesSkeleton /> : <IndexingIssues issues={indexingIssues} />}
      </div>
    </div>
  );
}

export function DashboardPage() {
  return (
    <DashboardProvider>
      <DashboardContent />
    </DashboardProvider>
  );
}
