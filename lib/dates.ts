/**
 * Date utilities for RenewRadar.
 * All logic here is pure (no side effects) to keep it easily testable.
 */

/** Returns how many days from today until the target date (can be negative). */
export function daysUntil(targetDate: Date): number {
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetMidnight = new Date(
    targetDate.getFullYear(),
    targetDate.getMonth(),
    targetDate.getDate(),
  );
  const diffMs = targetMidnight.getTime() - todayMidnight.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

/** Urgency bucket used for badge colours in the UI. */
export type UrgencyLevel = 'critical' | 'warning' | 'upcoming' | 'ok' | 'expired';

export function urgencyLevel(renewalDate: Date): UrgencyLevel {
  const days = daysUntil(renewalDate);
  if (days < 0) return 'expired';
  if (days <= 7) return 'critical';
  if (days <= 30) return 'warning';
  if (days <= 90) return 'upcoming';
  return 'ok';
}

/** Human-readable label, e.g. "in 23 days" or "3 days overdue". */
export function renewalLabel(renewalDate: Date): string {
  const days = daysUntil(renewalDate);
  if (days === 0) return 'Renews today';
  if (days < 0) return `${Math.abs(days)} day${Math.abs(days) === 1 ? '' : 's'} overdue`;
  if (days === 1) return 'Renews tomorrow';
  return `in ${days} days`;
}

/** Format a date as a readable string, e.g. "15 Jan 2026". */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/** Format currency, defaulting to USD. */
export function formatCurrency(value: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Given a renewal date and a list of reminder windows (e.g. [90, 60, 30, 7]),
 * return which windows are "due today" — i.e. exactly N days before renewal.
 */
export function dueReminderWindows(renewalDate: Date, windows: number[]): number[] {
  const days = daysUntil(renewalDate);
  return windows.filter((w) => w === days);
}
