/*
  # Enable extensions for background job support

  1. Extensions
    - Enable pg_net for HTTP requests from database functions

  2. Note
    - pg_cron scheduling is configured via Supabase dashboard
    - Or use external scheduler (cron, AWS EventBridge, etc.)
    - Edge function scheduled-checker handles the actual work
*/

CREATE EXTENSION IF NOT EXISTS pg_net;