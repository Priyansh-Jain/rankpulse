import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import Stripe from "npm:stripe@14";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") || "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

// Module-level Supabase client — reused across requests
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, serviceRoleKey);

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");

    if (!stripeSecretKey) {
      return new Response(
        JSON.stringify({ error: "Stripe is not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const stripe = new Stripe(stripeSecretKey, { apiVersion: "2023-10-16" });

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing authorization" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace("Bearer ", "")
    );

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid authorization" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }
    const { planName, successUrl, cancelUrl, action } = body;

    // Validate redirect URLs to prevent open redirects
    // Never fall back to request Origin header as it's attacker-controlled
    const allowedOrigin = Deno.env.get("SITE_URL") || "";
    if (!allowedOrigin) {
      return new Response(
        JSON.stringify({ error: "Server misconfigured: SITE_URL not set" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    for (const redirectUrl of [successUrl, cancelUrl]) {
      if (redirectUrl) {
        try {
          const parsed = new URL(redirectUrl);
          const allowed = new URL(allowedOrigin);
          if (parsed.origin !== allowed.origin) {
            return new Response(
              JSON.stringify({ error: "Invalid redirect URL: must be same origin" }),
              { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          }
        } catch {
          return new Response(
            JSON.stringify({ error: "Invalid redirect URL format" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("stripe_customer_id, email")
      .eq("id", user.id)
      .maybeSingle();

    // --- Stripe Customer Portal (manage/cancel subscription) ---
    if (action === "portal") {
      if (!profile?.stripe_customer_id) {
        return new Response(
          JSON.stringify({ error: "No active subscription to manage" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const portalSession = await stripe.billingPortal.sessions.create({
        customer: profile.stripe_customer_id,
        return_url: successUrl || `${allowedOrigin}/app/billing`,
      });

      return new Response(
        JSON.stringify({ url: portalSession.url }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // --- Checkout Session (upgrade to paid plan) ---
    if (!planName || typeof planName !== 'string' || planName.trim().length === 0 || planName.length > 50) {
      return new Response(
        JSON.stringify({ error: "Missing or invalid plan name" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let customerId = profile?.stripe_customer_id;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: profile?.email || user.email,
        metadata: {
          supabase_user_id: user.id,
        },
      });
      customerId = customer.id;

      const { error: profileUpdateError } = await supabase
        .from("profiles")
        .update({ stripe_customer_id: customerId })
        .eq("id", user.id);
      if (profileUpdateError) {
        console.error("Failed to link Stripe customer to profile:", profileUpdateError.message);
      }
    }

    const { data: plan } = await supabase
      .from("subscription_plans")
      .select("stripe_price_id, price_monthly")
      .eq("name", planName)
      .maybeSingle();

    // Use pre-created Stripe Price if available, otherwise create ad-hoc price_data
    const stripePriceId = plan?.stripe_price_id;
    const priceMonthlyCents = plan?.price_monthly;

    if (!stripePriceId && (!priceMonthlyCents || priceMonthlyCents <= 0)) {
      return new Response(JSON.stringify({ error: "Invalid plan" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const lineItems = stripePriceId
      ? [{ price: stripePriceId, quantity: 1 }]
      : [{
          price_data: {
            currency: "usd",
            unit_amount: priceMonthlyCents,
            recurring: { interval: "month" as const },
            product_data: {
              name: `RankPulse ${planName.charAt(0).toUpperCase() + planName.slice(1)}`,
            },
          },
          quantity: 1,
        }];

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: lineItems,
      success_url: successUrl || `${allowedOrigin}/app/billing?checkout=success`,
      cancel_url: cancelUrl || `${allowedOrigin}/app/billing?checkout=canceled`,
      subscription_data: {
        metadata: {
          supabase_user_id: user.id,
          plan_name: planName,
        },
      },
    });

    return new Response(
      JSON.stringify({ sessionId: session.id, url: session.url }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Checkout error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to create checkout session" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
