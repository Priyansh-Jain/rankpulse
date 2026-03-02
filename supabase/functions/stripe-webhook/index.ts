import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import Stripe from "npm:stripe@14";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") || "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey, Stripe-Signature",
};

// Module-level Supabase client — reused across requests
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, serviceRoleKey);

async function insertAlertIfNew(supabase: any, alert: {
  user_id: string;
  alert_type: string;
  title: string;
  message: string;
  data?: Record<string, unknown>;
}) {
  const { data: existing } = await supabase
    .from("alerts")
    .select("id")
    .eq("user_id", alert.user_id)
    .eq("alert_type", alert.alert_type)
    .eq("title", alert.title)
    .gte("created_at", new Date(Date.now() - 300000).toISOString())
    .limit(1)
    .maybeSingle();

  if (!existing) {
    try {
      const { error } = await supabase.from("alerts").insert(alert);
      if (error) {
        console.error("Failed to insert alert:", error.message);
      }
    } catch (err) {
      console.error("Exception inserting alert:", err);
    }
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");

    if (!stripeSecretKey || !webhookSecret) {
      return new Response(
        JSON.stringify({ error: "Stripe is not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const stripe = new Stripe(stripeSecretKey, { apiVersion: "2023-10-16" });

    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    if (!signature) {
      return new Response(
        JSON.stringify({ error: "Missing stripe-signature header" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      console.error("Webhook signature verification failed:", err);
      return new Response(
        JSON.stringify({ error: "Invalid signature" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Processing webhook event:", event.type);

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const subscriptionId = session.subscription as string;
        const customerId = session.customer as string;

        let userId: string | undefined;
        let planName: string | undefined;

        if (subscriptionId) {
          const subscription = await stripe.subscriptions.retrieve(subscriptionId);
          userId = subscription.metadata?.supabase_user_id;
          planName = subscription.metadata?.plan_name;

          // Fallback: resolve plan from Stripe price ID
          if (!planName && subscription.items?.data?.[0]?.price?.id) {
            const { data: planLookup } = await supabase
              .from("subscription_plans")
              .select("name")
              .eq("stripe_price_id", subscription.items.data[0].price.id)
              .maybeSingle();
            planName = planLookup?.name;
          }
        }

        if (!userId) {
          const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("id")
            .eq("stripe_customer_id", customerId)
            .maybeSingle();

          if (profileError) {
            console.error("checkout.session.completed: profile lookup failed:", profileError.message);
          } else if (profile) {
            userId = profile.id;
          }
        }

        if (userId && subscriptionId) {
          await handleSubscriptionCreated(supabase, stripe, userId, subscriptionId, customerId, planName || "pro");
        } else if (userId) {
          console.warn("checkout.session.completed: No subscription ID for user:", userId, "customer:", customerId);
        } else {
          console.warn("checkout.session.completed: Could not determine userId for customer:", customerId);
        }
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpdate(supabase, subscription);
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionCanceled(supabase, subscription);
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        await handlePaymentFailed(supabase, invoice);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return new Response(
      JSON.stringify({ received: true }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Webhook error:", error);
    // Return 200 to prevent Stripe from retrying permanently-failed events.
    // The error is logged above for debugging.
    return new Response(
      JSON.stringify({ received: true, error: "Handler failed but acknowledged" }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

async function handleSubscriptionCreated(
  supabase: any,
  stripe: Stripe,
  userId: string,
  subscriptionId: string,
  customerId: string,
  planName: string
) {
  // Retrieve the full subscription from Stripe for accurate period dates
  const sub = await stripe.subscriptions.retrieve(subscriptionId);

  const { error: upsertError } = await supabase.from("subscriptions").upsert({
    user_id: userId,
    stripe_subscription_id: subscriptionId,
    stripe_customer_id: customerId,
    plan_name: planName || "pro",
    status: "active",
    current_period_start: new Date(sub.current_period_start * 1000).toISOString(),
    current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
    cancel_at_period_end: sub.cancel_at_period_end,
  }, { onConflict: "stripe_subscription_id" });

  if (upsertError) {
    console.error("handleSubscriptionCreated: subscription upsert failed:", upsertError.message);
    return;
  }

  const { data: plan } = await supabase
    .from("subscription_plans")
    .select("keyword_limit")
    .eq("name", planName || "pro")
    .maybeSingle();

  if (plan) {
    await supabase
      .from("profiles")
      .update({
        plan: planName || "pro",
        keyword_limit: plan.keyword_limit
      })
      .eq("id", userId);
  }

  await insertAlertIfNew(supabase, {
    user_id: userId,
    alert_type: "system",
    title: "Subscription activated",
    message: `Your ${planName || "Pro"} subscription is now active. Enjoy your upgraded limits!`,
    data: { plan_name: planName, subscription_id: subscriptionId },
  });
}

async function handleSubscriptionUpdate(supabase: any, subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;
  let planName = subscription.metadata?.plan_name;

  // Fallback: resolve plan from Stripe price ID
  if (!planName && subscription.items?.data?.[0]?.price?.id) {
    const { data: planLookup } = await supabase
      .from("subscription_plans")
      .select("name")
      .eq("stripe_price_id", subscription.items.data[0].price.id)
      .maybeSingle();
    planName = planLookup?.name;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();

  if (profileError) {
    console.error("handleSubscriptionUpdate: profile lookup failed:", profileError.message);
    return;
  }
  if (!profile) return;

  // Map Stripe statuses to our DB-allowed values
  const VALID_STATUSES = ['active', 'canceled', 'past_due', 'trialing', 'incomplete'];
  const STATUS_MAP: Record<string, string> = {
    'incomplete_expired': 'canceled',
    'unpaid': 'past_due',
    'paused': 'canceled',
  };
  const safeStatus = STATUS_MAP[subscription.status] ||
    (VALID_STATUSES.includes(subscription.status) ? subscription.status : 'active');

  const { error: updateUpsertError } = await supabase.from("subscriptions").upsert({
    user_id: profile.id,
    stripe_subscription_id: subscription.id,
    stripe_customer_id: customerId,
    plan_name: planName || "pro",
    status: safeStatus,
    current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
    current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
    cancel_at_period_end: subscription.cancel_at_period_end,
  }, { onConflict: "stripe_subscription_id" });

  if (updateUpsertError) {
    console.error("handleSubscriptionUpdate: subscription upsert failed:", updateUpsertError.message);
    return;
  }

  if (planName && subscription.status === "active") {
    const { data: plan } = await supabase
      .from("subscription_plans")
      .select("keyword_limit")
      .eq("name", planName)
      .maybeSingle();

    if (plan) {
      await supabase
        .from("profiles")
        .update({ plan: planName, keyword_limit: plan.keyword_limit })
        .eq("id", profile.id);
    }
  }
}

async function handleSubscriptionCanceled(supabase: any, subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();

  if (profileError) {
    console.error("handleSubscriptionCanceled: profile lookup failed:", profileError.message);
    return;
  }
  if (!profile) return;

  await supabase.from("subscriptions").update({
    status: "canceled",
    canceled_at: subscription.canceled_at
      ? new Date(subscription.canceled_at * 1000).toISOString()
      : new Date().toISOString(),
  }).eq("stripe_subscription_id", subscription.id);

  // Look up free plan keyword limit from subscription_plans instead of hardcoding
  const { data: freePlan } = await supabase
    .from("subscription_plans")
    .select("keyword_limit")
    .eq("name", "free")
    .maybeSingle();
  const freeKeywordLimit = freePlan?.keyword_limit ?? 10;

  await supabase
    .from("profiles")
    .update({ plan: "free", keyword_limit: freeKeywordLimit })
    .eq("id", profile.id);

  await insertAlertIfNew(supabase, {
    user_id: profile.id,
    alert_type: "system",
    title: "Subscription canceled",
    message: "Your subscription has been canceled. You have been moved to the free plan.",
    data: { subscription_id: subscription.id },
  });
}

async function handlePaymentFailed(supabase: any, invoice: Stripe.Invoice) {
  const customerId = invoice.customer as string;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();

  if (profileError) {
    console.error("handlePaymentFailed: profile lookup failed:", profileError.message);
    return;
  }
  if (!profile) return;

  await insertAlertIfNew(supabase, {
    user_id: profile.id,
    alert_type: "system",
    title: "Payment failed",
    message: "We were unable to process your payment. Please update your payment method to avoid service interruption.",
    data: { invoice_id: invoice.id },
  });
}
