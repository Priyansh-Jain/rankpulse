import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") || "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

// Module-level admin client — reused across requests (service_role doesn't depend on request)
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const adminClient = createClient(supabaseUrl, serviceRoleKey);

interface SerpApiResult {
  position: number;
  title: string;
  link: string;
  displayed_link: string;
  snippet: string;
}

interface SerpApiResponse {
  search_metadata: {
    id: string;
    status: string;
    google_url: string;
  };
  organic_results?: SerpApiResult[];
  answer_box?: { link?: string; [key: string]: unknown };
  featured_snippet?: { link?: string; [key: string]: unknown };
  related_questions?: unknown[];
  inline_images?: unknown[];
  images_results?: unknown[];
  inline_videos?: unknown[];
  video_results?: unknown[];
  shopping_results?: unknown[];
  immersive_products?: unknown[];
  local_results?: { places?: unknown[] };
  local_map?: unknown;
  top_stories?: unknown[];
  knowledge_graph?: { website?: string; [key: string]: unknown };
  error?: string;
}

const DATACENTER_CONFIGS = [
  { id: "us-east", name: "US East", gl: "us", hl: "en", google_domain: "google.com", location: "New York, New York, United States" },
  { id: "us-west", name: "US West", gl: "us", hl: "en", google_domain: "google.com", location: "Los Angeles, California, United States" },
  { id: "uk", name: "United Kingdom", gl: "uk", hl: "en", google_domain: "google.co.uk", location: "London, England, United Kingdom" },
  { id: "germany", name: "Germany", gl: "de", hl: "de", google_domain: "google.de", location: "Berlin, Germany" },
  { id: "france", name: "France", gl: "fr", hl: "fr", google_domain: "google.fr", location: "Paris, France" },
  { id: "australia", name: "Australia", gl: "au", hl: "en", google_domain: "google.com.au", location: "Sydney, New South Wales, Australia" },
  { id: "canada", name: "Canada", gl: "ca", hl: "en", google_domain: "google.ca", location: "Toronto, Ontario, Canada" },
  { id: "brazil", name: "Brazil", gl: "br", hl: "pt", google_domain: "google.com.br", location: "Sao Paulo, Brazil" },
  { id: "india", name: "India", gl: "in", hl: "en", google_domain: "google.co.in", location: "Mumbai, Maharashtra, India" },
  { id: "japan", name: "Japan", gl: "jp", hl: "ja", google_domain: "google.co.jp", location: "Tokyo, Japan" },
  { id: "singapore", name: "Singapore", gl: "sg", hl: "en", google_domain: "google.com.sg", location: "Singapore" },
  { id: "netherlands", name: "Netherlands", gl: "nl", hl: "nl", google_domain: "google.nl", location: "Amsterdam, Netherlands" },
  { id: "spain", name: "Spain", gl: "es", hl: "es", google_domain: "google.es", location: "Madrid, Spain" },
  { id: "italy", name: "Italy", gl: "it", hl: "it", google_domain: "google.it", location: "Rome, Italy" },
  { id: "mexico", name: "Mexico", gl: "mx", hl: "es", google_domain: "google.com.mx", location: "Mexico City, Mexico" },
];

function timingSafeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const aBuf = encoder.encode(a);
  const bBuf = encoder.encode(b);
  const maxLen = Math.max(aBuf.length, bBuf.length);
  let result = aBuf.length ^ bBuf.length;
  for (let i = 0; i < maxLen; i++) {
    result |= (aBuf[i] ?? 0) ^ (bBuf[i] ?? 0);
  }
  return result === 0;
}

function computeMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function computeConsensus(positions: (number | null)[]) {
  const validPositions = positions.filter((p): p is number => p !== null);
  if (validPositions.length === 0) {
    return { position: null, confidence: 0, variance: 0, method: "not_found" };
  }

  const median = computeMedian(validPositions);
  const mad = computeMedian(validPositions.map(v => Math.abs(v - median)));
  const filtered = validPositions.filter(v => Math.abs(v - median) <= 3 * Math.max(mad, 1));
  const finalPos = Math.round(computeMedian(filtered));
  const confidence = validPositions.length > 0 ? filtered.length / validPositions.length : 0;
  const variance = filtered.length > 1
    ? filtered.reduce((sum, v) => sum + Math.pow(v - finalPos, 2), 0) / filtered.length
    : 0;

  return { position: finalPos, confidence, variance, method: "median_consensus" };
}

