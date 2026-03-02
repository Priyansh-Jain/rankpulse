import { describe, it, expect } from 'vitest';
import {
  generateHid,
  canonicalizeUrl,
  normalizeKeyword,
  formatDate,
  formatPosition,
  formatNumber,
  formatChange,
  getPositionChange,
  cn,
} from '../utils';

// ---------------------------------------------------------------------------
// generateHid
// ---------------------------------------------------------------------------
describe('generateHid', () => {
  it('returns a 12-character hex string when no prefix is given', () => {
    const hid = generateHid();
    expect(hid).toMatch(/^[0-9a-f]{12}$/);
  });

  it('returns a prefixed id in the format prefix_<12 hex chars>', () => {
    const hid = generateHid('usr');
    expect(hid).toMatch(/^usr_[0-9a-f]{12}$/);
  });

  it('produces unique values on successive calls', () => {
    const ids = new Set(Array.from({ length: 50 }, () => generateHid()));
    expect(ids.size).toBe(50);
  });
});

// ---------------------------------------------------------------------------
// canonicalizeUrl
// ---------------------------------------------------------------------------
describe('canonicalizeUrl', () => {
  it('strips UTM parameters', () => {
    const input = 'https://example.com/page?utm_source=google&utm_medium=cpc&foo=bar';
    const result = canonicalizeUrl(input);
    expect(result).toBe('https://example.com/page?foo=bar');
  });

  it('strips all five UTM params', () => {
    const input =
      'https://example.com/?utm_source=a&utm_medium=b&utm_campaign=c&utm_term=d&utm_content=e';
    const result = canonicalizeUrl(input);
    expect(result).toBe('https://example.com/');
  });

  it('normalizes trailing slashes on paths', () => {
    expect(canonicalizeUrl('https://example.com/page/')).toBe('https://example.com/page');
    expect(canonicalizeUrl('https://example.com/page///')).toBe('https://example.com/page');
  });

  it('keeps root path as /', () => {
    expect(canonicalizeUrl('https://example.com/')).toBe('https://example.com/');
    expect(canonicalizeUrl('https://example.com')).toBe('https://example.com/');
  });

  it('lowercases hostname', () => {
    expect(canonicalizeUrl('https://EXAMPLE.COM/Path')).toBe('https://example.com/Path');
  });

  it('preserves port when present', () => {
    expect(canonicalizeUrl('https://example.com:8080/page')).toBe(
      'https://example.com:8080/page',
    );
  });

  it('trims leading and trailing whitespace from input', () => {
    expect(canonicalizeUrl('  https://example.com/page  ')).toBe('https://example.com/page');
  });

  it('throws Error on invalid URL', () => {
    expect(() => canonicalizeUrl('not-a-url')).toThrow('Invalid URL');
    expect(() => canonicalizeUrl('')).toThrow('Invalid URL');
  });
});

// ---------------------------------------------------------------------------
// normalizeKeyword
// ---------------------------------------------------------------------------
describe('normalizeKeyword', () => {
  it('lowercases the input', () => {
    expect(normalizeKeyword('SEO Tools')).toBe('seo tools');
  });

  it('trims whitespace', () => {
    expect(normalizeKeyword('  hello  ')).toBe('hello');
  });

  it('collapses multiple spaces into one', () => {
    expect(normalizeKeyword('seo   rank   tracker')).toBe('seo rank tracker');
  });

  it('removes special characters but keeps letters, numbers, hyphens, apostrophes', () => {
    expect(normalizeKeyword("it's a test-case!")).toBe("it's a test-case");
    expect(normalizeKeyword('price: $100')).toBe('price 100');
  });

  it('supports unicode letters', () => {
    expect(normalizeKeyword('Caf\u00e9 R\u00e9sum\u00e9')).toBe('caf\u00e9 r\u00e9sum\u00e9');
  });
});

// ---------------------------------------------------------------------------
// formatDate
// ---------------------------------------------------------------------------
describe('formatDate', () => {
  it('formats a valid date string', () => {
    // Use a fixed UTC date to avoid timezone issues
    const result = formatDate('2024-01-15T00:00:00Z');
    // Should contain Jan, 15, and 2024
    expect(result).toContain('Jan');
    expect(result).toContain('15');
    expect(result).toContain('2024');
  });

  it('formats a Date object', () => {
    const result = formatDate(new Date('2024-06-01T00:00:00Z'));
    expect(result).toContain('2024');
  });

  it('returns "--" for invalid date', () => {
    expect(formatDate('not-a-date')).toBe('--');
  });
});

// ---------------------------------------------------------------------------
// formatPosition
// ---------------------------------------------------------------------------
describe('formatPosition', () => {
  it('formats a number as #N', () => {
    expect(formatPosition(1)).toBe('#1');
    expect(formatPosition(42)).toBe('#42');
  });

  it('returns "--" for null', () => {
    expect(formatPosition(null)).toBe('--');
  });

  it('returns "--" for undefined', () => {
    expect(formatPosition(undefined)).toBe('--');
  });
});

// ---------------------------------------------------------------------------
// formatNumber
// ---------------------------------------------------------------------------
describe('formatNumber', () => {
  it('formats numbers with locale separators', () => {
    expect(formatNumber(1000)).toBe('1,000');
    expect(formatNumber(1234567)).toBe('1,234,567');
  });

  it('handles zero', () => {
    expect(formatNumber(0)).toBe('0');
  });

  it('returns "--" for NaN', () => {
    expect(formatNumber(NaN)).toBe('--');
  });
});

// ---------------------------------------------------------------------------
// formatChange
// ---------------------------------------------------------------------------
describe('formatChange', () => {
  it('prefixes positive numbers with +', () => {
    expect(formatChange(5)).toBe('+5');
  });

  it('returns "0" for zero', () => {
    expect(formatChange(0)).toBe('0');
  });

  it('keeps negative sign', () => {
    expect(formatChange(-3)).toBe('-3');
  });
});

// ---------------------------------------------------------------------------
// getPositionChange
// ---------------------------------------------------------------------------
describe('getPositionChange', () => {
  it('returns "up" when position improved (lower number)', () => {
    // previous=10, current=5 means moved up by 5
    const result = getPositionChange(5, 10);
    expect(result).toEqual({ direction: 'up', change: 5 });
  });

  it('returns "down" when position worsened (higher number)', () => {
    // previous=3, current=8 means moved down by 5
    const result = getPositionChange(8, 3);
    expect(result).toEqual({ direction: 'down', change: 5 });
  });

  it('returns "same" when position unchanged', () => {
    const result = getPositionChange(5, 5);
    expect(result).toEqual({ direction: 'same', change: 0 });
  });

  it('returns "new" when current is null', () => {
    const result = getPositionChange(null, 5);
    expect(result).toEqual({ direction: 'new', change: 0 });
  });

  it('returns "new" when previous is null', () => {
    const result = getPositionChange(5, null);
    expect(result).toEqual({ direction: 'new', change: 0 });
  });

  it('returns "new" when both are null', () => {
    const result = getPositionChange(null, null);
    expect(result).toEqual({ direction: 'new', change: 0 });
  });
});

// ---------------------------------------------------------------------------
// cn
// ---------------------------------------------------------------------------
describe('cn', () => {
  it('joins truthy class strings', () => {
    expect(cn('a', 'b', 'c')).toBe('a b c');
  });

  it('filters out falsy values', () => {
    expect(cn('a', false, undefined, null, '', 'b')).toBe('a b');
  });

  it('returns empty string when all values are falsy', () => {
    expect(cn(false, undefined, null)).toBe('');
  });
});
