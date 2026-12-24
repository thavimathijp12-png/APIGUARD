import { describe, it, expect } from 'vitest';
import { formatLatency, formatNumber, formatPercent, formatRelativeTime } from '../formatters';

describe('formatters utilities', () => {
  it('formats numbers with thousands separators', () => {
    expect(formatNumber(1284)).toBe('1,284');
    expect(formatNumber(0)).toBe('0');
    expect(formatNumber(Number.NaN)).toBe('—');
  });

  it('formats percentages with configured decimals', () => {
    expect(formatPercent(99.9412)).toBe('99.94%');
    expect(formatPercent(96.8, 1)).toBe('96.8%');
    expect(formatPercent(null)).toBe('—');
  });

  it('formats latency in ms or seconds', () => {
    expect(formatLatency(142)).toBe('142 ms');
    expect(formatLatency(1250)).toBe('1.25s');
    expect(formatLatency(undefined)).toBe('—');
  });

  it('formats relative time safely', () => {
    expect(formatRelativeTime('')).toBe('—');
    expect(formatRelativeTime('not-a-date')).toBe('not-a-date');
    expect(formatRelativeTime(new Date(Date.now() - 10_000).toISOString())).toBe('Just now');
    expect(formatRelativeTime(new Date(Date.now() - 5 * 60_000).toISOString())).toBe('5m ago');
  });
});
