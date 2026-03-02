export function generateHid(prefix: string = ''): string {
  const array = new Uint8Array(8);
  crypto.getRandomValues(array);
  const hex = Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('');
  return prefix ? `${prefix}_${hex.slice(0, 12)}` : hex.slice(0, 12);
}

export function canonicalizeUrl(input: string): string {
  try {
    const url = new URL(input.trim());
    const host = url.hostname.toLowerCase();
    const port = url.port ? `:${url.port}` : '';
    const params = new URLSearchParams(url.search);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach(k => params.delete(k));
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const query = params.toString() ? `?${params.toString()}` : '';
    return `${url.protocol}//${host}${port}${path}${query}`;
  } catch {
    throw new Error('Invalid URL');
  }
}

export function normalizeKeyword(keyword: string): string {
  return keyword
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[^\p{L}\p{N}\s\-']/gu, '');
}

export function formatDate(date: string | Date): string {
  const d = new Date(date);
  if (isNaN(d.getTime())) return '--';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatPosition(position: number | null | undefined): string {
  if (position == null) return '--';
  return `#${position}`;
}

export function formatNumber(num: number): string {
  if (num == null || isNaN(num)) return '--';
  return num.toLocaleString('en-US');
}

export function formatChange(change: number): string {
  if (change === 0) return '0';
  return change > 0 ? `+${change}` : `${change}`;
}

export function formatDateTime(date: string | Date): string {
  const d = new Date(date);
  if (isNaN(d.getTime())) return '--';
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function getPositionChange(current: number | null, previous: number | null): {
  direction: 'up' | 'down' | 'same' | 'new';
  change: number;
} {
  if (current === null) return { direction: 'new', change: 0 };
  if (previous === null) return { direction: 'new', change: 0 };

  const change = previous - current;
  if (change > 0) return { direction: 'up', change };
  if (change < 0) return { direction: 'down', change: Math.abs(change) };
  return { direction: 'same', change: 0 };
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function rankColor(delta: number): string {
  if (delta > 0) return 'text-success';
  if (delta < 0) return 'text-danger';
  return 'text-neutral';
}

export function rankBgColor(delta: number): string {
  if (delta > 0) return 'bg-success/10';
  if (delta < 0) return 'bg-danger/10';
  return 'bg-neutral/10';
}

export function confidenceColor(confidence: number): string {
  if (confidence >= 80) return 'text-success';
  if (confidence >= 50) return 'text-warning';
  return 'text-danger';
}

export function statusColor(status: 'normal' | 'warning' | 'error' | 'success'): string {
  switch (status) {
    case 'success': return 'text-success';
    case 'warning': return 'text-warning';
    case 'error': return 'text-danger';
    default: return 'text-neutral';
  }
}
