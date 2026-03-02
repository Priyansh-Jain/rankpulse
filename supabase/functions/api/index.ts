import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") || "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, serviceRoleKey);

async function hashKey(key: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(key);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

async function validateApiKey(supabase: any, apiKey: string) {
  if (!apiKey || !apiKey.startsWith("sk_live_")) {
    return null;
  }

  const keyHash = await hashKey(apiKey);
  const keyPrefix = apiKey.substring(0, 12);

  const { data: keyData } = await supabase
    .from("api_keys")
    .select("*, profiles!inner(*)")
    .eq("key_hash", keyHash)
    .eq("key_prefix", keyPrefix)
    .eq("is_active", true)
    .maybeSingle();

  if (keyData) {
    if (keyData.expires_at && new Date(keyData.expires_at) < new Date()) {
      return null;
    }
    await supabase
      .from("api_keys")
      .update({ last_used_at: new Date().toISOString() })
      .eq("id", keyData.id);
  }

  return keyData;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const path = url.pathname.replace(/^\/api/, "");

    const authHeader = req.headers.get("Authorization");
    const apiKey = authHeader?.replace("Bearer ", "");

    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "Missing API key" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const keyData = await validateApiKey(supabase, apiKey);
    if (!keyData) {
      return new Response(
        JSON.stringify({ error: "Invalid API key" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = keyData.user_id;
    const scopes = Array.isArray(keyData.scopes) ? keyData.scopes : [];

    // Rate limiting
    const rateLimit = keyData.rate_limit || 120;
    const now = new Date();
    const resetAt = keyData.rate_limit_reset_at ? new Date(keyData.rate_limit_reset_at) : null;
    let requestCount = keyData.request_count || 0;

    if (!resetAt || now > resetAt) {
      // Window expired, reset counter
      requestCount = 1;
      await supabase
        .from("api_keys")
        .update({
          request_count: 1,
          rate_limit_reset_at: new Date(now.getTime() + 60000).toISOString(),
        })
        .eq("id", keyData.id);
    } else {
      requestCount += 1;
      if (requestCount > rateLimit) {
        return new Response(
          JSON.stringify({
            error: "Rate limit exceeded",
            retry_after: Math.ceil((resetAt.getTime() - now.getTime()) / 1000),
          }),
          {
            status: 429,
            headers: {
              ...corsHeaders,
              "Content-Type": "application/json",
              "Retry-After": String(Math.ceil((resetAt.getTime() - now.getTime()) / 1000)),
            },
          }
        );
      }
      await supabase
        .from("api_keys")
        .update({ request_count: requestCount })
        .eq("id", keyData.id);
    }

    // Return 405 for unsupported methods on valid paths
    if (path === "/v1/projects" || path === "/v1/projects/" ||
        path === "/v1/monitors" || path === "/v1/monitors/" ||
        path.match(/^\/v1\/monitors\/[^/]+\/rankings$/)) {
      if (req.method !== "GET") {
        return new Response(
          JSON.stringify({ error: "Method not allowed" }),
          { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json", "Allow": "GET" } }
        );
      }
    }

    if (path === "/v1/projects" || path === "/v1/projects/") {
      if (req.method === "GET") {
        if (!scopes.includes("read")) {
          return new Response(
            JSON.stringify({ error: "Insufficient permissions" }),
            { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const { data: projects } = await supabase
          .from("projects")
          .select("hid, name, domain, created_at")
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

        return new Response(
          JSON.stringify({ projects: projects || [] }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    if (path === "/v1/monitors" || path === "/v1/monitors/") {
      if (req.method === "GET") {
        if (!scopes.includes("read")) {
          return new Response(
            JSON.stringify({ error: "Insufficient permissions" }),
            { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const { data: monitors } = await supabase
          .from("monitors")
          .select("hid, keyword, canonical_url, device, locale, created_at, projects!inner(hid, name, user_id)")
          .eq("projects.user_id", userId)
          .order("created_at", { ascending: false });

        return new Response(
          JSON.stringify({ monitors: monitors || [] }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    const monitorMatch = path.match(/\/v1\/monitors\/([^/]+)\/rankings/);
    if (monitorMatch) {
      const monitorHid = monitorMatch[1];

      if (!scopes.includes("read")) {
        return new Response(
          JSON.stringify({ error: "Insufficient permissions" }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const { data: monitor } = await supabase
        .from("monitors")
        .select("id, projects!inner(user_id)")
        .eq("hid", monitorHid)
        .maybeSingle();

      if (!monitor || monitor.projects.user_id !== userId) {
        return new Response(
          JSON.stringify({ error: "Monitor not found" }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Validate days parameter
      const daysParam = url.searchParams.get("days");
      let days = 30;
      if (daysParam) {
        days = parseInt(daysParam);
        if (isNaN(days) || days < 1 || days > 365) {
          return new Response(
            JSON.stringify({ error: "days must be between 1 and 365" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }

      const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

      const { data: rankings } = await supabase
        .from("rankings")
        .select("position, datacenter, checked_at")
        .eq("monitor_id", monitor.id)
        .gte("checked_at", since)
        .order("checked_at", { ascending: false })
        .limit(10000);

      return new Response(
        JSON.stringify({ rankings: rankings || [] }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({
        error: "Not found",
        availableEndpoints: [
          "GET /v1/projects",
          "GET /v1/monitors",
          "GET /v1/monitors/:hid/rankings"
        ]
      }),
      { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("API error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
