export interface GlossaryTerm {
  id: string;
  slug: string;
  term: string;
  category: 'seo-basics' | 'rank-tracking' | 'serp-features' | 'technical-seo' | 'google-infrastructure';
  shortDefinition: string;
  fullDefinition: string;
  usageExample?: string;
  relatedTerms: string[];
  datePublished: string;
  dateModified: string;
}

export const glossaryTerms: GlossaryTerm[] = [
  {
    id: '1',
    slug: 'serp',
    term: 'SERP (Search Engine Results Page)',
    category: 'seo-basics',
    shortDefinition: 'The page displayed by a search engine in response to a query.',
    fullDefinition: 'A Search Engine Results Page (SERP) is the list of results that a search engine returns after a user submits a search query. Modern SERPs contain both organic results and SERP features like featured snippets, knowledge panels, local packs, and paid advertisements. The composition and ranking of SERP results can vary significantly based on the user\'s location, search history, device type, and which Google datacenter processes the query.',
    usageExample: 'When tracking your rankings, it\'s important to monitor not just your position in the SERP, but also which SERP features appear for your target keywords.',
    relatedTerms: ['organic-results', 'serp-features', 'featured-snippet', 'local-pack'],
    datePublished: '2024-01-10',
    dateModified: '2025-01-15'
  },
  {
    id: '2',
    slug: 'datacenter',
    term: 'Google Datacenter',
    category: 'google-infrastructure',
    shortDefinition: 'A facility where Google stores and processes search data.',
    fullDefinition: 'Google operates multiple datacenters worldwide that serve search results. Each datacenter may show slightly different rankings due to index update timing, algorithm rollout variations, and infrastructure differences. When users perform a search, they\'re routed to a nearby datacenter, which means users in different locations may see different rankings for the same query. This datacenter spread is why multi-datacenter rank tracking is essential for accurate SEO monitoring.',
    usageExample: 'Our client\'s website ranked #3 in one datacenter but #12 in another, explaining why different customers saw different positions.',
    relatedTerms: ['datacenter-spread', 'consensus-ranking', 'rank-volatility'],
    datePublished: '2024-01-10',
    dateModified: '2025-01-20'
  },
  {
    id: '3',
    slug: 'consensus-ranking',
    term: 'Consensus Ranking',
    category: 'rank-tracking',
    shortDefinition: 'An aggregated ranking position calculated from multiple datacenter results.',
    fullDefinition: 'Consensus ranking is a methodology that checks your website\'s position across multiple Google datacenters and calculates a single, representative ranking. RankPulse uses a proprietary algorithm to compute consensus rankings from 15 datacenters, filtering out outliers and providing a more accurate view of your true search visibility. This approach eliminates false positives from temporary datacenter fluctuations and gives you confidence in your rank tracking data.',
    usageExample: 'Instead of showing you ranked #5 in one datacenter, consensus ranking shows you\'re consistently ranked between #4-6 across all datacenters, with a consensus position of #5.',
    relatedTerms: ['datacenter', 'datacenter-spread'],
    datePublished: '2024-01-12',
    dateModified: '2025-01-18'
  },
  {
    id: '4',
    slug: 'datacenter-spread',
    term: 'Datacenter Spread',
    category: 'rank-tracking',
    shortDefinition: 'The variation in rankings across different Google datacenters.',
    fullDefinition: 'Datacenter spread measures how much your rankings vary across different Google datacenters. A large spread (e.g., ranking #3 in one datacenter but #15 in another) indicates inconsistent search visibility and can signal technical SEO issues, ongoing algorithm updates, or regional targeting problems. Monitoring datacenter spread helps you identify and fix ranking inconsistencies before they impact overall traffic.',
    usageExample: 'After fixing our hreflang implementation, datacenter spread for our international pages decreased from 12 positions to 3 positions.',
    relatedTerms: ['datacenter', 'consensus-ranking', 'rank-volatility'],
    datePublished: '2024-01-12',
    dateModified: '2025-01-16'
  },
  {
    id: '5',
    slug: 'featured-snippet',
    term: 'Featured Snippet',
    category: 'serp-features',
    shortDefinition: 'A highlighted search result that appears above organic listings.',
    fullDefinition: 'A featured snippet is a selected search result that appears in a box at the top of Google\'s search results (position zero). It aims to answer the user\'s question directly within the SERP. Featured snippets can be paragraphs, lists, tables, or videos. Appearing in a featured snippet can significantly increase click-through rates and establish authority, though it may also reduce clicks if users get their answer directly in the SERP.',
    usageExample: 'Our blog post about "what is rank tracking" captured the featured snippet, increasing organic traffic by 112%.',
    relatedTerms: ['serp-features', 'serp'],
    datePublished: '2024-01-15',
    dateModified: '2025-01-10'
  },
  {
    id: '6',
    slug: 'local-pack',
    term: 'Local Pack',
    category: 'serp-features',
    shortDefinition: 'A set of local business results shown on the SERP with a map.',
    fullDefinition: 'The Local Pack (also called Map Pack or Snack Pack) displays local business listings with a map for location-based searches. It typically shows the top 3 local businesses relevant to the search query. Appearing in the local pack requires having a Google Business Profile and is crucial for local SEO success. Rankings in the local pack are determined by relevance, distance, and prominence.',
    usageExample: 'Our dental practice client optimized their Google Business Profile and now appears in the local pack for "dentist near me" in their area.',
    relatedTerms: ['serp-features', 'serp'],
    datePublished: '2024-01-15',
    dateModified: '2025-01-12'
  },
  {
    id: '7',
    slug: 'rank-volatility',
    term: 'Rank Volatility',
    category: 'rank-tracking',
    shortDefinition: 'Fluctuations in search rankings over time.',
    fullDefinition: 'Rank volatility refers to frequent changes in search rankings, either for individual keywords or across an entire website. High volatility can indicate algorithm updates, technical issues, increased competition, or datacenter variations. True rank volatility should be distinguished from temporary datacenter fluctuations by using consensus ranking methods that check multiple datacenters.',
    usageExample: 'During the Google core update, we saw significant rank volatility, with positions changing by 5-10 spots daily before stabilizing.',
    relatedTerms: ['algorithm-update', 'datacenter-spread', 'consensus-ranking'],
    datePublished: '2024-01-18',
    dateModified: '2025-01-14'
  },
  {
    id: '8',
    slug: 'organic-results',
    term: 'Organic Results',
    category: 'seo-basics',
    shortDefinition: 'Unpaid search results that appear based on relevance.',
    fullDefinition: 'Organic search results are website listings that appear naturally in search results based on their relevance to the search query, without payment to the search engine. These results are ranked by Google\'s algorithm considering hundreds of factors including content quality, backlinks, technical SEO, and user experience. Organic results are distinct from paid advertisements and appear below SERP features like featured snippets.',
    usageExample: 'Our SEO campaign increased organic traffic by 145% by improving our rankings in organic results for high-value keywords.',
    relatedTerms: ['serp', 'serp-features'],
    datePublished: '2024-01-10',
    dateModified: '2025-01-08'
  },
  {
    id: '9',
    slug: 'crawl-budget',
    term: 'Crawl Budget',
    category: 'technical-seo',
    shortDefinition: 'The number of pages Googlebot will crawl on your site within a given timeframe.',
    fullDefinition: 'Crawl budget is the number of pages Google will crawl and index on your website within a specific time period. For large websites, crawl budget optimization is crucial to ensure important pages are crawled frequently while preventing waste on low-value pages. Factors affecting crawl budget include site speed, server response time, site structure, duplicate content, and website authority.',
    usageExample: 'We optimized crawl budget by removing 5,000 low-value pages from the sitemap, resulting in more frequent crawling of our product pages.',
    relatedTerms: ['indexing', 'googlebot'],
    datePublished: '2024-01-20',
    dateModified: '2025-01-10'
  },
  {
    id: '10',
    slug: 'indexing',
    term: 'Indexing',
    category: 'technical-seo',
    shortDefinition: 'The process of adding web pages to a search engine\'s database.',
    fullDefinition: 'Indexing is the process by which search engines discover, crawl, and store web pages in their database. For a page to appear in search results, it must first be indexed. Google indexes pages by following links, reading sitemaps, and processing submitted URLs. Issues with indexing can prevent pages from ranking, making index monitoring essential for technical SEO.',
    usageExample: 'We discovered 2,000 product pages weren\'t indexed due to a robots.txt misconfiguration, explaining the drop in organic traffic.',
    relatedTerms: ['crawl-budget', 'googlebot'],
    datePublished: '2024-01-20',
    dateModified: '2025-01-15'
  },
  {
    id: '11',
    slug: 'serp-features',
    term: 'SERP Features',
    category: 'serp-features',
    shortDefinition: 'Enhanced results displayed on search engine results pages.',
    fullDefinition: 'SERP features are any results on a search engine results page that are not traditional organic results. Common SERP features include featured snippets, knowledge panels, local packs, image packs, video carousels, "People Also Ask" boxes, and shopping results. Optimizing for SERP features can dramatically increase visibility and click-through rates, often providing more exposure than ranking in traditional organic positions.',
    usageExample: 'By optimizing our content structure, we captured SERP features for 40% of our target keywords, increasing overall visibility.',
    relatedTerms: ['featured-snippet', 'local-pack', 'knowledge-panel', 'serp'],
    datePublished: '2024-01-25',
    dateModified: '2025-01-12'
  },
  {
    id: '12',
    slug: 'keyword-cannibalization',
    term: 'Keyword Cannibalization',
    category: 'seo-basics',
    shortDefinition: 'When multiple pages compete for the same keyword.',
    fullDefinition: 'Keyword cannibalization occurs when multiple pages on your website target the same keyword or search intent, causing them to compete against each other in search results. This can dilute ranking signals, confuse search engines about which page to rank, and ultimately harm your search visibility. The solution typically involves consolidating content, using clearer internal linking, or better differentiating page targeting.',
    usageExample: 'We identified three blog posts targeting "rank tracking tools" and consolidated them into one comprehensive guide, which now ranks #2.',
    relatedTerms: ['internal-linking', 'serp'],
    datePublished: '2024-02-01',
    dateModified: '2025-01-14'
  },
  {
    id: '13',
    slug: 'algorithm-update',
    term: 'Algorithm Update',
    category: 'seo-basics',
    shortDefinition: 'A change to Google\'s search ranking algorithm that affects how pages are ranked.',
    fullDefinition: 'Google algorithm updates are changes made to the search ranking algorithms that determine how websites are ranked in search results. Major updates like Core Updates, Helpful Content Update, and Spam Updates can cause significant ranking fluctuations. Understanding when updates occur helps SEO professionals distinguish between algorithm-driven rank changes and issues with their own websites.',
    usageExample: 'After the March core update, we saw significant rank volatility across our client portfolio, with some sites gaining 20+ positions while others dropped.',
    relatedTerms: ['rank-volatility', 'consensus-ranking', 'serp'],
    datePublished: '2024-02-05',
    dateModified: '2025-01-15'
  },
  {
    id: '14',
    slug: 'internal-linking',
    term: 'Internal Linking',
    category: 'technical-seo',
    shortDefinition: 'Links between pages on the same website that help users and search engines navigate.',
    fullDefinition: 'Internal linking refers to hyperlinks that connect pages within the same website. Effective internal linking helps distribute page authority, establishes site hierarchy, improves user navigation, and helps search engines understand the relationship between content. Strategic internal linking is crucial for SEO success, especially for large websites with complex content structures.',
    usageExample: 'We improved our internal linking by adding contextual links from high-authority blog posts to our product pages, resulting in a 23% increase in product page rankings.',
    relatedTerms: ['crawl-budget', 'indexing', 'keyword-cannibalization'],
    datePublished: '2024-02-10',
    dateModified: '2025-01-12'
  },
  {
    id: '15',
    slug: 'googlebot',
    term: 'Googlebot',
    category: 'technical-seo',
    shortDefinition: 'Google\'s web crawling bot that discovers and indexes web pages.',
    fullDefinition: 'Googlebot is Google\'s web crawler that systematically browses the internet to discover and index web pages. It follows links, reads sitemaps, and processes submitted URLs to add pages to Google\'s search index. Googlebot comes in two main versions: Googlebot Desktop and Googlebot Smartphone. Understanding how Googlebot interacts with your site is essential for technical SEO and ensuring proper indexation.',
    usageExample: 'Our server logs showed Googlebot was spending most of its crawl budget on low-value filtered pages instead of our core content.',
    relatedTerms: ['crawl-budget', 'indexing', 'serp'],
    datePublished: '2024-02-15',
    dateModified: '2025-01-10'
  },
  {
    id: '16',
    slug: 'knowledge-panel',
    term: 'Knowledge Panel',
    category: 'serp-features',
    shortDefinition: 'An information box appearing on Google SERPs with facts about entities.',
    fullDefinition: 'A Knowledge Panel is an information box that appears on Google search results, typically on the right side of desktop results. It displays key facts about people, places, organizations, and things pulled from Google\'s Knowledge Graph. Knowledge panels can include images, descriptions, social links, and related entities. They appear for branded searches and can significantly impact how users perceive an entity.',
    usageExample: 'After improving our company\'s Wikipedia presence and Google Business Profile, we finally triggered a Knowledge Panel for our brand name searches.',
    relatedTerms: ['serp-features', 'featured-snippet', 'serp'],
    datePublished: '2024-02-20',
    dateModified: '2025-01-08'
  }
];

export function getTermBySlug(slug: string): GlossaryTerm | undefined {
  return glossaryTerms.find(term => term.slug === slug);
}

export function getTermsByCategory(category: GlossaryTerm['category']): GlossaryTerm[] {
  return glossaryTerms.filter(term => term.category === category);
}

export function getAllCategories(): GlossaryTerm['category'][] {
  return ['seo-basics', 'rank-tracking', 'serp-features', 'technical-seo', 'google-infrastructure'];
}

export function searchTerms(query: string): GlossaryTerm[] {
  const lowercaseQuery = query.toLowerCase();
  return glossaryTerms.filter(term =>
    term.term.toLowerCase().includes(lowercaseQuery) ||
    term.shortDefinition.toLowerCase().includes(lowercaseQuery) ||
    term.fullDefinition.toLowerCase().includes(lowercaseQuery)
  );
}

export const categoryLabels = {
  'seo-basics': 'SEO Basics',
  'rank-tracking': 'Rank Tracking',
  'serp-features': 'SERP Features',
  'technical-seo': 'Technical SEO',
  'google-infrastructure': 'Google Infrastructure'
};
