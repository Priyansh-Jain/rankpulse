export interface Persona {
  id: string;
  slug: string;
  audience: string;
  title: string;
  description: string;
  headline: string;
  subheadline: string;
  painPoints: string[];
  solutions: string[];
  features: {
    name: string;
    description: string;
    benefit: string;
  }[];
  testimonial?: {
    quote: string;
    author: string;
    role: string;
    company: string;
  };
  useCases: string[];
  ctaText: string;
  datePublished: string;
  dateModified: string;
}

export const personas: Persona[] = [
  {
    id: '1',
    slug: 'agencies',
    audience: 'SEO Agencies',
    title: 'RankPulse for SEO Agencies',
    description: 'Multi-client rank tracking with white-label reports, team collaboration, and multi-datacenter accuracy. Built for agencies managing multiple client SEO campaigns.',
    headline: 'Rank Tracking Built for Agencies',
    subheadline: 'Track unlimited keywords across unlimited clients with the most accurate multi-datacenter rank tracking available. Impress clients with datacenter spread insights they won\'t get anywhere else.',
    painPoints: [
      'Standard rank trackers show volatile rankings that alarm clients unnecessarily',
      'Explaining ranking discrepancies between your reports and what clients see in Google',
      'Managing dozens of client projects across multiple tools',
      'Creating professional reports that demonstrate SEO value',
      'Per-keyword pricing makes scaling expensive'
    ],
    solutions: [
      'Consensus ranking eliminates false positives from datacenter volatility',
      'Datacenter spread visualization explains why rankings vary by location',
      'Unlimited projects with organized client management',
      'White-label reporting with your agency branding',
      'Project-based pricing scales affordably as you grow'
    ],
    features: [
      {
        name: 'Multi-Client Dashboard',
        description: 'Manage all client projects from one unified dashboard with quick switching and overview stats.',
        benefit: 'Save hours each week on client management'
      },
      {
        name: 'White-Label Reports',
        description: 'Generate branded PDF reports with your logo, colors, and custom domain.',
        benefit: 'Present professional reports clients trust'
      },
      {
        name: 'Team Collaboration',
        description: 'Add team members with role-based permissions. Assign projects to specific team members.',
        benefit: 'Scale your team without chaos'
      },
      {
        name: 'Datacenter Spread Insights',
        description: 'Show clients exactly how their rankings vary across 15 Google datacenters.',
        benefit: 'Differentiate from competitors with unique insights'
      },
      {
        name: 'Client API Access',
        description: 'Provide clients with read-only API access to their ranking data.',
        benefit: 'Let clients integrate data into their systems'
      }
    ],
    testimonial: {
      quote: 'RankPulse solved our biggest client communication problem. When rankings jumped around, we used to spend hours explaining datacenter variations. Now we just show them the consensus ranking and datacenter spread - they get it immediately.',
      author: 'Sarah Chen',
      role: 'Director of SEO',
      company: 'Growth Digital Agency'
    },
    useCases: [
      'Monthly client reporting with white-label branding',
      'New client onboarding with baseline ranking audits',
      'Algorithm update impact analysis across client portfolio',
      'Competitive analysis comparing client rankings to competitors',
      'Regional ranking analysis for multi-location clients'
    ],
    ctaText: 'Start Agency Free Trial',
    datePublished: '2024-10-15',
    dateModified: '2025-01-20'
  },
  {
    id: '2',
    slug: 'ecommerce',
    audience: 'E-commerce',
    title: 'RankPulse for E-commerce',
    description: 'Track product page rankings across categories and regions. Identify ranking opportunities and protect your organic product visibility.',
    headline: 'Rank Tracking for E-commerce Success',
    subheadline: 'Monitor thousands of product pages across multiple categories. Identify high-value ranking opportunities and catch ranking drops before they impact revenue.',
    painPoints: [
      'Product pages rank differently in different locations, affecting regional sales',
      'Tracking thousands of product keywords is expensive with per-keyword pricing',
      'Competitors appear to rank higher but inconsistently across searches',
      'Seasonal ranking fluctuations are hard to distinguish from real changes',
      'Category pages cannibalize product page rankings'
    ],
    solutions: [
      'Multi-datacenter tracking reveals regional ranking variations',
      'Project-based pricing makes tracking thousands of products affordable',
      'Consensus rankings show true competitive positioning',
      'Historical data separates seasonal patterns from ranking changes',
      'Keyword grouping identifies cannibalization issues'
    ],
    features: [
      {
        name: 'Bulk Keyword Import',
        description: 'Import thousands of product keywords from CSV or connect to your product feed.',
        benefit: 'Get tracking set up in minutes, not days'
      },
      {
        name: 'Category Tracking',
        description: 'Organize keywords by product category for focused analysis.',
        benefit: 'Understand performance by category'
      },
      {
        name: 'Regional Analysis',
        description: 'See how products rank across different datacenters representing different regions.',
        benefit: 'Optimize for underperforming regions'
      },
      {
        name: 'Ranking Alerts',
        description: 'Get notified when high-value product pages drop in rankings.',
        benefit: 'React quickly to protect revenue'
      },
      {
        name: 'SERP Feature Tracking',
        description: 'Track product listings, shopping results, and rich snippets.',
        benefit: 'Maximize SERP real estate for products'
      }
    ],
    useCases: [
      'Monitoring product page rankings across all categories',
      'Tracking seasonal keyword performance (Black Friday, holidays)',
      'Competitive product ranking analysis',
      'Category page vs product page cannibalization detection',
      'New product launch ranking monitoring'
    ],
    ctaText: 'Start E-commerce Free Trial',
    datePublished: '2024-11-01',
    dateModified: '2025-01-18'
  },
  {
    id: '3',
    slug: 'saas',
    audience: 'SaaS Companies',
    title: 'RankPulse for SaaS Companies',
    description: 'Track content marketing performance, feature page rankings, and competitive positioning. Built for SaaS growth teams.',
    headline: 'Rank Tracking for SaaS Growth',
    subheadline: 'Monitor your content marketing ROI, track feature page rankings, and stay ahead of competitors. Built for SaaS teams focused on organic growth.',
    painPoints: [
      'Content marketing ROI is hard to measure without accurate rank tracking',
      'Feature page rankings fluctuate without clear reason',
      'Competitors seem to rank better for the same keywords',
      'Blog content decays in rankings without proactive monitoring',
      'Integration pages need ranking data to prioritize partnerships'
    ],
    solutions: [
      'Track exact rankings for all content pieces to measure SEO ROI',
      'Consensus ranking eliminates noise from datacenter volatility',
      'Compare your rankings to competitors with confidence',
      'Automated alerts catch content decay early',
      'Integration page tracking helps prioritize partner content'
    ],
    features: [
      {
        name: 'Content Performance Tracking',
        description: 'Track rankings for every blog post and landing page with historical trends.',
        benefit: 'Measure content marketing ROI accurately'
      },
      {
        name: 'Feature Page Monitoring',
        description: 'Monitor rankings for feature and use case pages that drive conversions.',
        benefit: 'Protect high-converting page rankings'
      },
      {
        name: 'Competitor Comparison',
        description: 'Track how you rank against specific competitors for target keywords.',
        benefit: 'Stay ahead of competitive threats'
      },
      {
        name: 'Content Decay Alerts',
        description: 'Get notified when blog content starts losing rankings.',
        benefit: 'Refresh content before traffic drops'
      },
      {
        name: 'Integration Tracking',
        description: 'Monitor integration page rankings to prioritize partnership content.',
        benefit: 'Focus on high-demand integrations'
      }
    ],
    testimonial: {
      quote: 'We track over 500 blog posts with RankPulse. The content decay alerts have saved us from losing traffic multiple times - we catch drops early and refresh content before it impacts leads.',
      author: 'Michael Torres',
      role: 'Head of Content',
      company: 'CloudFlow.io'
    },
    useCases: [
      'Blog content performance tracking and decay detection',
      'Feature page ranking monitoring',
      'Competitor content gap analysis',
      'Product launch keyword tracking',
      'Integration page optimization prioritization'
    ],
    ctaText: 'Start SaaS Free Trial',
    datePublished: '2024-11-15',
    dateModified: '2025-01-15'
  },
  {
    id: '4',
    slug: 'local-business',
    audience: 'Local Businesses',
    title: 'RankPulse for Local Businesses',
    description: 'Track local search rankings and multi-location performance. Understand how your business ranks across different areas.',
    headline: 'Local Rank Tracking That Actually Works',
    subheadline: 'Multi-datacenter tracking provides insights into how your local business ranks across different geographic areas. Stop guessing and start knowing.',
    painPoints: [
      'Rankings look different depending on where you search from',
      'Competitors rank higher in some areas but not others',
      'Hard to tell if local SEO efforts are working',
      'No visibility into multi-location ranking consistency',
      'Local pack rankings are volatile and confusing'
    ],
    solutions: [
      'Multi-datacenter tracking shows ranking variations by region',
      'Identify geographic areas where competitors outrank you',
      'Track ranking progress over time with historical data',
      'Monitor all locations from one dashboard',
      'Consensus ranking provides stable local pack position data'
    ],
    features: [
      {
        name: 'Multi-Location Tracking',
        description: 'Track rankings for multiple business locations from one account.',
        benefit: 'Manage all locations in one place'
      },
      {
        name: 'Geographic Insights',
        description: 'See how rankings vary across different datacenter regions.',
        benefit: 'Understand local ranking patterns'
      },
      {
        name: 'Local Pack Monitoring',
        description: 'Track your position in Google\'s Local Pack results.',
        benefit: 'Protect local visibility'
      },
      {
        name: 'Competitor Local Tracking',
        description: 'Monitor how local competitors rank for your target keywords.',
        benefit: 'Stay ahead of local competition'
      }
    ],
    useCases: [
      'Multi-location franchise ranking monitoring',
      'Local SEO campaign performance tracking',
      'Competitor local ranking analysis',
      'Google Business Profile optimization impact measurement',
      'Local service area ranking coverage analysis'
    ],
    ctaText: 'Start Local Business Free Trial',
    datePublished: '2024-12-01',
    dateModified: '2025-01-12'
  },
  {
    id: '5',
    slug: 'enterprise',
    audience: 'Enterprise',
    title: 'RankPulse for Enterprise',
    description: 'Enterprise-grade rank tracking with API access, SSO, custom integrations, and dedicated support. Built for large organizations.',
    headline: 'Enterprise Rank Tracking at Scale',
    subheadline: 'Track millions of keywords across global markets with enterprise security, API access, and dedicated support. Built for organizations with serious SEO needs.',
    painPoints: [
      'Current tools can\'t handle enterprise keyword volumes cost-effectively',
      'Need API access for custom dashboards and integrations',
      'Security and compliance requirements aren\'t met',
      'Multiple teams need access with different permissions',
      'Global ranking variations across markets are hard to analyze'
    ],
    solutions: [
      'Scalable infrastructure handles millions of keywords',
      'Full API access for custom integrations',
      'Enterprise security with SSO, SOC 2 compliance',
      'Advanced role-based access control',
      'Multi-datacenter tracking reveals global ranking variations'
    ],
    features: [
      {
        name: 'Unlimited API Access',
        description: 'Full REST API with comprehensive documentation for custom integrations.',
        benefit: 'Build exactly what you need'
      },
      {
        name: 'SSO Integration',
        description: 'SAML SSO integration with your identity provider.',
        benefit: 'Enterprise security compliance'
      },
      {
        name: 'Custom Reporting',
        description: 'Build custom reports and dashboards with your data warehouse.',
        benefit: 'Integrate with existing BI tools'
      },
      {
        name: 'Dedicated Support',
        description: 'Dedicated account manager and priority technical support.',
        benefit: 'Get help when you need it'
      },
      {
        name: 'Global Tracking',
        description: 'Track rankings across all major markets with regional datacenter coverage.',
        benefit: 'Understand global SEO performance'
      }
    ],
    useCases: [
      'Global multi-brand SEO monitoring',
      'Custom BI dashboard integration',
      'Automated reporting workflows',
      'Multi-team access management',
      'Compliance-ready rank tracking'
    ],
    ctaText: 'Contact Enterprise Sales',
    datePublished: '2024-12-15',
    dateModified: '2025-01-10'
  }
];

export function getPersonaBySlug(slug: string): Persona | undefined {
  return personas.find(p => p.slug === slug);
}

export function getAllPersonas(): Persona[] {
  return personas;
}
