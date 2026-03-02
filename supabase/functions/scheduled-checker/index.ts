import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") || "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

// Module-level Supabase client — reused across requests
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, serviceRoleKey);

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

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  let jobLogId: string | null = null;

  try {
    const schedulerSecret = req.headers.get("X-Scheduler-Secret");
    const expectedSecret = Deno.env.get("SCHEDULER_SECRET");

    if (!expectedSecret || !schedulerSecret || !timingSafeEqual(schedulerSecret, expectedSecret)) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: config } = await supabase
      .from("scheduler_config")
      .select("config_key, config_value")
      .in("config_key", ["scheduler_enabled", "check_batch_size"]);

    const configMap = Object.fromEntries((config || []).map(c => [c.config_key, c.config_value]));

    if (configMap.scheduler_enabled === "false") {
      return new Response(
        JSON.stringify({ message: "Scheduler is disabled" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const batchSize = Math.min(parseInt(configMap.check_batch_size || "50") || 50, 100);

    jobLogId = crypto.randomUUID();
    await supabase.from("scheduled_job_logs").insert({
      id: jobLogId,
      job_type: "daily_serp_check",
      status: "started",
      started_at: new Date().toISOString(),
    });

    const { data: monitors, error: monitorsError } = await supabase
      .rpc("get_monitors_due_for_check", { batch_size: batchSize });

    if (monitorsError) {
      await supabase.from("scheduled_job_logs").update({
        status: "failed",
        error_message: monitorsError.message,
        completed_at: new Date().toISOString(),
      }).eq("id", jobLogId);

      return new Response(
        JSON.stringify({ error: "Failed to get monitors", details: monitorsError.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!monitors || monitors.length === 0) {
      await supabase.from("scheduled_job_logs").update({
        status: "completed",
        monitors_checked: 0,
        completed_at: new Date().toISOString(),
      }).eq("id", jobLogId);

      return new Response(
        JSON.stringify({ message: "No monitors due for check", monitorsChecked: 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const monitorIds = monitors.map((m: any) => m.monitor_id);

    const serpCheckUrl = `${supabaseUrl}/functions/v1/serp-check`;

    const checkResponse = await fetch(serpCheckUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Scheduler-Secret": expectedSecret!,
      },
      body: JSON.stringify({ monitorIds }),
      signal: AbortSignal.timeout(300000),
    });

    let checkResult;
    try {
      checkResult = await checkResponse.json();
    } catch {
      const textBody = await checkResponse.text().catch(() => "(unreadable)");
      console.error(`serp-check returned non-JSON (status ${checkResponse.status}):`, textBody.slice(0, 500));
      checkResult = { error: `serp-check returned status ${checkResponse.status} with non-JSON body` };
    }

    const actualChecked = checkResponse.ok && checkResult?.results?.length
      ? checkResult.results.length
      : 0;

    await supabase.from("scheduled_job_logs").update({
      status: checkResponse.ok ? "completed" : "failed",
      monitors_checked: actualChecked,
      error_message: checkResponse.ok ? null : JSON.stringify(checkResult),
      completed_at: new Date().toISOString(),
    }).eq("id", jobLogId);

    return new Response(
      JSON.stringify({
        success: checkResponse.ok,
        monitorsChecked: monitorIds.length,
        results: checkResult,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Scheduled checker error:", error);

    // Update job log on catch block failure — reuse module-level client
    if (jobLogId) {
      try {
        await supabase.from("scheduled_job_logs").update({
          status: "failed",
          error_message: error instanceof Error ? error.message : "Unknown error",
          completed_at: new Date().toISOString(),
        }).eq("id", jobLogId);
      } catch (logError) {
        console.error("Failed to update job log on error:", logError);
      }
    }

    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
