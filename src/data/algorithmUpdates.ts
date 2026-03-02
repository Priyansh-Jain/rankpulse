export interface AlgorithmUpdate {
  date: string;
  name: string;
  type: 'core' | 'spam' | 'helpful_content' | 'link' | 'product_reviews' | 'local' | 'other';
  description: string;
}

export const algorithmUpdates: AlgorithmUpdate[] = [
  { date: '2024-12-19', name: 'December 2024 Spam Update', type: 'spam', description: 'Google spam update targeting link spam and low-quality content.' },
  { date: '2024-11-11', name: 'November 2024 Core Update', type: 'core', description: 'Broad core algorithm update affecting all search results.' },
  { date: '2024-08-15', name: 'August 2024 Core Update', type: 'core', description: 'Broad core algorithm update focused on content quality.' },
  { date: '2024-06-20', name: 'June 2024 Spam Update', type: 'spam', description: 'Targeting spammy practices including AI-generated spam.' },
  { date: '2024-05-14', name: 'May 2024 AI Overview Launch', type: 'other', description: 'AI Overviews rolled out broadly in Google Search.' },
  { date: '2024-03-05', name: 'March 2024 Core Update', type: 'core', description: 'Major core update with helpful content system integration.' },
  { date: '2024-03-05', name: 'March 2024 Spam Update', type: 'spam', description: 'Simultaneous spam update targeting scaled content abuse.' },
  { date: '2023-11-08', name: 'November 2023 Reviews Update', type: 'product_reviews', description: 'Reviews system update expanding beyond product reviews.' },
  { date: '2023-11-02', name: 'November 2023 Core Update', type: 'core', description: 'Broad core algorithm update.' },
  { date: '2023-10-05', name: 'October 2023 Spam Update', type: 'spam', description: 'Targeting cloaking and other spam techniques.' },
  { date: '2023-10-04', name: 'October 2023 Core Update', type: 'core', description: 'Broad core algorithm update.' },
  { date: '2023-09-14', name: 'September 2023 Helpful Content Update', type: 'helpful_content', description: 'Improved classifier for helpful content signals.' },
  { date: '2023-08-22', name: 'August 2023 Core Update', type: 'core', description: 'Broad core algorithm update.' },
  { date: '2023-04-12', name: 'April 2023 Reviews Update', type: 'product_reviews', description: 'Reviews system update for more types of reviews.' },
  { date: '2023-03-15', name: 'March 2023 Core Update', type: 'core', description: 'Broad core algorithm update.' },
  { date: '2023-02-21', name: 'February 2023 Product Reviews Update', type: 'product_reviews', description: 'Improvements to product review rankings.' },
  { date: '2022-12-14', name: 'December 2022 Link Spam Update', type: 'link', description: 'SpamBrain-powered link spam neutralization.' },
  { date: '2022-12-05', name: 'December 2022 Helpful Content Update', type: 'helpful_content', description: 'Helpful content update expanding to all languages.' },
  { date: '2022-10-19', name: 'October 2022 Spam Update', type: 'spam', description: 'Global spam update in multiple languages.' },
  { date: '2022-09-12', name: 'September 2022 Core Update', type: 'core', description: 'Broad core algorithm update.' },
  { date: '2022-08-25', name: 'August 2022 Helpful Content Update', type: 'helpful_content', description: 'Initial launch of the helpful content system.' },
  { date: '2025-03-13', name: 'March 2025 Core Update', type: 'core', description: 'Broad core algorithm update focused on quality signals.' },
  { date: '2025-06-10', name: 'June 2025 Spam Update', type: 'spam', description: 'Targeting AI-generated spam and link manipulation.' },
  { date: '2025-08-20', name: 'August 2025 Core Update', type: 'core', description: 'Broad core update with emphasis on E-E-A-T signals.' },
  { date: '2025-11-04', name: 'November 2025 Core Update', type: 'core', description: 'Year-end core update improving content quality assessment.' },
];

export const updateTypeColors: Record<AlgorithmUpdate['type'], string> = {
  core: '#EF4444',
  spam: '#F59E0B',
  helpful_content: '#22C55E',
  link: '#8B5CF6',
  product_reviews: '#06B6D4',
  local: '#EC4899',
  other: '#6B7280',
};

export const updateTypeLabels: Record<AlgorithmUpdate['type'], string> = {
  core: 'Core Update',
  spam: 'Spam Update',
  helpful_content: 'Helpful Content',
  link: 'Link Spam',
  product_reviews: 'Reviews',
  local: 'Local',
  other: 'Other',
};
