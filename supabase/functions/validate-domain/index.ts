import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") || "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const BLOCKED_PATTERNS = [
  /^localhost$/i,
  /^127\.\d+\.\d+\.\d+$/,
  /^10\.\d+\.\d+\.\d+$/,
  /^172\.(1[6-9]|2\d|3[01])\.\d+\.\d+$/,
  /^192\.168\.\d+\.\d+$/,
  /^169\.254\.\d+\.\d+$/,
  /^0\.0\.0\.0$/,
  /^\[?::1\]?$/,
  /^\[?::ffff:127\./i,
  /^\[?fe80:/i,
  /^metadata\.google\.internal$/i,
  /^fc00:/i,
  /\.internal$/i,
  /\.local$/i,
  /\.supabase\./i,
];

function isBlockedDomain(domain: string): boolean {
  return BLOCKED_PATTERNS.some(pattern => pattern.test(domain));
}

const BLOCKED_IP_PATTERNS = [
  /^127\.\d+\.\d+\.\d+$/,
  /^10\.\d+\.\d+\.\d+$/,
  /^172\.(1[6-9]|2\d|3[01])\.\d+\.\d+$/,
  /^192\.168\.\d+\.\d+$/,
  /^169\.254\.\d+\.\d+$/,
  /^0\.0\.0\.0$/,
  /^::1$/,
  /^fc00:/i,
  /^fe80:/i,
  /^fd[0-9a-f]{2}:/i,
  /^100\.(6[4-9]|[7-9]\d|1[0-2][0-7])\.\d+\.\d+$/,
];

function isBlockedIP(ip: string): boolean {
  return BLOCKED_IP_PATTERNS.some(pattern => pattern.test(ip));
}

async function checkResolvedIPs(domain: string): Promise<boolean> {
  try {
    const response = await fetch(
      `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=A`,
      { signal: AbortSignal.timeout(3000) }
    );
    const data = await response.json();
    if (data.Answer) {
      for (const answer of data.Answer) {
        if (answer.type === 1 && isBlockedIP(answer.data)) {
          return false;
        }
      }
    }
    return true;
  } catch {
    return true;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  // Env var validation
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(
      JSON.stringify({ valid: false, error: "Service unavailable" }),
      { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    // Authentication check
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace("Bearer ", "")
    );

    if (authError || !user) {
      return new Response(
        JSON.stringify({ valid: false, error: "Invalid authorization" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ valid: false, error: "Invalid JSON body" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    const { domain } = body;

    if (!domain || typeof domain !== 'string' || domain.length > 253) {
      return new Response(
        JSON.stringify({ valid: false, error: "Domain is required and must be a valid string" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let cleanDomain = domain.trim().toLowerCase();
    cleanDomain = cleanDomain.replace(/^(https?:\/\/)?/, "");
    cleanDomain = cleanDomain.replace(/\/.*$/, "");
    cleanDomain = cleanDomain.replace(/:\d+$/, "");

    if (isBlockedDomain(cleanDomain)) {
      return new Response(
        JSON.stringify({ valid: false, domain: cleanDomain, error: "This domain is not allowed" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const ipSafe = await checkResolvedIPs(cleanDomain);
    if (!ipSafe) {
      return new Response(
        JSON.stringify({ valid: false, domain: cleanDomain, error: "This domain resolves to a blocked address" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const urlToCheck = `https://${cleanDomain}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    try {
      const response = await fetch(urlToCheck, {
        method: "HEAD",
        signal: controller.signal,
        redirect: "manual",
      });

      clearTimeout(timeoutId);

      return new Response(
        JSON.stringify({
          valid: true,
          domain: cleanDomain,
          status: response.status,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    } catch {
      clearTimeout(timeoutId);

      const httpController = new AbortController();
      const httpTimeoutId = setTimeout(() => httpController.abort(), 5000);

      try {
        const httpResponse = await fetch(`http://${cleanDomain}`, {
          method: "HEAD",
          signal: httpController.signal,
          redirect: "manual",
        });

        clearTimeout(httpTimeoutId);

        return new Response(
          JSON.stringify({
            valid: true,
            domain: cleanDomain,
            status: httpResponse.status,
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      } catch {
        clearTimeout(httpTimeoutId);

        return new Response(
          JSON.stringify({
            valid: false,
            domain: cleanDomain,
            error: "This domain does not exist or is unreachable",
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }
  } catch (error) {
    console.error("validate-domain error:", error);
    return new Response(
      JSON.stringify({
        valid: false,
        error: "An unexpected error occurred",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
