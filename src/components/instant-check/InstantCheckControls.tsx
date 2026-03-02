import { Link } from 'react-router-dom';
import { Monitor, Smartphone, Search, Loader2, Globe, Sparkles } from 'lucide-react';
import { useInstantCheck, TOTAL_DATACENTERS } from '../../contexts/InstantCheckContext';

export function InstantCheckControls() {
  const { state, actions } = useInstantCheck();
  const { keyword, url, urlError, device, isRunning, cooldown, usage } = state;
  const { setKeyword, setUrl, setDevice, runCheck } = actions;

  const limitReached = usage.limit !== null && usage.used >= usage.limit;

  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl p-5">
      <div className="flex flex-col lg:flex-row lg:items-end gap-4">
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="pb-5">
            <label className="block text-label text-text-muted mb-2">Search Keyword</label>
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Enter keyword..."
              className="w-full px-4 py-2.5 bg-background-tertiary border border-border-subtle rounded-lg text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors"
            />
          </div>

          <div className="relative pb-5">
            <label className="block text-label text-text-muted mb-2">Target URL / Domain</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="example.com"
              className={`w-full px-4 py-2.5 bg-background-tertiary border rounded-lg text-text-primary placeholder:text-text-muted focus:outline-none transition-colors ${
                urlError ? 'border-rank-down focus:border-rank-down' : 'border-border-subtle focus:border-accent'
              }`}
            />
            <p className={`absolute left-0 bottom-0 text-xs text-rank-down transition-opacity ${urlError ? 'opacity-100' : 'opacity-0'}`}>
              {urlError || '\u00A0'}
            </p>
          </div>

          <div className="pb-5">
            <label className="block text-label text-text-muted mb-2">Device</label>
            <div className="flex bg-background-tertiary border border-border-subtle rounded-lg p-1">
              <button
                onClick={() => setDevice('desktop')}
                className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  device === 'desktop'
                    ? 'bg-accent text-white'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                <Monitor className="w-4 h-4" />
                Desktop
              </button>
              <button
                onClick={() => setDevice('mobile')}
                className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  device === 'mobile'
                    ? 'bg-accent text-white'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                Mobile
              </button>
            </div>
          </div>
        </div>

        <button
          onClick={runCheck}
          disabled={isRunning || cooldown > 0 || !keyword || !url || !!urlError || limitReached}
          className="flex items-center justify-center gap-2 px-6 py-2.5 mb-5 bg-accent hover:bg-accent-hover disabled:bg-accent/50 text-white font-medium rounded-lg transition-colors min-w-[160px]"
        >
          {isRunning ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Checking...
            </>
          ) : (
            <>
              <Search className="w-4 h-4" />
              Run Instant Check
            </>
          )}
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-1.5 text-xs text-text-muted">
          <Globe className="w-3.5 h-3.5" />
          Checks {TOTAL_DATACENTERS} Google datacenters worldwide (US, UK, Germany, France, India, Japan, Brazil, and more)
        </div>

        {!usage.loading && usage.limit !== null && (
          <div className="flex items-center gap-2">
            <span className={`text-xs font-medium ${limitReached ? 'text-rank-down' : 'text-text-muted'}`}>
              {usage.used}/{usage.limit} checks this month
            </span>
            {limitReached && (
              <Link
                to="/app/billing"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover transition-colors"
              >
                <Sparkles className="w-3 h-3" />
                Upgrade
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function InstantCheckControlsSkeleton() {
  return (
    <div className="bg-background-secondary border border-border-subtle rounded-xl p-5 animate-pulse">
      <div className="flex flex-col lg:flex-row lg:items-end gap-4">
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i}>
              <div className="h-3 w-16 bg-background-tertiary rounded mb-2" />
              <div className="h-11 bg-background-tertiary rounded-lg" />
            </div>
          ))}
        </div>
        <div className="h-11 w-40 bg-background-tertiary rounded-lg" />
      </div>
    </div>
  );
}