function normalizeUrl(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, "").toLowerCase() + parsed.pathname.replace(/\/$/, "");
  } catch {
    return url.toLowerCase();
  }
}

function findPosition(results: any[], targetUrl: string): { position: number; resultUrl: string } | null {
  const normalizedTarget = normalizeUrl(targetUrl);
  let targetHostname: string;
  try {
    targetHostname = new URL(targetUrl.startsWith('http') ? targetUrl : `https://${targetUrl}`).hostname.replace(/^www\./, '');
  } catch {
    targetHostname = normalizedTarget;
  }

  for (let i = 0; i < results.length; i++) {
    const result = results[i];
    if (!result.link) continue;
    try {
      const resultHostname = new URL(result.link).hostname.replace(/^www\./, '');
      if (resultHostname === targetHostname || resultHostname.endsWith('.' + targetHostname)) {
        return { position: i + 1, resultUrl: result.link };
      }
    } catch {
      const normalizedResult = normalizeUrl(result.link);
      if (normalizedResult === normalizedTarget) {
        return { position: i + 1, resultUrl: result.link };
      }
    }
  }
  return null;
}

type SerpFeatureKey =
  | "featured_snippet"
  | "people_also_ask"
  | "image_pack"
  | "video"
  | "sitelinks"
  | "shopping"
  | "local_pack"
  | "reviews"
  | "top_stories"
  | "knowledge_panel";

function extractSerpFeatures(data: SerpApiResponse): SerpFeatureKey[] {
  const features: SerpFeatureKey[] = [];

  if (data.answer_box || data.featured_snippet) features.push("featured_snippet");
  if (data.related_questions && data.related_questions.length > 0) features.push("people_also_ask");
  if ((data.inline_images && data.inline_images.length > 0) || (data.images_results && data.images_results.length > 0)) features.push("image_pack");
  if ((data.inline_videos && data.inline_videos.length > 0) || (data.video_results && data.video_results.length > 0)) features.push("video");
  if ((data.shopping_results && data.shopping_results.length > 0) || (data.immersive_products && data.immersive_products.length > 0)) features.push("shopping");
  if (data.local_results?.places || data.local_map) features.push("local_pack");
  if (data.top_stories && data.top_stories.length > 0) features.push("top_stories");
  if (data.knowledge_graph) features.push("knowledge_panel");

  // Sitelinks: check if any top organic result has sitelinks
  if (data.organic_results) {
    for (const r of data.organic_results.slice(0, 10)) {
      if ((r as any).sitelinks) { features.push("sitelinks"); break; }
    }
    // Reviews: check if any organic result has rich snippet with rating
    for (const r of data.organic_results.slice(0, 10)) {
      const rich = (r as any).rich_snippet;
      if (rich?.top?.detected_extensions?.rating || rich?.bottom?.detected_extensions?.rating) {
        features.push("reviews"); break;
      }
    }
  }

  return features;
}

function detectOwnedFeatures(data: SerpApiResponse, targetUrl: string, activeFeatures: SerpFeatureKey[]): SerpFeatureKey[] {
  const owned: SerpFeatureKey[] = [];
  let targetHostname: string;
  try {
    targetHostname = new URL(targetUrl.startsWith("http") ? targetUrl : `https://${targetUrl}`).hostname.replace(/^www\./, "");
  } catch {
    return owned;
  }

  const matchesTarget = (link?: string): boolean => {
    if (!link) return false;
    try {
      return new URL(link).hostname.replace(/^www\./, "") === targetHostname;
    } catch { return false; }
  };

  if (activeFeatures.includes("featured_snippet")) {
    const snippet = data.answer_box || data.featured_snippet;
    if (snippet && matchesTarget((snippet as any).link)) owned.push("featured_snippet");
  }

  if (activeFeatures.includes("knowledge_panel") && data.knowledge_graph) {
    if (matchesTarget(data.knowledge_graph.website)) owned.push("knowledge_panel");
  }

  if (activeFeatures.includes("sitelinks") && data.organic_results) {
    for (const r of data.organic_results.slice(0, 10)) {
      if ((r as any).sitelinks && matchesTarget(r.link)) { owned.push("sitelinks"); break; }
    }
  }

  if (activeFeatures.includes("reviews") && data.organic_results) {
    for (const r of data.organic_results.slice(0, 10)) {
      const rich = (r as any).rich_snippet;
      if ((rich?.top?.detected_extensions?.rating || rich?.bottom?.detected_extensions?.rating) && matchesTarget(r.link)) {
        owned.push("reviews"); break;
      }
    }
  }

  if (activeFeatures.includes("video")) {
    const videos = data.inline_videos || data.video_results || [];
    for (const v of videos as any[]) {
      if (matchesTarget(v.link)) { owned.push("video"); break; }
    }
  }

  return owned;
}

