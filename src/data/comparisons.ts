export interface Comparison {
  id: string;
  slug: string;
  competitor: string;
  title: string;
  description: string;
  summary: string;
  features: ComparisonFeature[];
  pricing: {
    rankpulse: string;
    competitor: string;
  };
  keyDifferentiators: string[];
  bestFor: {
    rankpulse: string[];
    competitor: string[];
  };
  datePublished: string;
  dateModified: string;
}

export interface ComparisonFeature {
  category: string;
  name: string;
  rankpulse: 'yes' | 'no' | 'partial' | string;
  competitor: 'yes' | 'no' | 'partial' | string;
  notes?: string;
}

export const comparisons: Comparison[] = [
  {
    id: '1',
    slug: 'rankpulse-vs-semrush',
    competitor: 'SEMrush',
    title: 'RankPulse vs SEMrush: Which Rank Tracker is Better?',
    description: 'Compare RankPulse and SEMrush for rank tracking. See differences in datacenter coverage, accuracy, pricing, and features.',
    summary: 'While SEMrush offers an all-in-one SEO suite with keyword research, competitor analysis, and site auditing, RankPulse specializes in highly accurate multi-datacenter rank tracking. If your primary need is precise rank monitoring with datacenter spread analysis, RankPulse provides superior accuracy at a lower price point.',
    features: [
      {
        category: 'Rank Tracking',
        name: 'Number of Datacenters',
        rankpulse: '15 datacenters',
        competitor: 'Single datacenter',
        notes: 'RankPulse checks 15 Google datacenters for consensus ranking'
      },
      {
        category: 'Rank Tracking',
        name: 'Consensus Ranking Algorithm',
        rankpulse: 'yes',
        competitor: 'no',
        notes: 'Proprietary algorithm eliminates datacenter volatility'
      },
      {
        category: 'Rank Tracking',
        name: 'Datacenter Spread Analysis',
        rankpulse: 'yes',
        competitor: 'no'
      },
      {
        category: 'Rank Tracking',
        name: 'Daily Rank Updates',
        rankpulse: 'yes',
        competitor: 'yes'
      },
      {
        category: 'Rank Tracking',
        name: 'On-Demand SERP Checks',
        rankpulse: 'yes',
        competitor: 'partial',
        notes: 'Limited in SEMrush'
      },
      {
        category: 'Features',
        name: 'Keyword Research Tool',
        rankpulse: 'no',
        competitor: 'yes',
        notes: 'SEMrush includes comprehensive keyword research'
      },
      {
        category: 'Features',
        name: 'Competitor Analysis',
        rankpulse: 'partial',
        competitor: 'yes',
        notes: 'SEMrush has extensive competitive intelligence tools'
      },
      {
        category: 'Features',
        name: 'Site Audit',
        rankpulse: 'no',
        competitor: 'yes'
      },
      {
        category: 'Features',
        name: 'Backlink Analysis',
        rankpulse: 'no',
        competitor: 'yes'
      },
      {
        category: 'Indexing',
        name: 'URL Indexing Monitor',
        rankpulse: 'yes',
        competitor: 'no'
      },
      {
        category: 'Indexing',
        name: 'Google Search Console Integration',
        rankpulse: 'yes',
        competitor: 'yes'
      },
      {
        category: 'Pricing',
        name: 'Starting Price',
        rankpulse: '$29/mo',
        competitor: '$139.95/mo',
        notes: 'RankPulse is significantly more affordable'
      },
      {
        category: 'Pricing',
        name: 'Free Trial',
        rankpulse: 'yes',
        competitor: 'yes'
      }
    ],
    pricing: {
      rankpulse: 'Starts at $29/month for rank tracking with multi-datacenter consensus',
      competitor: 'Starts at $139.95/month for full SEO suite including rank tracking'
    },
    keyDifferentiators: [
      '15 datacenter coverage vs single datacenter in SEMrush',
      'Consensus ranking algorithm eliminates false positives from datacenter volatility',
      'Datacenter spread analysis identifies regional ranking inconsistencies',
      '79% lower starting price for users focused on rank tracking',
      'Specialized rank tracking vs all-in-one SEO suite'
    ],
    bestFor: {
      rankpulse: [
        'Businesses primarily focused on accurate rank tracking',
        'SEO teams monitoring client rankings across regions',
        'Users who need datacenter spread analysis',
        'Budget-conscious teams not needing keyword research or site audits'
      ],
      competitor: [
        'Agencies needing an all-in-one SEO platform',
        'Teams requiring keyword research and competitor analysis',
        'Users needing backlink analysis and site auditing',
        'Businesses wanting one tool for all SEO activities'
      ]
    },
    datePublished: '2024-11-15',
    dateModified: '2025-01-20'
  },
  {
    id: '2',
    slug: 'rankpulse-vs-ahrefs',
    competitor: 'Ahrefs',
    title: 'RankPulse vs Ahrefs: Rank Tracking Comparison',
    description: 'Compare RankPulse and Ahrefs for keyword rank tracking. Multi-datacenter accuracy vs comprehensive SEO toolset.',
    summary: 'Ahrefs is renowned for its backlink analysis and site explorer capabilities. While it includes rank tracking, it checks only one datacenter. RankPulse focuses exclusively on rank tracking with 15-datacenter coverage and consensus ranking, providing significantly more accurate position data at a fraction of the price.',
    features: [
      {
        category: 'Rank Tracking',
        name: 'Multi-Datacenter Tracking',
        rankpulse: '15 datacenters',
        competitor: 'Single datacenter'
      },
      {
        category: 'Rank Tracking',
        name: 'Consensus Ranking',
        rankpulse: 'yes',
        competitor: 'no'
      },
      {
        category: 'Rank Tracking',
        name: 'Datacenter Spread Visualization',
        rankpulse: 'yes',
        competitor: 'no'
      },
      {
        category: 'Rank Tracking',
        name: 'SERP Feature Tracking',
        rankpulse: 'yes',
        competitor: 'yes'
      },
      {
        category: 'Features',
        name: 'Backlink Analysis',
        rankpulse: 'no',
        competitor: 'yes',
        notes: 'Industry-leading backlink database in Ahrefs'
      },
      {
        category: 'Features',
        name: 'Site Explorer',
        rankpulse: 'no',
        competitor: 'yes'
      },
      {
        category: 'Features',
        name: 'Content Explorer',
        rankpulse: 'no',
        competitor: 'yes'
      },
      {
        category: 'Features',
        name: 'Keyword Difficulty Score',
        rankpulse: 'no',
        competitor: 'yes'
      },
      {
        category: 'Indexing',
        name: 'URL Indexing Status',
        rankpulse: 'yes',
        competitor: 'partial'
      },
      {
        category: 'Pricing',
        name: 'Starting Price',
        rankpulse: '$29/mo',
        competitor: '$129/mo'
      },
      {
        category: 'Pricing',
        name: 'Rank Tracking Focus',
        rankpulse: 'yes',
        competitor: 'no',
        notes: 'Rank tracking is secondary feature in Ahrefs'
      }
    ],
    pricing: {
      rankpulse: 'Starts at $29/month for specialized rank tracking',
      competitor: 'Starts at $129/month for comprehensive SEO toolset'
    },
    keyDifferentiators: [
      '15 datacenters for accurate consensus ranking vs single datacenter',
      'Dedicated rank tracking focus vs all-in-one SEO suite',
      'Datacenter spread analysis not available in Ahrefs',
      '78% lower starting price for rank tracking needs',
      'No backlink analysis in RankPulse vs industry-best in Ahrefs'
    ],
    bestFor: {
      rankpulse: [
        'Users prioritizing rank tracking accuracy over other SEO tools',
        'Teams monitoring rankings across multiple regions',
        'Budget-conscious users not needing backlink analysis',
        'Agencies tracking client rankings at scale'
      ],
      competitor: [
        'SEO professionals needing backlink analysis',
        'Users requiring competitor research and content discovery',
        'Teams wanting comprehensive SEO data in one platform',
        'Link building campaigns requiring backlink tracking'
      ]
    },
    datePublished: '2024-11-20',
    dateModified: '2025-01-18'
  },
  {
    id: '3',
    slug: 'rankpulse-vs-serpwatcher',
    competitor: 'SERPWatcher',
    title: 'RankPulse vs SERPWatcher (Mangools): Which is More Accurate?',
    description: 'Compare RankPulse and SERPWatcher for rank tracking accuracy, features, and pricing. See which tool is right for your SEO needs.',
    summary: 'SERPWatcher by Mangools offers simple, user-friendly rank tracking at an affordable price. However, like most traditional rank trackers, it checks only one Google datacenter. RankPulse provides significantly more accurate ranking data by checking 15 datacenters and using a consensus algorithm to eliminate volatility.',
    features: [
      {
        category: 'Rank Tracking',
        name: 'Datacenter Coverage',
        rankpulse: '15 datacenters',
        competitor: 'Single datacenter'
      },
      {
        category: 'Rank Tracking',
        name: 'Consensus Algorithm',
        rankpulse: 'yes',
        competitor: 'no'
      },
      {
        category: 'Rank Tracking',
        name: 'Datacenter Spread Analysis',
        rankpulse: 'yes',
        competitor: 'no'
      },
      {
        category: 'Rank Tracking',
        name: 'Local Rank Tracking',
        rankpulse: 'yes',
        competitor: 'yes'
      },
      {
        category: 'Rank Tracking',
        name: 'Mobile Rank Tracking',
        rankpulse: 'yes',
        competitor: 'yes'
      },
      {
        category: 'Interface',
        name: 'User-Friendly Interface',
        rankpulse: 'yes',
        competitor: 'yes',
        notes: 'Both tools prioritize clean, intuitive UX'
      },
      {
        category: 'Features',
        name: 'Domain Performance Index',
        rankpulse: 'yes',
        competitor: 'yes'
      },
      {
        category: 'Features',
        name: 'Keyword Research',
        rankpulse: 'no',
        competitor: 'yes',
        notes: 'Part of Mangools suite with KWFinder'
      },
      {
        category: 'Indexing',
        name: 'URL Indexing Monitor',
        rankpulse: 'yes',
        competitor: 'no'
      },
      {
        category: 'Pricing',
        name: 'Starting Price',
        rankpulse: '$29/mo',
        competitor: '$49/mo',
        notes: 'SERPWatcher as part of Mangools Basic plan'
      }
    ],
    pricing: {
      rankpulse: 'Starts at $29/month for multi-datacenter rank tracking',
      competitor: 'Starts at $49/month for SERPWatcher as part of Mangools suite'
    },
    keyDifferentiators: [
      'Multi-datacenter tracking vs single datacenter',
      'Consensus ranking eliminates datacenter volatility',
      'Datacenter spread visualization for regional analysis',
      '41% lower starting price',
      'Specialized rank tracking vs part of broader SEO suite'
    ],
    bestFor: {
      rankpulse: [
        'Users requiring highest rank tracking accuracy',
        'Teams tracking rankings across multiple regions',
        'SEO professionals who need datacenter spread insights',
        'Agencies monitoring client rankings professionally'
      ],
      competitor: [
        'Users wanting a simple, affordable rank tracker',
        'Small businesses needing basic rank tracking',
        'Users who also need keyword research (KWFinder)',
        'Beginners wanting easy-to-use SEO tools'
      ]
    },
    datePublished: '2024-12-01',
    dateModified: '2025-01-15'
  },
  {
    id: '4',
    slug: 'rankpulse-vs-accuranker',
    competitor: 'AccuRanker',
    title: 'RankPulse vs AccuRanker: Multi-Datacenter Comparison',
    description: 'RankPulse vs AccuRanker for rank tracking. Compare datacenter coverage, speed, accuracy, and pricing for enterprise rank monitoring.',
    summary: 'AccuRanker is known for fast, on-demand rank checking and is popular among agencies. While it offers speed and a clean interface, AccuRanker checks only one datacenter. RankPulse provides more comprehensive data by tracking 15 datacenters with consensus ranking, giving agencies and enterprises confidence in their ranking data.',
    features: [
      {
        category: 'Rank Tracking',
        name: 'Datacenter Coverage',
        rankpulse: '15 datacenters',
        competitor: 'Single datacenter'
      },
      {
        category: 'Rank Tracking',
        name: 'Consensus Ranking',
        rankpulse: 'yes',
        competitor: 'no'
      },
      {
        category: 'Rank Tracking',
        name: 'On-Demand Rank Checks',
        rankpulse: 'yes',
        competitor: 'yes',
        notes: 'AccuRanker is known for fast on-demand checks'
      },
      {
        category: 'Rank Tracking',
        name: 'SERP History',
        rankpulse: 'yes',
        competitor: 'yes'
      },
      {
        category: 'Enterprise',
        name: 'White Label Reports',
        rankpulse: 'yes',
        competitor: 'yes'
      },
      {
        category: 'Enterprise',
        name: 'API Access',
        rankpulse: 'yes',
        competitor: 'yes'
      },
      {
        category: 'Enterprise',
        name: 'Team Collaboration',
        rankpulse: 'yes',
        competitor: 'yes'
      },
      {
        category: 'Accuracy',
        name: 'Datacenter Spread Analysis',
        rankpulse: 'yes',
        competitor: 'no',
        notes: 'Unique to RankPulse'
      },
      {
        category: 'Integrations',
        name: 'Google Analytics',
        rankpulse: 'yes',
        competitor: 'yes'
      },
      {
        category: 'Integrations',
        name: 'Google Search Console',
        rankpulse: 'yes',
        competitor: 'yes'
      },
      {
        category: 'Pricing',
        name: 'Pricing Model',
        rankpulse: 'Per project',
        competitor: 'Per keyword',
        notes: 'Different pricing approaches'
      }
    ],
    pricing: {
      rankpulse: 'Starts at $29/month, priced per project with unlimited keywords',
      competitor: 'Starts at $129/month, priced per keyword tracked'
    },
    keyDifferentiators: [
      '15 datacenter tracking vs single datacenter',
      'Consensus ranking reduces false positives from datacenter volatility',
      'Project-based pricing vs per-keyword pricing',
      'Datacenter spread visualization for regional insights',
      'More affordable for agencies tracking many keywords'
    ],
    bestFor: {
      rankpulse: [
        'Agencies tracking many keywords per client',
        'Enterprise teams needing datacenter spread analysis',
        'Users requiring highest possible rank accuracy',
        'Teams monitoring international/multi-region rankings'
      ],
      competitor: [
        'Agencies needing fast on-demand rank checks',
        'Teams with smaller keyword portfolios',
        'Users prioritizing speed over multi-datacenter accuracy',
        'Established agencies using AccuRanker integrations'
      ]
    },
    datePublished: '2024-12-10',
    dateModified: '2025-01-12'
  }
];

export function getComparisonBySlug(slug: string): Comparison | undefined {
  return comparisons.find(comp => comp.slug === slug);
}

export function getAllCompetitors(): string[] {
  return comparisons.map(comp => comp.competitor);
}
