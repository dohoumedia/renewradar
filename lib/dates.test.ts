import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  daysUntil,
  urgencyLevel,
  renewalLabel,
  dueReminderWindows,
  formatDate,
  formatCurrency,
} from './dates';

// Pin "today" to a fixed date so tests are deterministic
const TODAY = new Date('2026-05-06T12:00:00.000Z');

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(TODAY);
});

describe('daysUntil', () => {
  it('returns 0 for today', () => {
    expect(daysUntil(new Date('2026-05-06'))).toBe(0);
  });

  it('returns positive number for future dates', () => {
    expect(daysUntil(new Date('2026-05-13'))).toBe(7);
    expect(daysUntil(new Date('2026-06-05'))).toBe(30);
    expect(daysUntil(new Date('2026-08-04'))).toBe(90);
  });

  it('returns negative number for past dates', () => {
    expect(daysUntil(new Date('2026-04-29'))).toBe(-7);
  });
});

describe('urgencyLevel', () => {
  it('returns "expired" for past dates', () => {
    expect(urgencyLevel(new Date('2026-04-01'))).toBe('expired');
  });

  it('returns "critical" within 7 days', () => {
    expect(urgencyLevel(new Date('2026-05-06'))).toBe('critical'); // 0 days
    expect(urgencyLevel(new Date('2026-05-13'))).toBe('critical'); // 7 days
  });

  it('returns "warning" between 8–30 days', () => {
    expect(urgencyLevel(new Date('2026-05-14'))).toBe('warning'); // 8 days
    expect(urgencyLevel(new Date('2026-06-05'))).toBe('warning'); // 30 days
  });

  it('returns "upcoming" between 31–90 days', () => {
    expect(urgencyLevel(new Date('2026-06-06'))).toBe('upcoming'); // 31 days
    expect(urgencyLevel(new Date('2026-08-04'))).toBe('upcoming'); // 90 days
  });

  it('returns "ok" beyond 90 days', () => {
    expect(urgencyLevel(new Date('2026-08-05'))).toBe('ok'); // 91 days
  });
});

describe('renewalLabel', () => {
  it('says "Renews today" when 0 days away', () => {
    expect(renewalLabel(new Date('2026-05-06'))).toBe('Renews today');
  });

  it('says "Renews tomorrow" when 1 day away', () => {
    expect(renewalLabel(new Date('2026-05-07'))).toBe('Renews tomorrow');
  });

  it('returns "in N days" for future', () => {
    expect(renewalLabel(new Date('2026-05-13'))).toBe('in 7 days');
  });

  it('handles singular overdue', () => {
    expect(renewalLabel(new Date('2026-05-05'))).toBe('1 day overdue');
  });

  it('handles plural overdue', () => {
    expect(renewalLabel(new Date('2026-04-29'))).toBe('7 days overdue');
  });
});

describe('dueReminderWindows', () => {
  it('returns matching windows for today', () => {
    // If renewal is exactly 30 days away
    const renewal = new Date('2026-06-05');
    expect(dueReminderWindows(renewal, [90, 60, 30, 7])).toEqual([30]);
  });

  it('returns empty array when no window matches', () => {
    const renewal = new Date('2026-05-20'); // 14 days away
    expect(dueReminderWindows(renewal, [90, 60, 30, 7])).toEqual([]);
  });

  it('returns multiple matching windows (edge case)', () => {
    // Two windows on the same day — unlikely but handled
    const renewal = new Date('2026-06-05');
    expect(dueReminderWindows(renewal, [30, 30])).toEqual([30, 30]);
  });
});

describe('formatCurrency', () => {
  it('formats whole dollars', () => {
    expect(formatCurrency(2400)).toBe('$2,400');
  });

  it('handles zero', () => {
    expect(formatCurrency(0)).toBe('$0');
  });
});

describe('formatDate', () => {
  it('formats a date in readable format', () => {
    expect(formatDate(new Date('2026-08-15'))).toMatch(/15/);
    expect(formatDate(new Date('2026-08-15'))).toMatch(/Aug/);
    expect(formatDate(new Date('2026-08-15'))).toMatch(/2026/);
  });
});