interface QuerySerpApiResult {
  datacenter: string;
  datacenterName: string;
  position: number | null;
  urlFound: string | null;
  serpFeaturesActive: SerpFeatureKey[];
  serpFeaturesOwned: SerpFeatureKey[];
  responseTime: number;
  organicResults: { position: number; title: string; link: string; snippet: string }[];
  rawData: any;
}

async function querySerpApi(
  keyword: string,
  device: string,
  datacenter: typeof DATACENTER_CONFIGS[0],
  targetUrl: string,
  apiKey: string
): Promise<QuerySerpApiResult> {
  const params = new URLSearchParams({
    engine: "google",
    q: keyword,
    google_domain: datacenter.google_domain,
    gl: datacenter.gl,
    hl: datacenter.hl,
    location: datacenter.location,
    device: device === "mobile" ? "mobile" : "desktop",
    num: "100",
    api_key: apiKey,
  });

  const startTime = Date.now();

  try {
    const response = await fetch(`https://serpapi.com/search?${params.toString()}`);
    const responseTime = Date.now() - startTime;
    const data: SerpApiResponse = await response.json();

    if (data.error) {
      console.error(`SerpAPI error for ${datacenter.id}:`, data.error);
      return { datacenter: datacenter.id, datacenterName: datacenter.name, position: null, urlFound: null, serpFeaturesActive: [], serpFeaturesOwned: [], responseTime, organicResults: [], rawData: { error: data.error } };
    }

    const found = data.organic_results
      ? findPosition(data.organic_results, targetUrl)
      : null;

    const serpFeaturesActive = extractSerpFeatures(data);
    const serpFeaturesOwned = detectOwnedFeatures(data, targetUrl, serpFeaturesActive);

    // Extract top 10 organic results for SERP preview
    const organicResults = (data.organic_results || []).slice(0, 10).map((r) => ({
      position: r.position,
      title: r.title || "",
      link: r.link || "",
      snippet: r.snippet || "",
    }));

    return {
      datacenter: datacenter.id,
      datacenterName: datacenter.name,
      position: found?.position ?? null,
      urlFound: found?.resultUrl ?? null,
      serpFeaturesActive,
      serpFeaturesOwned,
      responseTime,
      organicResults,
      rawData: {
        search_id: data.search_metadata?.id,
        google_url: data.search_metadata?.google_url,
        organic_count: data.organic_results?.length || 0,
        serp_features_active: serpFeaturesActive,
        serp_features_owned: serpFeaturesOwned,
      },
    };
  } catch (error) {
    const responseTime = Date.now() - startTime;
    console.error(`SerpAPI fetch error for ${datacenter.id}:`, error);
    return { datacenter: datacenter.id, datacenterName: datacenter.name, position: null, urlFound: null, serpFeaturesActive: [], serpFeaturesOwned: [], responseTime, organicResults: [], rawData: { error: "fetch_failed" } };
  }
}

