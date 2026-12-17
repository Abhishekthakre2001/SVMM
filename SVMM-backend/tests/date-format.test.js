import { describe, expect, it } from '@jest/globals';
import { formatDisplayDate } from '../src/utils/date.js';

describe('display date formatting', () => {
  it('uses a zero-padded day and full month name for date-only values', () => {
    expect(formatDisplayDate('2026-01-02')).toBe('02 January 2026');
  });

  it('formats timestamps in the organization timezone without showing time', () => {
    expect(formatDisplayDate('2026-12-15T20:00:00.000Z')).toBe('16 December 2026');
  });

  it('returns a placeholder for invalid or missing values', () => {
    expect(formatDisplayDate('not-a-date')).toBe('-');
    expect(formatDisplayDate(null)).toBe('-');
  });
});
