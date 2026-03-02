import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") || "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Client-Info, Apikey",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const adminClient = createClient(supabaseUrl, serviceRoleKey);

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

interface SerpApiSearchResult {
  position: number;
  title: string;
  link: string;
  displayed_link: string;
  snippet: string;
  cached_page_link?: string;
}

interface SerpApiResponse {
  search_metadata: { id: string; status: string };
  search_information?: { total_results?: number };
  organic_results?: SerpApiSearchResult[];
  error?: string;
}

async function checkUrlIndexation(
  url: string,
  apiKey: string
): Promise<{
  isIndexed: boolean;
  cachedLink: string | null;
  statusReason: string | null;
  error: string | null;
}> {
  const params = new URLSearchParams({
    engine: "google",
    q: `site:${url}`,
    num: "10",
    api_key: apiKey,
  });

  try {
    const response = await fetch(
      `https://serpapi.com/search?${params.toString()}`
    );
    const data: SerpApiResponse = await response.json();

    if (data.error) {
      console.error(`SerpAPI error for ${url}:`, data.error);
      return {
        isIndexed: false,
        cachedLink: null,
        statusReason: null,
        error: data.error,
      };
    }

    const totalResults = data.search_information?.total_results ?? 0;
    const organicResults = data.organic_results || [];

    if (totalResults === 0 && organicResults.length === 0) {
      return {
        isIndexed: false,
        cachedLink: null,
        statusReason: "URL not found in Google index",
        error: null,
      };
    }

    // Check if the exact URL (or its canonical) appears in results
    let normalizedTarget: string;
    try {
      const parsed = new URL(url.startsWith("http") ? url : `https://${url}`);
      normalizedTarget =
        parsed.hostname.replace(/^www\./, "").toLowerCase() +
        parsed.pathname.replace(/\/$/, "");
    } catch {
      normalizedTarget = url.toLowerCase();
    }

    let cachedLink: string | null = null;
    let foundExactMatch = false;

    for (const result of organicResults) {
      try {
        const parsed = new URL(result.link);
        const normalizedResult =
          parsed.hostname.replace(/^www\./, "").toLowerCase() +
          parsed.pathname.replace(/\/$/, "");
        if (normalizedResult === normalizedTarget) {
          foundExactMatch = true;
          cachedLink = result.cached_page_link || null;
          break;
        }
      } catch {
        // skip malformed
      }
    }

    // If site: search returned results, the domain is indexed.
    // Even without exact match, if there are results the URL's domain is indexed.
    // We report exact match vs domain-level match differently.
    if (foundExactMatch) {
      return {
        isIndexed: true,
        cachedLink,
        statusReason: null,
        error: null,
      };
    }

    if (organicResults.length > 0) {
      // site: returned pages from the domain, but not this specific URL
      return {
        isIndexed: false,
        cachedLink: null,
        statusReason:
          "Domain is indexed but this specific URL was not found",
        error: null,
      };
    }

    return {
      isIndexed: false,
      cachedLink: null,
      statusReason: "URL not found in Google index",
      error: null,
    };
  } catch (err) {
    console.error(`Fetch error for ${url}:`, err);
    return {
      isIndexed: false,
      cachedLink: null,
      statusReason: null,
      error: "fetch_failed",
    };
  }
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
    if (
      schedulerSecret &&
      expectedSecret &&
      timingSafeEqual(schedulerSecret, expectedSecret)
    ) {
      isScheduledJob = true;
    } else if (authHeader) {
      const {
        data: { user },
        error: authError,
      } = await adminClient.auth.getUser(authHeader.replace("Bearer ", ""));
      if (authError || !user) {
        return new Response(
          JSON.stringify({ error: "Invalid authorization" }),
          {
            status: 401,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      userId = user.id;
    } else {
      return new Response(
        JSON.stringify({ error: "Missing authorization" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const serpApiKey = Deno.env.get("SERPAPI_KEY");
    if (!serpApiKey) {
      return new Response(
        JSON.stringify({ error: "SERP API not configured" }),
        {
          status: 503,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { urlId, urlIds } = body;
    const idsToProcess: string[] = urlIds || (urlId ? [urlId] : []);

    if (idsToProcess.length === 0) {
      return new Response(
        JSON.stringify({ error: "Missing urlId or urlIds" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Cap batch size to avoid excessive API usage
    const MAX_BATCH = 25;
    const limitedIds = idsToProcess.slice(0, MAX_BATCH);

    // Use adminClient for the fetch — user ownership is already verified above
    const { data: urlRows, error: fetchError } = await adminClient
      .from("indexed_urls")
      .select(
        "id, url, canonical_url, project_id, projects!inner(id, user_id)"
      )
      .in("id", limitedIds);

    if (fetchError) {
      console.error("Failed to fetch URLs:", fetchError.message);
      return new Response(
        JSON.stringify({ error: "Failed to fetch URLs" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Filter to only user's URLs (if not scheduled)
    const validUrls = (urlRows || []).filter(
      (u: any) => isScheduledJob || u.projects.user_id === userId
    );

    if (validUrls.length === 0) {
      return new Response(
        JSON.stringify({ error: "No valid URLs to check" }),
        {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const results: any[] = [];
    const now = new Date().toISOString();

    // Process URLs sequentially to avoid hammering SerpAPI
    for (const urlRow of validUrls as any[]) {
      if (!urlRow.canonical_url) {
        console.warn(`Skipping URL row ${urlRow.id}: canonical_url is null`);
        continue;
      }
      const checkResult = await checkUrlIndexation(
        urlRow.canonical_url,
        serpApiKey
      );

      const updateData: Record<string, unknown> = {
        last_checked_at: now,
      };

      if (checkResult.error) {
        updateData.status = "error";
        updateData.status_reason = checkResult.error;
      } else if (checkResult.isIndexed) {
        updateData.status = "indexed";
        updateData.is_indexed = true;
        updateData.status_reason = null;
        updateData.cached_link = checkResult.cachedLink;
        updateData.last_seen_at = now;
        // Set first_seen_at only if not already set
      } else {
        updateData.status = "not_indexed";
        updateData.is_indexed = false;
        updateData.status_reason = checkResult.statusReason;
        updateData.cached_link = null;
      }

      const { error: updateError } = await adminClient
        .from("indexed_urls")
        .update(updateData)
        .eq("id", urlRow.id);

      if (updateError) {
        console.error(
          `Failed to update URL ${urlRow.id}:`,
          updateError.message
        );
      }

      // If newly indexed and first_seen_at is null, set it
      if (checkResult.isIndexed) {
        await adminClient
          .from("indexed_urls")
          .update({ first_seen_at: now })
          .eq("id", urlRow.id)
          .is("first_seen_at", null);
      }

      results.push({
        id: urlRow.id,
        url: urlRow.canonical_url,
        status: updateData.status,
        statusReason: updateData.status_reason || null,
        cachedLink: checkResult.cachedLink,
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        checked: results.length,
        results,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Indexing check error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