async function checkForAlerts(
  supabase: any,
  monitorId: string,
  newPosition: number | null,
  previousPosition: number | null
) {
  if (newPosition === null || previousPosition === null) return;

  const change = previousPosition - newPosition;
  const absChange = Math.abs(change);

  if (absChange === 0) return;

  const { data: alertSettings, error: alertError } = await supabase
    .from("alert_settings")
    .select("*, monitors!inner(keyword, projects!inner(name, user_id))")
    .eq("monitor_id", monitorId)
    .eq("is_enabled", true)
    .limit(1)
    .maybeSingle();

  if (alertError) {
    console.error(`checkForAlerts: query error for monitor ${monitorId}:`, alertError.message);
    return;
  }
  if (!alertSettings) return;

  const shouldAlert =
    (change > 0 && alertSettings.alert_on_improvement && absChange >= alertSettings.threshold) ||
    (change < 0 && alertSettings.alert_on_drop && absChange >= alertSettings.threshold);

  if (!shouldAlert) return;

  await supabase.from("alerts").insert({
    user_id: alertSettings.monitors.projects.user_id,
    monitor_id: monitorId,
    alert_type: change > 0 ? "rank_improved" : "rank_dropped",
    title: change > 0
      ? `Ranking improved for "${alertSettings.monitors.keyword}"`
      : `Ranking dropped for "${alertSettings.monitors.keyword}"`,
    message: `Position changed from #${previousPosition} to #${newPosition} (${change > 0 ? "+" : ""}${change} positions)`,
    data: {
      keyword: alertSettings.monitors.keyword,
      project: alertSettings.monitors.projects.name,
      previous_position: previousPosition,
      new_position: newPosition,
      change,
    },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    let userId: string | null = null;
    let isScheduledJob = false;

    const schedulerSecret = req.headers.get("X-Scheduler-Secret");
    const expectedSecret = Deno.env.get("SCHEDULER_SECRET");
    if (schedulerSecret && expectedSecret && timingSafeEqual(schedulerSecret, expectedSecret)) {
      isScheduledJob = true;
    } else if (authHeader) {
      const { data: { user }, error: authError } = await adminClient.auth.getUser(
        authHeader.replace("Bearer ", "")
      );
      if (authError || !user) {
        return new Response(
          JSON.stringify({ error: "Invalid authorization" }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      userId = user.id;
    } else {
      return new Response(
        JSON.stringify({ error: "Missing authorization" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // User client (for user-facing requests) - use the user's JWT
    const authHeaderValue = req.headers.get("Authorization");
    if (!isScheduledJob && !authHeaderValue) {
      return new Response(
        JSON.stringify({ error: "Missing authorization" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    const userClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY") ?? "", {
      global: { headers: { Authorization: authHeaderValue ?? "" } }
    });

    // Choose the appropriate client for queries
    const supabase = isScheduledJob ? adminClient : userClient;

    const serpApiKey = Deno.env.get("SERPAPI_KEY");
    if (!serpApiKey) {
      return new Response(JSON.stringify({ error: "SERP API not configured" }), {
        status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }
    const { monitorId, monitorIds, keyword: adHocKeyword, url: adHocUrl, device: adHocDevice } = body;

    if (adHocKeyword && adHocUrl) {
      // Validate input lengths to prevent abuse
      if (typeof adHocKeyword !== 'string' || adHocKeyword.trim().length === 0 || adHocKeyword.length > 500) {
        return new Response(
          JSON.stringify({ error: "Invalid keyword: must be 1-500 characters" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (typeof adHocUrl !== 'string' || adHocUrl.trim().length === 0 || adHocUrl.length > 2000) {
        return new Response(
          JSON.stringify({ error: "Invalid URL: must be 1-2000 characters" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Validate that the URL/domain is a real-looking public domain
      let isValidTarget = false;
      try {
        const parsed = new URL(adHocUrl.startsWith("http") ? adHocUrl : `https://${adHocUrl}`);
        const hostname = parsed.hostname;
        // Block private/internal IPs and domains
        const blocked = [
          /^localhost$/i, /^127\.\d+\.\d+\.\d+$/, /^10\.\d+\.\d+\.\d+$/,
          /^172\.(1[6-9]|2\d|3[01])\.\d+\.\d+$/, /^192\.168\.\d+\.\d+$/,
          /^169\.254\.\d+\.\d+$/, /^0\.0\.0\.0$/, /^\[?::1\]?$/,
          /\.internal$/i, /\.local$/i,
        ];
        isValidTarget = hostname.includes(".") && !blocked.some(p => p.test(hostname));
      } catch { /* invalid URL */ }

      if (!isValidTarget) {
        return new Response(
          JSON.stringify({ error: "Invalid URL or domain. Please enter a valid public domain like example.com" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // --- Enforce instant check limits based on user's plan ---
      if (userId) {
        // Look up user's plan
        const { data: profileData, error: profileError } = await adminClient
          .from("profiles")
          .select("plan")
          .eq("id", userId)
          .maybeSingle();

        if (profileError) {
          console.error("serp-check: profile plan lookup failed:", profileError.message);
        }

        const userPlan = profileData?.plan || "free";

        // Free plan: 3 instant checks per month
        if (userPlan === "free") {
          const monthStart = new Date();
          monthStart.setDate(1);
          monthStart.setHours(0, 0, 0, 0);

          const { count, error: countError } = await adminClient
            .from("instant_check_usage")
            .select("id", { count: "exact", head: true })
            .eq("user_id", userId)
            .gte("created_at", monthStart.toISOString());

          const usedCount = count || 0;
          const limit = 3;

          if (countError) {
            console.error("Failed to check instant check usage:", countError.message);
            // Conservative: block if we can't verify usage
            return new Response(
              JSON.stringify({ error: "Unable to verify usage limits. Please try again." }),
              { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          }

          if (usedCount >= limit) {
            return new Response(
              JSON.stringify({
                error: `You've used all ${limit} instant checks for this month. Upgrade to Pro for unlimited checks.`,
                code: "LIMIT_REACHED",
                usage: { used: usedCount, limit },
              }),
              { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          }
        }

      }

      const device = adHocDevice || "desktop";
      const datacenterPromises = DATACENTER_CONFIGS.map(dc =>
        querySerpApi(adHocKeyword, device, dc, adHocUrl, serpApiKey!)
      );
      const results = await Promise.all(datacenterPromises);

      // Only count usage if at least one datacenter returned real results
      const successfulResults = results.filter(r => !r.rawData?.error);
      if (successfulResults.length === 0) {
        return new Response(
          JSON.stringify({ error: "All datacenter checks failed. Your instant check was not counted." }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Log the usage AFTER confirming success (for all plans, to have a complete audit trail)
      if (userId) {
        const { error: usageError } = await adminClient.from("instant_check_usage").insert({
          user_id: userId,
          keyword: adHocKeyword,
          url: adHocUrl,
        });
        if (usageError) {
          console.error("Failed to log instant check usage:", usageError.message);
          // Don't block the response for a logging failure
        }
      }

      const positions = results.map(r => r.position);
      const consensus = computeConsensus(positions);

      // Aggregate SERP features across datacenters: feature is active if seen in >=50% of DCs
      const featureCounts = new Map<string, number>();
      const ownedCounts = new Map<string, number>();
      const validResultCount = successfulResults.length || 1;
      for (const r of results) {
        for (const f of r.serpFeaturesActive) featureCounts.set(f, (featureCounts.get(f) || 0) + 1);
        for (const f of r.serpFeaturesOwned) ownedCounts.set(f, (ownedCounts.get(f) || 0) + 1);
      }
      const threshold = validResultCount * 0.5;
      const aggregatedActive = [...featureCounts.entries()].filter(([, c]) => c >= threshold).map(([f]) => f);
      const aggregatedOwned = [...ownedCounts.entries()].filter(([, c]) => c >= threshold).map(([f]) => f);

      // Pick the first successful datacenter's organic results for SERP preview
      const firstSuccessful = successfulResults.find(r => r.organicResults.length > 0);
      const serpResults = firstSuccessful?.organicResults || [];
      const serpPreviewDc = firstSuccessful?.datacenterName || null;
      const failedCount = results.filter(r => r.rawData?.error).length;

      return new Response(
        JSON.stringify({
          success: true,
          adHoc: true,
          consensus,
          failedCount,
          serpFeatures: { active: aggregatedActive, owned: aggregatedOwned },
          serpResults,
          serpPreviewDc,
          datacenterResults: results.map(r => ({
            datacenter: r.datacenter,
            name: r.datacenterName,
            position: r.position,
            urlFound: r.urlFound,
            responseTime: r.responseTime,
            error: r.rawData?.error || null,
          })),
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const MAX_BATCH = 50;
    const rawIds = monitorIds || (monitorId ? [monitorId] : []);
    const idsToProcess = rawIds.slice(0, MAX_BATCH);

    if (idsToProcess.length === 0) {
      return new Response(
        JSON.stringify({ error: "Missing monitorId or monitorIds" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // --- Batch-fetch monitors BEFORE the loop (eliminates N individual queries) ---
    const { data: monitorsData, error: monitorsError } = await supabase
      .from("monitors")
      .select("*, projects!inner(user_id)")
      .in("id", idsToProcess);

    if (monitorsError) {
      console.error("Failed to batch-fetch monitors:", monitorsError.message);
      return new Response(
        JSON.stringify({ error: "Failed to fetch monitors" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Filter monitors: skip ones that don't belong to the user (for non-scheduled jobs)
    const validMonitors = (monitorsData || []).filter(
      (m: any) => isScheduledJob || m.projects.user_id === userId
    );
    const validMonitorIds = validMonitors.map((m: any) => m.id);

    // Build a lookup map: monitorId -> monitor data
    const monitorMap = new Map(validMonitors.map((m: any) => [m.id, m]));

    // --- Batch-fetch previous consensus positions BEFORE the loop ---
    // Fetch latest consensus for each valid monitor in one query
    const { data: prevConsensusData } = await adminClient
      .from("consensus_positions")
      .select("monitor_id, consensus_position, computed_at")
      .in("monitor_id", validMonitorIds)
      .order("computed_at", { ascending: false });

    // Build a map: monitorId -> most recent consensus_position
    const prevConsensusMap = new Map<string, number | null>();
    for (const row of prevConsensusData || []) {
      // Only keep the first (most recent) entry per monitor_id
      if (!prevConsensusMap.has(row.monitor_id)) {
        prevConsensusMap.set(row.monitor_id, row.consensus_position);
      }
    }

    // --- Loop: SERP API calls per monitor (cannot be batched) + collect DB writes ---
    const allResults: any[] = [];
    const allRankingInserts: any[] = [];
    const allConsensusInserts: any[] = [];
    const monitorUpdateIds: string[] = [];
    const alertChecks: { monitorId: string; newPosition: number | null; previousPosition: number | null }[] = [];

    for (const mId of validMonitorIds) {
      const monitor = monitorMap.get(mId)!;
      const previousPosition = prevConsensusMap.get(mId) ?? null;

      const datacenterPromises = DATACENTER_CONFIGS.map(dc =>
        querySerpApi(monitor.keyword, monitor.device, dc, monitor.canonical_url, serpApiKey!)
      );
      const results = await Promise.all(datacenterPromises);

      const positions = results.map(r => r.position);
      const consensus = computeConsensus(positions);

      // Collect ranking inserts (will be batch-written after the loop)
      for (const r of results) {
        allRankingInserts.push({
          monitor_id: mId,
          position: r.position,
          datacenter: r.datacenter,
          url_found: r.urlFound,
          raw_data: r.rawData,
        });
      }

      // Collect consensus insert
      allConsensusInserts.push({
        monitor_id: mId,
        consensus_position: consensus.position,
        confidence: consensus.confidence,
        variance: consensus.variance,
        datacenter_count: results.length,
        details: { results: results.map(r => ({ dc: r.datacenter, pos: r.position })), method: consensus.method },
      });

      // Collect monitor ID for last_check_at update
      monitorUpdateIds.push(mId);

      // Collect alert check info (will be run in parallel after the loop)
      alertChecks.push({ monitorId: mId, newPosition: consensus.position, previousPosition });

      allResults.push({
        monitorId: mId,
        keyword: monitor.keyword,
        consensus,
        datacenterCount: results.length,
      });
    }

    // --- Batch-write all DB operations AFTER the loop ---
    const now = new Date().toISOString();

    const batchPromises: Promise<void>[] = [];

    if (allRankingInserts.length > 0) {
      batchPromises.push(
        adminClient.from("rankings").insert(allRankingInserts).then(({ error }) => {
          if (error) console.error("Failed to batch-insert rankings:", error.message);
        })
      );
    }

    if (allConsensusInserts.length > 0) {
      batchPromises.push(
        adminClient.from("consensus_positions").insert(allConsensusInserts).then(({ error }) => {
          if (error) console.error("Failed to batch-insert consensus:", error.message);
        })
      );
    }

    if (monitorUpdateIds.length > 0) {
      batchPromises.push(
        adminClient
          .from("monitors")
          .update({ last_check_at: now })
          .in("id", monitorUpdateIds)
          .then(({ error }) => {
            if (error) console.error("Failed to batch-update monitors:", error.message);
          })
      );
    }

    // Run all batch writes in parallel
    await Promise.all(batchPromises);

    // Mark any pending instant_checks as completed for processed monitors
    if (!isScheduledJob && validMonitorIds.length > 0) {
      await adminClient
        .from("instant_checks")
        .update({ status: 'completed', completed_at: now, started_at: now })
        .in("monitor_id", validMonitorIds)
        .in("status", ['pending', 'running']);
    }

    // --- Run alert checks in parallel AFTER the loop ---
    await Promise.all(
      alertChecks.map(({ monitorId, newPosition, previousPosition }) =>
        checkForAlerts(adminClient, monitorId, newPosition, previousPosition)
      )
    );

    return new Response(
      JSON.stringify({
        success: true,
        results: allResults,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("SERP check error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
