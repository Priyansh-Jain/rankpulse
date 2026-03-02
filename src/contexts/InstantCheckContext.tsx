import { createContext, useContext, useState, useCallback, useEffect, useRef, useMemo, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';
import { supabase } from '../lib/supabase';
import { fetchWithRetry } from '../lib/fetchWithRetry';

type DCStatus = 'normal' | 'lagging' | 'outlier' | 'error';

export interface DatacenterResult {
  name: string;
  region: string;
  position: number;
  difference: number;
  status: DCStatus;
  responseTime: number;
}

export interface SERPResult {
  position: number;
  title: string;
  url: string;
  description: string;
  isTarget?: boolean;
}

export interface CheckResult {
  consensus: number | null;
  confidence: number;
  variance: number;
  minRank: number;
  maxRank: number;
  medianPosition: number;
  datacenterResults: DatacenterResult[];
  serpResults: SERPResult[];
  serpPreviewDc: string | null;
  checkedCount: number;
  totalCount: number;
  hasPartialFailure: boolean;
}

interface UsageInfo {
  used: number;
  limit: number | null; // null = unlimited
  loading: boolean;
}

interface InstantCheckState {
  keyword: string;
  url: string;
  urlError: string | null;
  device: 'desktop' | 'mobile';
  isRunning: boolean;
  progress: number;
  result: CheckResult | null;
  error: string | null;
  cooldown: number;
  usage: UsageInfo;
}

interface InstantCheckActions {
  setKeyword: (v: string) => void;
  setUrl: (v: string) => void;
  setDevice: (v: 'desktop' | 'mobile') => void;
  runCheck: () => void;
}

interface InstantCheckContextValue {
  state: InstantCheckState;
  actions: InstantCheckActions;
}

const InstantCheckContext = createContext<InstantCheckContextValue | null>(null);

const TOTAL_DATACENTERS = 15;

const DC_REGION_MAP: Record<string, string> = {
  'us-east': 'Virginia, USA',
  'us-west': 'California, USA',
  'uk': 'London, UK',
  'germany': 'Frankfurt, Germany',
  'france': 'Paris, France',
  'australia': 'Sydney, Australia',
  'canada': 'Toronto, Canada',
  'brazil': 'Sao Paulo, Brazil',
  'india': 'Mumbai, India',
  'japan': 'Tokyo, Japan',
  'singapore': 'Singapore',
  'netherlands': 'Amsterdam, Netherlands',
  'spain': 'Madrid, Spain',
  'italy': 'Rome, Italy',
  'mexico': 'Mexico City, Mexico',
};

function isValidUrlOrDomain(input: string): boolean {
  try {
    const parsed = new URL(input.startsWith('http') ? input : `https://${input}`);
    // Must have at least one dot in hostname (e.g. example.com, not "sdd")
    return parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

function normalizeHost(url: string): string {
  try {
    const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
    return parsed.hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return url.toLowerCase();
  }
}

/** Shape of the consensus object in the SERP check API response */
interface ApiConsensus {
  position?: number | null;
  confidence?: number | null;
  variance?: number | null;
}

/** Shape of a single datacenter result in the SERP check API response */
interface ApiDatacenterResult {
  name?: string;
  datacenter: string;
  position: number | null;
  error?: string | null;
  responseTime?: number;
}

/** Shape of a single SERP result in the SERP check API response */
interface ApiSerpResult {
  position: number;
  title?: string;
  link?: string;
  snippet?: string;
}

/** Shape of the full SERP check API response */
interface SerpCheckApiResponse {
  consensus?: ApiConsensus;
  datacenterResults?: ApiDatacenterResult[];
  failedCount?: number;
  serpResults?: ApiSerpResult[];
  serpPreviewDc?: string | null;
}

function mapApiResponse(apiData: SerpCheckApiResponse, targetUrl: string): CheckResult {
  const consensus = apiData.consensus || {};
  const dcResults = apiData.datacenterResults || [];
  const failedCount = apiData.failedCount ?? 0;

  const validPositions = dcResults
    .filter((dc: ApiDatacenterResult) => dc.position !== null && !dc.error)
    .map((dc: ApiDatacenterResult) => dc.position as number);

  const sorted = [...validPositions].sort((a: number, b: number) => a - b);
  const medianPosition = sorted.length > 0
    ? sorted[Math.floor(sorted.length / 2)]
    : 0;

  const datacenterResults: DatacenterResult[] = dcResults.map((dc: ApiDatacenterResult) => {
    const pos = dc.position ?? 0;
    const isError = dc.position === null || !!dc.error;
    const difference = isError ? 0 : pos - medianPosition;
    let status: DCStatus = 'normal';
    if (isError) status = 'error';
    else if (Math.abs(difference) > 3) status = 'outlier';
    else if (Math.abs(difference) > 1) status = 'lagging';

    return {
      name: dc.name || dc.datacenter,
      region: DC_REGION_MAP[dc.datacenter] || dc.datacenter,
      position: pos,
      difference,
      status,
      responseTime: dc.responseTime || 0,
    };
  });

  const errorCount = datacenterResults.filter(dc => dc.status === 'error').length;
  const minRank = validPositions.length > 0 ? Math.min(...validPositions) : 0;
  const maxRank = validPositions.length > 0 ? Math.max(...validPositions) : 0;

  // Parse real SERP results from the API
  const targetHost = normalizeHost(targetUrl);
  const serpResults: SERPResult[] = apiData.serpResults
    ? apiData.serpResults.map((sr: ApiSerpResult) => {
        let isTarget = false;
        try {
          const resultHost = new URL(sr.link || '').hostname.replace(/^www\./, '').toLowerCase();
          isTarget = resultHost === targetHost;
        } catch { /* ignore */ }

        return {
          position: sr.position,
          title: sr.title || `Result ${sr.position}`,
          url: sr.link || '',
          description: sr.snippet || '',
          isTarget,
        };
      })
    : [];

  return {
    consensus: consensus.position ?? null,
    confidence: Math.round((consensus.confidence ?? 0) * 100),
    variance: Math.round(consensus.variance ?? 0),
    minRank,
    maxRank,
    medianPosition,
    datacenterResults,
    serpResults,
    serpPreviewDc: apiData.serpPreviewDc || null,
    checkedCount: dcResults.length - errorCount,
    totalCount: dcResults.length,
    hasPartialFailure: errorCount > 0 || failedCount > 0,
  };
}

const PLAN_LIMITS: Record<string, number | null> = {
  free: 3,
  pro: null,     // unlimited
  enterprise: null,
};

export function InstantCheckProvider({ children }: { children: ReactNode }) {
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const { profile } = useAuth();
  const initialKeyword = searchParams.get('keyword') || '';
  const initialUrl = searchParams.get('url') || '';

  const [keyword, setKeyword] = useState(initialKeyword);
  const [url, setUrlRaw] = useState(initialUrl);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const abortControllerRef = useRef<AbortController | null>(null);
  const hasAutoRun = useRef(false);
  const [isRunning, setIsRunning] = useState(false);

  // Usage tracking
  const userPlan = useMemo(() => profile?.plan || 'free', [profile?.plan]);
  const checkLimit = useMemo(() => PLAN_LIMITS[userPlan] ?? 3, [userPlan]);
  const [usageUsed, setUsageUsed] = useState(0);
  const [usageLoading, setUsageLoading] = useState(true);

  useEffect(() => {
    async function loadUsage() {
      setUsageLoading(true);
      try {
        const monthStart = new Date();
        monthStart.setDate(1);
        monthStart.setHours(0, 0, 0, 0);

        const { data: { user: currentUser } } = await supabase.auth.getUser();
        if (!currentUser) return;

        const { count, error } = await supabase
          .from('instant_check_usage')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', currentUser.id)
          .gte('created_at', monthStart.toISOString());

        if (!error) {
          setUsageUsed(count || 0);
        }
      } catch {
        // Silently fail — backend still enforces the limit
      } finally {
        setUsageLoading(false);
      }
    }
    loadUsage();
  }, []);

  const setUrl = useCallback((value: string) => {
    setUrlRaw(value);
    if (value && !isValidUrlOrDomain(value)) {
      setUrlError('Enter a valid domain (e.g. example.com) or URL');
    } else {
      setUrlError(null);
    }
  }, []);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const runCheck = useCallback(async () => {
    if (!keyword || !url) return;

    if (!isValidUrlOrDomain(url)) {
      setUrlError('Enter a valid domain (e.g. example.com) or URL');
      toast.error('Please enter a valid URL or domain');
      return;
    }

    abortControllerRef.current?.abort();
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    setIsRunning(true);
    setError(null);
    setProgress(0);
    setResult(null);

    // Use a smoother progress animation that doesn't claim to be done early.
    // The API typically takes 5-15s. We animate to ~80% over 12s, then hold.
    const startTime = Date.now();
    const progressInterval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      // Ease-out curve that approaches but never reaches TOTAL_DATACENTERS
      // At 5s => ~8, at 10s => ~12, at 15s => ~13, never exceeds 13
      const simulated = Math.min(
        Math.floor(TOTAL_DATACENTERS * (1 - Math.exp(-elapsed / 5))),
        TOTAL_DATACENTERS - 2,
      );
      setProgress(simulated);
    }, 300);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Please sign in to run a SERP check.');
      }

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/serp-check`;
      const response = await fetchWithRetry(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ keyword, url, device }),
        signal,
      }, { maxRetries: 2 });

      clearInterval(progressInterval);

      if (signal.aborted) return;

      setProgress(TOTAL_DATACENTERS);

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        if (signal.aborted) return;
        throw new Error(errData.error || `Check failed (${response.status})`);
      }

      const apiData: SerpCheckApiResponse = await response.json();

      if (signal.aborted) return;

      const mapped = mapApiResponse(apiData, url);
      setResult(mapped);
      toast.success('SERP check complete');
      setUsageUsed(prev => prev + 1);
    } catch (err) {
      if (signal.aborted) return;
      setError(err instanceof Error ? err.message : 'Failed to complete check. Please try again.');
      toast.error('Check failed');
    } finally {
      clearInterval(progressInterval);
      if (!signal.aborted) {
        setIsRunning(false);
        setCooldown(10);
      }
    }
  }, [keyword, url, device, toast]);

  useEffect(() => {
    if (initialKeyword && initialUrl && !hasAutoRun.current) {
      hasAutoRun.current = true;
      runCheck();
    }
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const value: InstantCheckContextValue = {
    state: {
      keyword, url, urlError, device, isRunning, progress, result, error, cooldown,
      usage: { used: usageUsed, limit: checkLimit, loading: usageLoading },
    },
    actions: { setKeyword, setUrl, setDevice, runCheck },
  };

  return (
    <InstantCheckContext.Provider value={value}>
      {children}
    </InstantCheckContext.Provider>
  );
}

export function useInstantCheck() {
  const context = useContext(InstantCheckContext);
  if (!context) {
    throw new Error('useInstantCheck must be used within an InstantCheckProvider');
  }
  return context;
}

export { TOTAL_DATACENTERS };
