import { SEOHead } from '../components/seo/SEOHead';
import { InstantCheckProvider, useInstantCheck, TOTAL_DATACENTERS } from '../contexts/InstantCheckContext';
import { InstantCheckControls } from '../components/instant-check/InstantCheckControls';
import { ConsensusCard, ConsensusCardSkeleton, ConsensusCardEmpty } from '../components/instant-check/ConsensusCard';
import { DatacenterSpreadLarge, DatacenterSpreadLargeSkeleton, DatacenterSpreadLargeEmpty } from '../components/instant-check/DatacenterSpreadLarge';
import { DatacenterResultsTable, DatacenterResultsTableSkeleton } from '../components/instant-check/DatacenterResultsTable';
import { SERPPreviewPanel, SERPPreviewPanelSkeleton } from '../components/instant-check/SERPPreviewPanel';
import { Link } from 'react-router-dom';
import { AlertTriangle, RefreshCw, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/Button';

function InstantCheckContent() {
  const { state, actions } = useInstantCheck();
  const { isRunning, progress, result, error, cooldown, keyword, usage } = state;
  const limitReached = usage.limit !== null && usage.used >= usage.limit;

  return (
    <div className="p-6 space-y-6">
      <SEOHead title="Instant Check" description="Perform instant SERP checks across multiple datacenters" noindex={true} />
      <div>
        <h1 className="text-2xl font-bold text-text-primary mb-1">Instant SERP Check</h1>
        <p className="text-text-secondary">
          Verify your ranking across {TOTAL_DATACENTERS} Google datacenters in real-time
        </p>
      </div>

      <InstantCheckControls />

      {limitReached && !isRunning && (
        <div className="bg-amber-400/10 border border-amber-400/30 rounded-xl p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium text-amber-400">Monthly limit reached</p>
              <p className="text-sm text-text-secondary mt-1">
                You've used all {usage.limit} free instant checks this month. Upgrade to Pro for unlimited instant checks.
              </p>
            </div>
            <Link to="/app/billing">
              <Button variant="outline" size="sm" icon={<Sparkles className="w-4 h-4" />}>
                Upgrade to Pro
              </Button>
            </Link>
          </div>
        </div>
      )}

      {cooldown > 0 && !isRunning && (
        <div className="text-sm text-text-muted text-center">
          Rate limit: please wait {cooldown}s before running another check
        </div>
      )}

      {error && (
        <div className="bg-rank-down/10 border border-rank-down/30 rounded-xl p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rank-down flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium text-rank-down">Check Failed</p>
              <p className="text-sm text-text-secondary mt-1">{error}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              icon={<RefreshCw className="w-4 h-4" />}
              onClick={actions.runCheck}
            >
              Retry
            </Button>
          </div>
        </div>
      )}

      {isRunning && (
        <>
          <div className="bg-background-secondary border border-border-subtle rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-text-secondary font-medium">
                Querying {TOTAL_DATACENTERS} datacenters worldwide...
              </p>
              <span className="text-accent font-medium">
                {Math.round((progress / TOTAL_DATACENTERS) * 100)}%
              </span>
            </div>
            <div className="h-2 bg-background-tertiary rounded-full overflow-hidden">
              <div
                className="h-full bg-accent rounded-full transition-all duration-150"
                style={{ width: `${(progress / TOTAL_DATACENTERS) * 100}%` }}
              />
            </div>
          </div>
          <ConsensusCardSkeleton />
          <DatacenterSpreadLargeSkeleton />
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <DatacenterResultsTableSkeleton />
            </div>
            <SERPPreviewPanelSkeleton />
          </div>
        </>
      )}

      {!isRunning && !error && !result && (
        <>
          <ConsensusCardEmpty />
          <DatacenterSpreadLargeEmpty />
        </>
      )}

      {!isRunning && result && (
        <>
          {result.consensus === null && (
            <div className="bg-amber-400/10 border border-amber-400/30 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <div>
                  <p className="text-amber-400 font-medium">Target not found in search results</p>
                  <p className="text-sm text-text-secondary mt-1">
                    Your target URL/domain was not found in the top 100 results for this keyword across any datacenter. The SERP preview below shows the actual Google results.
                  </p>
                </div>
              </div>
            </div>
          )}

          {result.hasPartialFailure && result.consensus !== null && (
            <div className="bg-amber-400/10 border border-amber-400/30 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <p className="text-amber-400 font-medium">
                  Partial results: {result.checkedCount}/{result.totalCount} datacenters responded
                </p>
              </div>
            </div>
          )}

          <ConsensusCard
            rank={result.consensus}
            confidence={result.confidence}
            variance={result.variance}
            minRank={result.minRank}
            maxRank={result.maxRank}
            checkedDatacenters={result.checkedCount}
            totalDatacenters={result.totalCount}
          />

          <DatacenterSpreadLarge
            results={result.datacenterResults.map(dc => ({
              name: dc.name,
              position: dc.position,
              status: dc.status,
              responseTime: dc.responseTime,
            }))}
            medianPosition={result.medianPosition}
          />

          <div className={`grid grid-cols-1 ${result.serpResults.length > 0 ? 'xl:grid-cols-3' : ''} gap-6`}>
            <div className={result.serpResults.length > 0 ? 'xl:col-span-2' : ''}>
              <DatacenterResultsTable
                results={result.datacenterResults}
                medianPosition={result.medianPosition}
              />
            </div>
            {result.serpResults.length > 0 && (
              <div>
                <SERPPreviewPanel
                  datacenterName={result.serpPreviewDc || result.datacenterResults[0]?.name || 'US East'}
                  results={result.serpResults}
                  keyword={keyword}
                />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export function InstantCheckPage() {
  return (
    <InstantCheckProvider>
      <InstantCheckContent />
    </InstantCheckProvider>
  );
}
