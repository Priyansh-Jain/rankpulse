export interface Example {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: 'serp-tracking' | 'rank-monitoring' | 'seo-strategy' | 'datacenter-analysis';
  industry?: string;
  challenge: string;
  solution: string;
  results: string[];
  metrics?: {
    label: string;
    before: string;
    after: string;
  }[];
  keyFeatures: string[];
  screenshot?: string;
  datePublished: string;
  dateModified: string;
}

export const examples: Example[] = [
  {
    id: '1',
    slug: 'ecommerce-product-rank-tracking',
    title: 'E-commerce Product Page Rank Tracking',
    description: 'How an online retailer used multi-datacenter tracking to identify ranking inconsistencies across regions and optimize for local search.',
    category: 'rank-monitoring',
    industry: 'E-commerce',
    challenge: 'An online furniture retailer noticed their product pages ranked differently depending on customer location. Standard rank trackers only showed results from one datacenter, masking regional variations.',
    solution: 'Implemented RankPulse to track 50 high-value product pages across all 15 Google datacenters. Discovered 12-position average spread for key terms like "modern office chair" and "ergonomic desk."',
    results: [
      'Identified 23 product pages with severe datacenter spread (>10 positions)',
      'Optimized content and technical SEO for underperforming regions',
      'Reduced average datacenter spread from 12 to 4 positions within 60 days',
      'Increased organic traffic by 34% from previously underperforming regions'
    ],
    metrics: [
      { label: 'Average Datacenter Spread', before: '12 positions', after: '4 positions' },
      { label: 'Regional Organic Traffic', before: 'Baseline', after: '+34%' },
      { label: 'Pages with >10 Position Spread', before: '23 pages', after: '3 pages' }
    ],
    keyFeatures: ['Multi-datacenter tracking', 'Consensus ranking', 'Datacenter spread alerts'],
    datePublished: '2024-12-15',
    dateModified: '2025-01-20'
  },
  {
    id: '2',
    slug: 'saas-content-marketing-tracking',
    title: 'SaaS Content Marketing Performance Tracking',
    description: 'A B2B SaaS company tracked 200+ blog posts to identify content decay and optimize their content refresh strategy.',
    category: 'rank-monitoring',
    industry: 'SaaS',
    challenge: 'Content marketing team published 200+ blog posts but lacked visibility into which content was declining in rankings and needed refreshing.',
    solution: 'Set up automated monitoring for all blog posts with weekly rank checks. Created custom alerts for any post dropping >3 positions week-over-week.',
    results: [
      'Received automatic alerts for 47 posts experiencing rank decline',
      'Prioritized content refresh based on traffic potential',
      'Updated and republished 28 high-priority posts',
      'Recovered rankings for 24 posts, with average +8 position improvement'
    ],
    metrics: [
      { label: 'Posts Monitored', before: '0', after: '200+' },
      { label: 'Rank Decline Detection', before: 'Manual monthly check', after: 'Automatic weekly alerts' },
      { label: 'Average Position Recovery', before: 'N/A', after: '+8 positions' }
    ],
    keyFeatures: ['Bulk keyword monitoring', 'Automated rank decline alerts', 'Historical rank data'],
    datePublished: '2024-11-20',
    dateModified: '2025-01-15'
  },
  {
    id: '3',
    slug: 'local-seo-multi-location-tracking',
    title: 'Local SEO Multi-Location Tracking',
    description: 'A dental practice chain with 12 locations used datacenter tracking to optimize local search performance across different geographic markets.',
    category: 'serp-tracking',
    industry: 'Healthcare',
    challenge: 'Dental practice chain needed to track "dentist near me" and related terms for each location, but standard tools showed inconsistent results.',
    solution: 'Leveraged multi-datacenter tracking as a proxy for geographic variation. Tracked each location landing page for location-specific keywords across all datacenters to identify pattern.',
    results: [
      'Discovered 3 locations with severe ranking inconsistencies',
      'Identified technical SEO issues causing datacenter spread',
      'Fixed duplicate content and local schema markup problems',
      'Improved average local pack rankings by 2.3 positions'
    ],
    metrics: [
      { label: 'Locations Monitored', before: '12', after: '12' },
      { label: 'Average Local Pack Position', before: '6.2', after: '3.9' },
      { label: 'Locations in Top 3', before: '3 of 12', after: '9 of 12' }
    ],
    keyFeatures: ['Multi-datacenter analysis', 'Location-specific tracking', 'Technical SEO insights'],
    datePublished: '2024-10-10',
    dateModified: '2025-01-10'
  },
  {
    id: '4',
    slug: 'algorithm-update-impact-analysis',
    title: 'Google Algorithm Update Impact Analysis',
    description: 'An SEO agency tracked client websites during a major Google update to quantify impact and prioritize recovery efforts.',
    category: 'seo-strategy',
    industry: 'Agency',
    challenge: 'During Google core algorithm update, agency needed to quickly assess impact across 40 client websites and 2,000+ tracked keywords.',
    solution: 'Used consensus ranking to eliminate datacenter volatility noise. Compared pre-update vs post-update consensus positions to identify true ranking changes vs temporary fluctuations.',
    results: [
      'Identified 8 clients with genuine ranking losses (not datacenter volatility)',
      'Determined 4 clients actually improved during update',
      'Eliminated false alarms from 12 clients showing temporary fluctuations',
      'Prioritized recovery efforts on truly affected clients'
    ],
    metrics: [
      { label: 'Clients Analyzed', before: '40', after: '40' },
      { label: 'True Negative Impact', before: 'Unknown', after: '8 clients' },
      { label: 'False Alarms Eliminated', before: 'Many', after: '12 clients cleared' }
    ],
    keyFeatures: ['Consensus ranking algorithm', 'Historical comparison', 'Bulk keyword tracking'],
    datePublished: '2024-09-05',
    dateModified: '2024-12-20'
  },
  {
    id: '5',
    slug: 'competitive-serp-analysis',
    title: 'Competitive SERP Analysis and Gap Identification',
    description: 'A fintech startup used instant SERP checks to analyze competitor rankings and identify keyword opportunities.',
    category: 'serp-tracking',
    industry: 'Fintech',
    challenge: 'Needed to understand why competitors consistently outranked them for high-value commercial keywords despite similar domain authority.',
    solution: 'Performed instant SERP checks for 100+ competitive keywords. Analyzed SERP features, top-ranking content, and datacenter consistency of competitor pages.',
    results: [
      'Discovered competitors had 73% featured snippet coverage vs 12%',
      'Identified content gaps in comparison and "best of" queries',
      'Restructured content strategy to target SERP features',
      'Achieved 41% featured snippet coverage within 90 days'
    ],
    metrics: [
      { label: 'Featured Snippet Coverage', before: '12%', after: '41%' },
      { label: 'Competitive Keywords Analyzed', before: '0', after: '100+' },
      { label: 'SERP Feature Visibility', before: 'Low', after: 'High' }
    ],
    keyFeatures: ['Instant SERP check', 'SERP feature analysis', 'Competitor tracking'],
    datePublished: '2024-08-15',
    dateModified: '2025-01-05'
  },
  {
    id: '6',
    slug: 'international-seo-datacenter-targeting',
    title: 'International SEO Datacenter Targeting',
    description: 'A global SaaS company optimized their international pages by understanding how different datacenters serve different geographic regions.',
    category: 'datacenter-analysis',
    industry: 'SaaS',
    challenge: 'International pages showed inconsistent rankings across regions, with customers in APAC seeing different results than US customers for the same search terms.',
    solution: 'Mapped datacenter results to likely geographic regions. Tracked region-specific landing pages across all datacenters to identify optimization opportunities.',
    results: [
      'Created datacenter-to-region mapping based on IP geolocation patterns',
      'Optimized hreflang implementation for better regional targeting',
      'Reduced regional ranking variation by 58%',
      'Increased international organic traffic by 47%'
    ],
    metrics: [
      { label: 'Regional Ranking Variation', before: 'High', after: '-58%' },
      { label: 'International Organic Traffic', before: 'Baseline', after: '+47%' },
      { label: 'Hreflang Errors', before: '23', after: '0' }
    ],
    keyFeatures: ['15 datacenter coverage', 'Datacenter spread analysis', 'International SEO tracking'],
    datePublished: '2024-07-22',
    dateModified: '2024-12-10'
  },
  {
    id: '7',
    slug: 'ai-overview-impact-tracking',
    title: 'AI Overview Impact on Organic Click-Through Rate',
    description: 'A publisher tracked keywords before and after AI Overview rollout to quantify traffic impact and adjust content strategy.',
    category: 'seo-strategy',
    industry: 'Publishing',
    challenge: 'Google AI Overviews began appearing for many of their top-ranking informational keywords, but impact on organic traffic was unclear.',
    solution: 'Tagged all keywords by AI Overview presence. Tracked consensus rankings and compared CTR data before/after AI Overview appearance.',
    results: [
      'Quantified 32% CTR decline for keywords with AI Overviews',
      'Identified query types most impacted (how-to, definition, comparison)',
      'Shifted content strategy toward transactional and commercial queries',
      'Maintained overall organic traffic despite AI Overview expansion'
    ],
    metrics: [
      { label: 'Keywords with AI Overviews', before: '12%', after: '43%' },
      { label: 'CTR Impact (AI Overview keywords)', before: 'Baseline', after: '-32%' },
      { label: 'Overall Organic Traffic', before: 'Baseline', after: 'Maintained' }
    ],
    keyFeatures: ['AI Overview tracking', 'SERP feature monitoring', 'Historical data analysis'],
    datePublished: '2024-11-30',
    dateModified: '2025-01-22'
  },
  {
    id: '8',
    slug: 'technical-seo-indexing-monitoring',
    title: 'Technical SEO Indexing and Crawl Budget Optimization',
    description: 'A large e-commerce site used indexing monitoring to identify crawl budget waste and improve indexation of high-value pages.',
    category: 'serp-tracking',
    industry: 'E-commerce',
    challenge: 'With 50,000+ product pages, many high-value pages were not being indexed while low-value pages were consuming crawl budget.',
    solution: 'Monitored indexation status of all priority URLs. Identified patterns in non-indexed pages and optimized internal linking and sitemap strategy.',
    results: [
      'Discovered 3,200 high-value pages were not indexed',
      'Identified 8,400 low-value pages consuming crawl budget',
      'Improved internal linking to priority pages',
      'Increased indexed high-value pages by 89% within 45 days'
    ],
    metrics: [
      { label: 'High-Value Pages Indexed', before: '4,100', after: '7,750' },
      { label: 'Crawl Budget Waste', before: '8,400 low-value pages', after: '1,200 pages' },
      { label: 'Organic Traffic', before: 'Baseline', after: '+28%' }
    ],
    keyFeatures: ['URL indexing monitoring', 'Bulk URL tracking', 'Crawl budget insights'],
    datePublished: '2024-06-12',
    dateModified: '2024-12-05'
  }
];

export function getExampleBySlug(slug: string): Example | undefined {
  return examples.find(ex => ex.slug === slug);
}

export function getExamplesByCategory(category: Example['category']): Example[] {
  return examples.filter(ex => ex.category === category);
}

export function getExamplesByIndustry(industry: string): Example[] {
  return examples.filter(ex => ex.industry?.toLowerCase() === industry.toLowerCase());
}

export function getAllCategories(): Example['category'][] {
  return ['serp-tracking', 'rank-monitoring', 'seo-strategy', 'datacenter-analysis'];
}

export function getAllIndustries(): string[] {
  const industries = new Set(examples.map(ex => ex.industry).filter(Boolean));
  return Array.from(industries) as string[];
}
