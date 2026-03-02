export interface Integration {
  id: string;
  slug: string;
  name: string;
  partner: string;
  partnerLogo?: string;
  category: 'analytics' | 'reporting' | 'automation' | 'data-visualization' | 'crm' | 'collaboration';
  description: string;
  shortDescription: string;
  useCases: string[];
  features: string[];
  benefits: string[];
  setupSteps: {
    step: number;
    title: string;
    description: string;
  }[];
  availableIn: string[];
  datePublished: string;
  dateModified: string;
}

export const integrations: Integration[] = [
  {
    id: '1',
    slug: 'google-analytics',
    name: 'RankPulse + Google Analytics',
    partner: 'Google Analytics',
    category: 'analytics',
    shortDescription: 'Connect ranking data with traffic and conversion metrics for complete SEO performance visibility.',
    description: 'Integrate RankPulse ranking data directly into Google Analytics to correlate ranking changes with traffic patterns, conversions, and revenue. See how rank movements impact actual business outcomes.',
    useCases: [
      'Correlate ranking improvements with traffic increases',
      'Identify keywords driving the most valuable traffic',
      'Track ROI of SEO efforts with revenue attribution',
      'Build custom GA4 reports combining rank and traffic data'
    ],
    features: [
      'Automatic rank data export to GA4 custom dimensions',
      'Pre-built GA4 dashboard templates',
      'Daily sync of consensus rankings',
      'Event tracking for significant rank changes',
      'Cross-domain tracking support'
    ],
    benefits: [
      'Unified view of SEO performance in one platform',
      'Prove SEO ROI with concrete conversion data',
      'Identify discrepancies between rankings and traffic',
      'Make data-driven optimization decisions'
    ],
    setupSteps: [
      {
        step: 1,
        title: 'Generate Google Analytics API Key',
        description: 'In your Google Analytics property, navigate to Admin → Data Streams → Measurement Protocol API secrets and create a new API secret.'
      },
      {
        step: 2,
        title: 'Connect RankPulse to GA4',
        description: 'In RankPulse, go to Settings → Integrations → Google Analytics. Enter your GA4 Measurement ID and API secret.'
      },
      {
        step: 3,
        title: 'Configure Custom Dimensions',
        description: 'RankPulse will automatically create custom dimensions in GA4 for consensus_rank, datacenter_spread, and keyword_id.'
      },
      {
        step: 4,
        title: 'Import Dashboard Template',
        description: 'Use our pre-built Looker Studio template to visualize ranking and traffic data together. Available in the RankPulse integration panel.'
      }
    ],
    availableIn: ['Free', 'Pro', 'Business'],
    datePublished: '2024-08-15',
    dateModified: '2025-01-20'
  },
  {
    id: '2',
    slug: 'google-data-studio',
    name: 'RankPulse + Looker Studio',
    partner: 'Looker Studio',
    category: 'data-visualization',
    shortDescription: 'Create beautiful, shareable SEO reports combining rank data with other marketing metrics.',
    description: 'Build custom SEO dashboards in Looker Studio (formerly Google Data Studio) with RankPulse as a data source. Combine ranking data with analytics, Search Console, and advertising data for comprehensive reporting.',
    useCases: [
      'Create client-facing SEO reports',
      'Build executive dashboards for SEO KPIs',
      'Combine SEO data with paid search and social metrics',
      'Automate monthly SEO reporting'
    ],
    features: [
      'Native Looker Studio connector',
      'Real-time data refresh',
      'Pre-built report templates (executive, client, technical)',
      'Custom date range and filter support',
      'Blend with other data sources'
    ],
    benefits: [
      'Professional, branded SEO reports',
      'Automated report updates',
      'Shareable links for stakeholders',
      'No manual data export needed'
    ],
    setupSteps: [
      {
        step: 1,
        title: 'Install RankPulse Connector',
        description: 'In Looker Studio, go to Data Sources → Add Data → Partner Connectors → Search for "RankPulse".'
      },
      {
        step: 2,
        title: 'Authorize Connection',
        description: 'Click Connect and authorize Looker Studio to access your RankPulse account data.'
      },
      {
        step: 3,
        title: 'Select Projects to Include',
        description: 'Choose which RankPulse projects you want to include in your Looker Studio reports.'
      },
      {
        step: 4,
        title: 'Use Template or Build Custom Report',
        description: 'Start with one of our templates or build a custom report from scratch using RankPulse dimensions and metrics.'
      }
    ],
    availableIn: ['Pro', 'Business'],
    datePublished: '2024-09-01',
    dateModified: '2025-01-15'
  },
  {
    id: '3',
    slug: 'slack',
    name: 'RankPulse + Slack',
    partner: 'Slack',
    category: 'collaboration',
    shortDescription: 'Receive real-time ranking alerts and notifications directly in your Slack workspace.',
    description: 'Get instant notifications in Slack when your rankings change significantly. Keep your entire team informed with automated alerts for rank drops, improvements, and threshold breaches.',
    useCases: [
      'Alert team to significant ranking drops',
      'Celebrate ranking wins with the team',
      'Notify stakeholders of algorithm update impacts',
      'Share daily/weekly ranking summaries'
    ],
    features: [
      'Real-time rank change notifications',
      'Customizable alert thresholds per channel',
      'Daily/weekly summary digests',
      'Rich formatting with charts and graphs',
      'Multi-channel support',
      'Slash commands for on-demand checks'
    ],
    benefits: [
      'Entire team stays informed of SEO performance',
      'Faster response to ranking issues',
      'No need to log into dashboard for updates',
      'Centralized team communication'
    ],
    setupSteps: [
      {
        step: 1,
        title: 'Add RankPulse to Slack',
        description: 'Go to RankPulse Settings → Integrations → Slack and click "Add to Slack".'
      },
      {
        step: 2,
        title: 'Authorize Workspace Access',
        description: 'Select your Slack workspace and authorize RankPulse to post messages.'
      },
      {
        step: 3,
        title: 'Configure Notification Channels',
        description: 'Choose which Slack channels should receive which types of notifications (alerts, summaries, reports).'
      },
      {
        step: 4,
        title: 'Set Alert Preferences',
        description: 'Configure alert thresholds and frequency for each channel. Test with /rankpulse test command.'
      }
    ],
    availableIn: ['Pro', 'Business'],
    datePublished: '2024-07-20',
    dateModified: '2025-01-10'
  },
  {
    id: '4',
    slug: 'zapier',
    name: 'RankPulse + Zapier',
    partner: 'Zapier',
    category: 'automation',
    shortDescription: 'Connect RankPulse to 5,000+ apps and automate your SEO workflows.',
    description: 'Use Zapier to trigger actions in thousands of apps based on ranking changes. Create custom workflows that save time and keep your entire tech stack synchronized.',
    useCases: [
      'Add rank data to CRM when lead converts',
      'Create Trello cards for ranking drop investigations',
      'Update Airtable database with daily rankings',
      'Send email digests via SendGrid or Mailchimp',
      'Log ranking events in Google Sheets'
    ],
    features: [
      'Triggers: New ranking data, significant rank change, alert triggered',
      'Actions: Get consensus rank, get datacenter spread, list monitors',
      'Multi-step Zaps with filters and formatting',
      'Instant and scheduled trigger options',
      '5,000+ app integrations available'
    ],
    benefits: [
      'Unlimited automation possibilities',
      'No coding required',
      'Connect SEO data to business workflows',
      'Save hours of manual work'
    ],
    setupSteps: [
      {
        step: 1,
        title: 'Connect RankPulse in Zapier',
        description: 'Search for RankPulse in Zapier app directory and click "Use this Zap".'
      },
      {
        step: 2,
        title: 'Authenticate Your Account',
        description: 'Enter your RankPulse API key (found in Settings → API Keys).'
      },
      {
        step: 3,
        title: 'Choose Trigger and Action',
        description: 'Select a RankPulse trigger (like "Significant Rank Change") and choose what action to take in another app.'
      },
      {
        step: 4,
        title: 'Configure and Test Zap',
        description: 'Map fields, add filters if needed, and test your Zap before turning it on.'
      }
    ],
    availableIn: ['Pro', 'Business'],
    datePublished: '2024-06-10',
    dateModified: '2024-12-15'
  },
  {
    id: '5',
    slug: 'google-search-console',
    name: 'RankPulse + Google Search Console',
    partner: 'Google Search Console',
    category: 'analytics',
    shortDescription: 'Merge RankPulse consensus rankings with Search Console impression and click data.',
    description: 'Compare RankPulse datacenter-validated rankings with Google Search Console performance data. Identify discrepancies, validate rankings, and get a complete picture of SERP performance.',
    useCases: [
      'Validate RankPulse rankings against GSC data',
      'Identify keywords with high impressions but low rankings',
      'Find ranking vs CTR discrepancies',
      'Track ranking changes alongside impression changes'
    ],
    features: [
      'Side-by-side rank comparison',
      'Automated discrepancy alerts',
      'Combined historical charting',
      'Click vs rank correlation analysis',
      'Query-level performance insights'
    ],
    benefits: [
      'Complete SERP visibility',
      'Catch data inconsistencies early',
      'Understand true ranking performance',
      'Validate both data sources'
    ],
    setupSteps: [
      {
        step: 1,
        title: 'Connect Google Search Console',
        description: 'In RankPulse, go to Settings → Integrations → Google Search Console.'
      },
      {
        step: 2,
        title: 'Authorize GSC Access',
        description: 'Select the Search Console property you want to connect and authorize access.'
      },
      {
        step: 3,
        title: 'Match Keywords',
        description: 'RankPulse will automatically match your monitored keywords with GSC queries.'
      },
      {
        step: 4,
        title: 'View Combined Data',
        description: 'Navigate to any monitor detail page to see RankPulse rankings alongside GSC performance metrics.'
      }
    ],
    availableIn: ['Free', 'Pro', 'Business'],
    datePublished: '2024-10-05',
    dateModified: '2025-01-18'
  },
  {
    id: '6',
    slug: 'ahrefs',
    name: 'RankPulse + Ahrefs',
    partner: 'Ahrefs',
    category: 'analytics',
    shortDescription: 'Enhance Ahrefs rank tracking with multi-datacenter consensus rankings.',
    description: 'Use RankPulse alongside Ahrefs to get more accurate, datacenter-validated rankings. Compare Ahrefs single-point rankings with RankPulse consensus data to eliminate volatility noise.',
    useCases: [
      'Validate Ahrefs rankings with consensus data',
      'Identify datacenter volatility in Ahrefs results',
      'Get more stable, reliable ranking metrics',
      'Combine Ahrefs backlink data with accurate rank tracking'
    ],
    features: [
      'Keyword list export from Ahrefs',
      'Rank comparison dashboard',
      'Variance reporting',
      'Historical trend correlation',
      'Combined SEO metric views'
    ],
    benefits: [
      'More accurate ranking data',
      'Eliminate false ranking alerts',
      'Better decision-making data',
      'Comprehensive SEO toolkit'
    ],
    setupSteps: [
      {
        step: 1,
        title: 'Export Keywords from Ahrefs',
        description: 'In Ahrefs Rank Tracker, export your keyword list as CSV.'
      },
      {
        step: 2,
        title: 'Import to RankPulse',
        description: 'Use RankPulse bulk import feature to add all keywords at once.'
      },
      {
        step: 3,
        title: 'Configure Ahrefs Integration',
        description: 'Enter your Ahrefs API key in RankPulse Settings → Integrations.'
      },
      {
        step: 4,
        title: 'View Comparison Reports',
        description: 'Navigate to Reports → Ahrefs Comparison to see side-by-side ranking data.'
      }
    ],
    availableIn: ['Business'],
    datePublished: '2024-11-12',
    dateModified: '2025-01-08'
  }
];

export function getIntegrationBySlug(slug: string): Integration | undefined {
  return integrations.find(int => int.slug === slug);
}

export function getIntegrationsByCategory(category: Integration['category']): Integration[] {
  return integrations.filter(int => int.category === category);
}

export function getAllCategories(): Integration['category'][] {
  return ['analytics', 'automation', 'data-visualization', 'collaboration'];
}
