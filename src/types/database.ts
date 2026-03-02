export interface Database {
  public: {
    Tables: {
      alerts: {
        Row: {
          id: string;
          user_id: string;
          monitor_id: string | null;
          alert_type: 'rank_dropped' | 'rank_improved' | 'not_indexed' | 'indexed' | 'error' | 'system';
          title: string;
          message: string;
          data: Record<string, unknown> | null;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          monitor_id?: string | null;
          alert_type: 'rank_dropped' | 'rank_improved' | 'not_indexed' | 'indexed' | 'error' | 'system';
          title: string;
          message: string;
          data?: Record<string, unknown> | null;
          is_read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          monitor_id?: string | null;
          alert_type?: 'rank_dropped' | 'rank_improved' | 'not_indexed' | 'indexed' | 'error' | 'system';
          title?: string;
          message?: string;
          data?: Record<string, unknown> | null;
          is_read?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "alerts_monitor_id_fkey";
            columns: ["monitor_id"];
            isOneToOne: false;
            referencedRelation: "monitors";
            referencedColumns: ["id"];
          },
        ];
      };
      alert_settings: {
        Row: {
          id: string;
          monitor_id: string;
          is_enabled: boolean;
          alert_on_drop: boolean;
          alert_on_improvement: boolean;
          threshold: number;
          email_notifications: boolean;
          webhook_url: string | null;
          slack_webhook: string | null;
          discord_webhook: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          monitor_id: string;
          is_enabled?: boolean;
          alert_on_drop?: boolean;
          alert_on_improvement?: boolean;
          threshold?: number;
          email_notifications?: boolean;
          webhook_url?: string | null;
          slack_webhook?: string | null;
          discord_webhook?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          monitor_id?: string;
          is_enabled?: boolean;
          alert_on_drop?: boolean;
          alert_on_improvement?: boolean;
          threshold?: number;
          email_notifications?: boolean;
          webhook_url?: string | null;
          slack_webhook?: string | null;
          discord_webhook?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          hid: string;
          email: string;
          plan: 'free' | 'pro' | 'enterprise';
          keyword_limit: number;
          stripe_customer_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          hid: string;
          email: string;
          plan?: 'free' | 'pro' | 'enterprise';
          keyword_limit?: number;
          stripe_customer_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          hid?: string;
          email?: string;
          plan?: 'free' | 'pro' | 'enterprise';
          keyword_limit?: number;
          stripe_customer_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          id: string;
          hid: string;
          user_id: string;
          name: string;
          domain: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          hid: string;
          user_id: string;
          name: string;
          domain?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          hid?: string;
          user_id?: string;
          name?: string;
          domain?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      monitors: {
        Row: {
          id: string;
          hid: string;
          project_id: string;
          keyword: string;
          canonical_url: string;
          device: 'desktop' | 'mobile';
          locale: string;
          search_engine: string;
          is_active: boolean;
          last_check_at: string | null;
          created_at: string;
          search_volume: number | null;
        };
        Insert: {
          id?: string;
          hid: string;
          project_id: string;
          keyword: string;
          canonical_url: string;
          device?: 'desktop' | 'mobile';
          locale?: string;
          search_engine?: string;
          is_active?: boolean;
          last_check_at?: string | null;
          created_at?: string;
          search_volume?: number | null;
        };
        Update: {
          id?: string;
          hid?: string;
          project_id?: string;
          keyword?: string;
          canonical_url?: string;
          device?: 'desktop' | 'mobile';
          locale?: string;
          search_engine?: string;
          is_active?: boolean;
          last_check_at?: string | null;
          created_at?: string;
          search_volume?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "monitors_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      rankings: {
        Row: {
          id: string;
          monitor_id: string;
          position: number | null;
          datacenter: string;
          url_found: string | null;
          raw_data: Record<string, unknown> | null;
          checked_at: string;
        };
        Insert: {
          id?: string;
          monitor_id: string;
          position?: number | null;
          datacenter?: string;
          url_found?: string | null;
          raw_data?: Record<string, unknown> | null;
          checked_at?: string;
        };
        Update: {
          id?: string;
          monitor_id?: string;
          position?: number | null;
          datacenter?: string;
          url_found?: string | null;
          raw_data?: Record<string, unknown> | null;
          checked_at?: string;
        };
        Relationships: [];
      };
      consensus_positions: {
        Row: {
          id: string;
          monitor_id: string;
          consensus_position: number | null;
          confidence: number | null;
          variance: number | null;
          datacenter_count: number;
          details: Record<string, unknown> | null;
          computed_at: string;
        };
        Insert: {
          id?: string;
          monitor_id: string;
          consensus_position?: number | null;
          confidence?: number | null;
          variance?: number | null;
          datacenter_count?: number;
          details?: Record<string, unknown> | null;
          computed_at?: string;
        };
        Update: {
          id?: string;
          monitor_id?: string;
          consensus_position?: number | null;
          confidence?: number | null;
          variance?: number | null;
          datacenter_count?: number;
          details?: Record<string, unknown> | null;
          computed_at?: string;
        };
        Relationships: [];
      };
      instant_checks: {
        Row: {
          id: string;
          monitor_id: string;
          status: 'pending' | 'running' | 'completed' | 'failed';
          datacenters_requested: number;
          datacenters_completed: number;
          error_message: string | null;
          started_at: string | null;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          monitor_id: string;
          status?: 'pending' | 'running' | 'completed' | 'failed';
          datacenters_requested?: number;
          datacenters_completed?: number;
          error_message?: string | null;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          monitor_id?: string;
          status?: 'pending' | 'running' | 'completed' | 'failed';
          datacenters_requested?: number;
          datacenters_completed?: number;
          error_message?: string | null;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      indexed_urls: {
        Row: {
          id: string;
          project_id: string;
          url: string;
          canonical_url: string;
          is_indexed: boolean;
          first_seen_at: string | null;
          last_seen_at: string | null;
          last_checked_at: string | null;
          status: 'pending' | 'indexed' | 'not_indexed' | 'error' | 'blocked';
          status_reason: string | null;
          cached_link: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          url: string;
          canonical_url: string;
          is_indexed?: boolean;
          first_seen_at?: string | null;
          last_seen_at?: string | null;
          last_checked_at?: string | null;
          status?: 'pending' | 'indexed' | 'not_indexed' | 'error' | 'blocked';
          status_reason?: string | null;
          cached_link?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          url?: string;
          canonical_url?: string;
          is_indexed?: boolean;
          first_seen_at?: string | null;
          last_seen_at?: string | null;
          last_checked_at?: string | null;
          status?: 'pending' | 'indexed' | 'not_indexed' | 'error' | 'blocked';
          status_reason?: string | null;
          cached_link?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "indexed_urls_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      api_keys: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          key_hash: string;
          key_prefix: string;
          scopes: string[];
          rate_limit: number;
          request_count: number;
          rate_limit_reset_at: string | null;
          last_used_at: string | null;
          expires_at: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          key_hash: string;
          key_prefix: string;
          scopes?: string[];
          rate_limit?: number;
          request_count?: number;
          rate_limit_reset_at?: string | null;
          last_used_at?: string | null;
          expires_at?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          key_hash?: string;
          key_prefix?: string;
          scopes?: string[];
          rate_limit?: number;
          request_count?: number;
          rate_limit_reset_at?: string | null;
          last_used_at?: string | null;
          expires_at?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          stripe_subscription_id: string | null;
          stripe_customer_id: string | null;
          plan_name: string;
          status: 'active' | 'canceled' | 'past_due' | 'trialing' | 'incomplete';
          current_period_start: string | null;
          current_period_end: string | null;
          cancel_at_period_end: boolean;
          canceled_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          stripe_subscription_id?: string | null;
          stripe_customer_id?: string | null;
          plan_name?: string;
          status?: 'active' | 'canceled' | 'past_due' | 'trialing' | 'incomplete';
          current_period_start?: string | null;
          current_period_end?: string | null;
          cancel_at_period_end?: boolean;
          canceled_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          stripe_subscription_id?: string | null;
          stripe_customer_id?: string | null;
          plan_name?: string;
          status?: 'active' | 'canceled' | 'past_due' | 'trialing' | 'incomplete';
          current_period_start?: string | null;
          current_period_end?: string | null;
          cancel_at_period_end?: boolean;
          canceled_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      subscription_plans: {
        Row: {
          id: string;
          name: string;
          stripe_price_id: string | null;
          keyword_limit: number;
          project_limit: number;
          check_frequency: string;
          features: string[];
          price_monthly: number;
          price_yearly: number | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          stripe_price_id?: string | null;
          keyword_limit: number;
          project_limit?: number;
          check_frequency?: string;
          features?: string[];
          price_monthly?: number;
          price_yearly?: number | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          stripe_price_id?: string | null;
          keyword_limit?: number;
          project_limit?: number;
          check_frequency?: string;
          features?: string[];
          price_monthly?: number;
          price_yearly?: number | null;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      scheduled_job_logs: {
        Row: {
          id: string;
          job_type: string;
          status: 'started' | 'completed' | 'failed';
          monitors_checked: number;
          error_message: string | null;
          started_at: string;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          job_type: string;
          status?: 'started' | 'completed' | 'failed';
          monitors_checked?: number;
          error_message?: string | null;
          started_at?: string;
          completed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          job_type?: string;
          status?: 'started' | 'completed' | 'failed';
          monitors_checked?: number;
          error_message?: string | null;
          started_at?: string;
          completed_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      scheduler_config: {
        Row: {
          id: string;
          config_key: string;
          config_value: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          config_key: string;
          config_value: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          config_key?: string;
          config_value?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      instant_check_usage: {
        Row: {
          id: string;
          user_id: string;
          keyword: string;
          url: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          keyword: string;
          url: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          keyword?: string;
          url?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      // ===== NEW TABLES FOR COMPETITIVE FEATURES =====
      annotations: {
        Row: {
          id: string;
          user_id: string;
          project_id: string;
          date: string;
          label: string;
          type: 'manual' | 'algorithm_update';
          color: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id: string;
          date: string;
          label: string;
          type?: 'manual' | 'algorithm_update';
          color?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          project_id?: string;
          date?: string;
          label?: string;
          type?: 'manual' | 'algorithm_update';
          color?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      keyword_tags: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          color: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          color?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          color?: string;
        };
        Relationships: [];
      };
      monitor_tags: {
        Row: {
          monitor_id: string;
          tag_id: string;
        };
        Insert: {
          monitor_id: string;
          tag_id: string;
        };
        Update: {
          monitor_id?: string;
          tag_id?: string;
        };
        Relationships: [];
      };
      competitors: {
        Row: {
          id: string;
          project_id: string;
          domain: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          domain: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          domain?: string;
          name?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      competitor_rankings: {
        Row: {
          id: string;
          competitor_id: string;
          monitor_id: string;
          position: number | null;
          url_found: string | null;
          checked_at: string;
        };
        Insert: {
          id?: string;
          competitor_id: string;
          monitor_id: string;
          position?: number | null;
          url_found?: string | null;
          checked_at?: string;
        };
        Update: {
          id?: string;
          competitor_id?: string;
          monitor_id?: string;
          position?: number | null;
          url_found?: string | null;
          checked_at?: string;
        };
        Relationships: [];
      };
      serp_snapshots: {
        Row: {
          id: string;
          monitor_id: string;
          snapshot_date: string;
          serp_data: Record<string, unknown>;
          features_detected: Record<string, unknown>;
        };
        Insert: {
          id?: string;
          monitor_id: string;
          snapshot_date: string;
          serp_data?: Record<string, unknown>;
          features_detected?: Record<string, unknown>;
        };
        Update: {
          id?: string;
          monitor_id?: string;
          snapshot_date?: string;
          serp_data?: Record<string, unknown>;
          features_detected?: Record<string, unknown>;
        };
        Relationships: [];
      };
      report_schedules: {
        Row: {
          id: string;
          user_id: string;
          project_id: string;
          frequency: 'daily' | 'weekly' | 'monthly';
          recipients: string[];
          branding: Record<string, unknown>;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id: string;
          frequency?: 'daily' | 'weekly' | 'monthly';
          recipients?: string[];
          branding?: Record<string, unknown>;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          project_id?: string;
          frequency?: 'daily' | 'weekly' | 'monthly';
          recipients?: string[];
          branding?: Record<string, unknown>;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      llm_mentions: {
        Row: {
          id: string;
          user_id: string;
          brand_query: string;
          platform: 'chatgpt' | 'claude' | 'perplexity' | 'gemini';
          mentioned: boolean;
          citation_url: string | null;
          response_snippet: string | null;
          checked_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          brand_query: string;
          platform: 'chatgpt' | 'claude' | 'perplexity' | 'gemini';
          mentioned?: boolean;
          citation_url?: string | null;
          response_snippet?: string | null;
          checked_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          brand_query?: string;
          platform?: 'chatgpt' | 'claude' | 'perplexity' | 'gemini';
          mentioned?: boolean;
          citation_url?: string | null;
          response_snippet?: string | null;
          checked_at?: string;
        };
        Relationships: [];
      };
      geo_scores: {
        Row: {
          id: string;
          user_id: string;
          url: string;
          overall_score: number;
          entity_density: number;
          structured_data_score: number;
          content_modularity: number;
          faq_score: number;
          checked_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          url: string;
          overall_score?: number;
          entity_density?: number;
          structured_data_score?: number;
          content_modularity?: number;
          faq_score?: number;
          checked_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          url?: string;
          overall_score?: number;
          entity_density?: number;
          structured_data_score?: number;
          content_modularity?: number;
          faq_score?: number;
          checked_at?: string;
        };
        Relationships: [];
      };
      gsc_connections: {
        Row: {
          id: string;
          user_id: string;
          site_url: string;
          access_token_encrypted: string;
          refresh_token_encrypted: string;
          connected_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          site_url: string;
          access_token_encrypted: string;
          refresh_token_encrypted: string;
          connected_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          site_url?: string;
          access_token_encrypted?: string;
          refresh_token_encrypted?: string;
          connected_at?: string;
        };
        Relationships: [];
      };
      gsc_data: {
        Row: {
          id: string;
          connection_id: string;
          query: string;
          page: string;
          clicks: number;
          impressions: number;
          ctr: number;
          position: number;
          date: string;
        };
        Insert: {
          id?: string;
          connection_id: string;
          query: string;
          page: string;
          clicks?: number;
          impressions?: number;
          ctr?: number;
          position?: number;
          date: string;
        };
        Update: {
          id?: string;
          connection_id?: string;
          query?: string;
          page?: string;
          clicks?: number;
          impressions?: number;
          ctr?: number;
          position?: number;
          date?: string;
        };
        Relationships: [];
      };
      ga_connections: {
        Row: {
          id: string;
          user_id: string;
          property_id: string;
          access_token_encrypted: string;
          refresh_token_encrypted: string;
          connected_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          property_id: string;
          access_token_encrypted: string;
          refresh_token_encrypted: string;
          connected_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          property_id?: string;
          access_token_encrypted?: string;
          refresh_token_encrypted?: string;
          connected_at?: string;
        };
        Relationships: [];
      };
      ga_data: {
        Row: {
          id: string;
          connection_id: string;
          page_path: string;
          sessions: number;
          users: number;
          conversions: number;
          revenue: number;
          date: string;
        };
        Insert: {
          id?: string;
          connection_id: string;
          page_path: string;
          sessions?: number;
          users?: number;
          conversions?: number;
          revenue?: number;
          date: string;
        };
        Update: {
          id?: string;
          connection_id?: string;
          page_path?: string;
          sessions?: number;
          users?: number;
          conversions?: number;
          revenue?: number;
          date?: string;
        };
        Relationships: [];
      };
      geo_grid_checks: {
        Row: {
          id: string;
          monitor_id: string;
          grid_center_lat: number;
          grid_center_lng: number;
          grid_size: number;
          results: Record<string, unknown>;
          checked_at: string;
        };
        Insert: {
          id?: string;
          monitor_id: string;
          grid_center_lat: number;
          grid_center_lng: number;
          grid_size?: number;
          results?: Record<string, unknown>;
          checked_at?: string;
        };
        Update: {
          id?: string;
          monitor_id?: string;
          grid_center_lat?: number;
          grid_center_lng?: number;
          grid_size?: number;
          results?: Record<string, unknown>;
          checked_at?: string;
        };
        Relationships: [];
      };
      site_audits: {
        Row: {
          id: string;
          user_id: string;
          url: string;
          overall_score: number;
          structured_data_score: number;
          entity_score: number;
          content_modularity_score: number;
          faq_score: number;
          recommendations: Record<string, unknown>[];
          checked_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          url: string;
          overall_score?: number;
          structured_data_score?: number;
          entity_score?: number;
          content_modularity_score?: number;
          faq_score?: number;
          recommendations?: Record<string, unknown>[];
          checked_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          url?: string;
          overall_score?: number;
          structured_data_score?: number;
          entity_score?: number;
          content_modularity_score?: number;
          faq_score?: number;
          recommendations?: Record<string, unknown>[];
          checked_at?: string;
        };
        Relationships: [];
      };
      rank_forecasts: {
        Row: {
          id: string;
          monitor_id: string;
          forecast_date: string;
          predicted_position: number;
          confidence_lower: number;
          confidence_upper: number;
          model_type: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          monitor_id: string;
          forecast_date: string;
          predicted_position: number;
          confidence_lower?: number;
          confidence_upper?: number;
          model_type?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          monitor_id?: string;
          forecast_date?: string;
          predicted_position?: number;
          confidence_lower?: number;
          confidence_upper?: number;
          model_type?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      ai_overview_tracking: {
        Row: {
          id: string;
          monitor_id: string;
          ai_overview_detected: boolean;
          ai_overview_sources: Record<string, unknown>[];
          site_cited: boolean;
          checked_at: string;
        };
        Insert: {
          id?: string;
          monitor_id: string;
          ai_overview_detected?: boolean;
          ai_overview_sources?: Record<string, unknown>[];
          site_cited?: boolean;
          checked_at?: string;
        };
        Update: {
          id?: string;
          monitor_id?: string;
          ai_overview_detected?: boolean;
          ai_overview_sources?: Record<string, unknown>[];
          site_cited?: boolean;
          checked_at?: string;
        };
        Relationships: [];
      };
      voice_search_variants: {
        Row: {
          id: string;
          monitor_id: string;
          original_keyword: string;
          voice_variant: string;
          has_featured_snippet: boolean;
          voice_readiness_score: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          monitor_id: string;
          original_keyword: string;
          voice_variant: string;
          has_featured_snippet?: boolean;
          voice_readiness_score?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          monitor_id?: string;
          original_keyword?: string;
          voice_variant?: string;
          has_featured_snippet?: boolean;
          voice_readiness_score?: number;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_user_plan_limits: {
        Args: { p_user_id: string };
        Returns: {
          plan_name: string;
          keyword_limit: number;
          project_limit: number;
          keywords_used: number;
          projects_used: number;
        }[];
      };
      get_monitor_stats: {
        Args: { p_monitor_id: string };
        Returns: {
          total_checks: number;
          avg_position: number;
          best_position: number;
          worst_position: number;
          last_check_at: string;
        }[];
      };
      generate_hid: {
        Args: Record<string, never>;
        Returns: string;
      };
    };
  };
}

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Project = Database['public']['Tables']['projects']['Row'];
export type Monitor = Database['public']['Tables']['monitors']['Row'];
export type Ranking = Database['public']['Tables']['rankings']['Row'];
export type ConsensusPosition = Database['public']['Tables']['consensus_positions']['Row'];
export type InstantCheck = Database['public']['Tables']['instant_checks']['Row'];
export type IndexedUrl = Database['public']['Tables']['indexed_urls']['Row'];
export type ApiKey = Database['public']['Tables']['api_keys']['Row'];
export type Alert = Database['public']['Tables']['alerts']['Row'];
export type Subscription = Database['public']['Tables']['subscriptions']['Row'];
export type SubscriptionPlan = Database['public']['Tables']['subscription_plans']['Row'];

// New feature types
export type Annotation = Database['public']['Tables']['annotations']['Row'];
export type KeywordTag = Database['public']['Tables']['keyword_tags']['Row'];
export type MonitorTag = Database['public']['Tables']['monitor_tags']['Row'];
export type Competitor = Database['public']['Tables']['competitors']['Row'];
export type CompetitorRanking = Database['public']['Tables']['competitor_rankings']['Row'];
export type SerpSnapshot = Database['public']['Tables']['serp_snapshots']['Row'];
export type ReportSchedule = Database['public']['Tables']['report_schedules']['Row'];
export type LlmMention = Database['public']['Tables']['llm_mentions']['Row'];
export type GeoScore = Database['public']['Tables']['geo_scores']['Row'];
export type GscConnection = Database['public']['Tables']['gsc_connections']['Row'];
export type GscData = Database['public']['Tables']['gsc_data']['Row'];
export type GaConnection = Database['public']['Tables']['ga_connections']['Row'];
export type GaData = Database['public']['Tables']['ga_data']['Row'];
export type GeoGridCheck = Database['public']['Tables']['geo_grid_checks']['Row'];
export type SiteAudit = Database['public']['Tables']['site_audits']['Row'];
export type RankForecast = Database['public']['Tables']['rank_forecasts']['Row'];
export type AiOverviewTracking = Database['public']['Tables']['ai_overview_tracking']['Row'];
export type VoiceSearchVariant = Database['public']['Tables']['voice_search_variants']['Row'];

export interface AlertSettings {
  id: string;
  monitor_id: string;
  is_enabled: boolean;
  alert_on_drop: boolean;
  alert_on_improvement: boolean;
  threshold: number;
  email_notifications: boolean;
  webhook_url: string | null;
  slack_webhook: string | null;
  discord_webhook: string | null;
  created_at: string;
  updated_at: string;
}
