import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") || "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const KNOWN_DISPOSABLE_DOMAINS = new Set([
  '10minutemail.com', '10minutemail.net', '10minmail.com', 'guerrillamail.com',
  'guerrillamail.org', 'guerrillamail.net', 'guerrillamail.biz', 'guerrillamail.de',
  'sharklasers.com', 'grr.la', 'spam4.me', 'pokemail.net', 'tempmail.com',
  'temp-mail.org', 'mailinator.com', 'mailinator.net', 'maildrop.cc', 'yopmail.com',
  'yopmail.fr', 'yopmail.net', 'throwaway.email', 'throwawaymail.com', 'getnada.com',
  'nada.email', 'tempail.com', 'discard.email', 'discardmail.com', 'fakeinbox.com',
  'trashmail.com', 'trashmail.net', 'mailnesia.com', 'mohmal.com', 'tempmailo.com',
  'emailondeck.com', 'burnermail.io', 'mailsac.com', 'naprb.com', 'getairmail.com',
  'dropmail.me', 'minutemail.com', 'tempr.email', 'fakemailgenerator.com',
  'tempinbox.com', 'tempmailaddress.com', 'emailfake.com', 'crazymailing.com'
]);

const SUSPICIOUS_PATTERNS = [
  /^temp/i, /temp$/i, /^fake/i, /fake$/i, /^trash/i, /trash$/i,
  /^junk/i, /junk$/i, /^spam/i, /spam$/i, /^disposable/i,
  /^throwaway/i, /^burner/i, /^10min/i, /minute.*mail/i,
  /mail.*temp/i, /guerrilla/i, /mailinator/i, /^anon/i
];

const TRUSTED_PROVIDERS = new Set([
  'gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com', 'live.com',
  'msn.com', 'yahoo.com', 'yahoo.co.uk', 'yahoo.fr', 'yahoo.de',
  'icloud.com', 'me.com', 'mac.com', 'aol.com', 'protonmail.com',
  'proton.me', 'zoho.com', 'fastmail.com', 'tutanota.com', 'gmx.com',
  'gmx.net', 'mail.com', 'yandex.com', 'yandex.ru'
]);

async function checkMXRecords(domain: string): Promise<boolean> {
  try {
    const response = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`);
    const data = await response.json();
    return data.Answer && data.Answer.length > 0;
  } catch {
    return false;
  }
}

async function checkDisposableAPI(domain: string): Promise<{ disposable: boolean; source: string }> {
  try {
    const response = await fetch(
      `https://open.kickbox.com/v1/disposable/${domain}`,
      { signal: AbortSignal.timeout(3000) }
    );

    if (response.ok) {
      const data = await response.json();
      return { disposable: data.disposable === true, source: 'kickbox' };
    }
  } catch {
    // API failed, continue with other checks
  }

  try {
    const response = await fetch(
      `https://disposable.debounce.io/?email=test@${domain}`,
      { signal: AbortSignal.timeout(3000) }
    );

    if (response.ok) {
      const data = await response.json();
      return { disposable: data.disposable === 'true' || data.disposable === true, source: 'debounce' };
    }
  } catch {
    // API failed
  }

  return { disposable: false, source: 'none' };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    // Authentication check
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Authentication required" }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");

    if (!supabaseUrl || !supabaseAnonKey) {
      return new Response(
        JSON.stringify({ valid: false, reason: 'Service unavailable' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid authentication" }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ valid: false, reason: 'Invalid JSON body' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    const { email } = body;

    if (!email || typeof email !== 'string') {
      return new Response(
        JSON.stringify({ valid: false, reason: 'Invalid email format' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate email has exactly one @ symbol to prevent bypass
    const atParts = email.split('@');
    if (atParts.length !== 2) {
      return new Response(
        JSON.stringify({ valid: false, reason: 'Invalid email format' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    const domain = atParts[1]?.toLowerCase();

    if (!domain) {
      return new Response(
        JSON.stringify({ valid: false, reason: 'Invalid email format' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (TRUSTED_PROVIDERS.has(domain)) {
      return new Response(
        JSON.stringify({ valid: true, reason: 'trusted_provider' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (KNOWN_DISPOSABLE_DOMAINS.has(domain)) {
      return new Response(
        JSON.stringify({ valid: false, reason: 'known_disposable', domain }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    for (const pattern of SUSPICIOUS_PATTERNS) {
      if (pattern.test(domain)) {
        return new Response(
          JSON.stringify({ valid: false, reason: 'suspicious_pattern', domain }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    const [hasMX, apiCheck] = await Promise.all([
      checkMXRecords(domain),
      checkDisposableAPI(domain)
    ]);

    if (!hasMX) {
      return new Response(
        JSON.stringify({ valid: false, reason: 'no_mx_records', domain }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (apiCheck.disposable) {
      return new Response(
        JSON.stringify({ valid: false, reason: 'api_flagged_disposable', source: apiCheck.source, domain }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ valid: true, reason: 'passed_all_checks', domain }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error("validate-email error:", error);
    return new Response(
      JSON.stringify({ valid: false, reason: 'validation_error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
