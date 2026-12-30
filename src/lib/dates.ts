import { addDays, addMonths, addWeeks, addYears, differenceInCalendarDays } from "date-fns";
import type { BillingCycle } from "./money";

const MS_PER_DAY = 86_400_000;

function parseDateParts(dateStr: string): [number, number, number] {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) {
    throw new Error(`Invalid date string: ${dateStr}`);
  }
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function toUtcDate(dateStr: string): Date {
  const [y, m, d] = parseDateParts(dateStr);
  return new Date(Date.UTC(y, m - 1, d));
}

function formatUtcDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function todayUtcStr(now = new Date()): string {
  return formatUtcDate(now);
}

export function addDaysUtcStr(dateStr: string, days: number): string {
  const dt = toUtcDate(dateStr);
  dt.setUTCDate(dt.getUTCDate() + days);
  return formatUtcDate(dt);
}

export function isValidCalendarDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = parseDateParts(dateStr);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function rollForward(renewal: Date, cycle: BillingCycle): Date {
  switch (cycle) {
    case "weekly":
      return addWeeks(renewal, 1);
    case "monthly":
      return addMonths(renewal, 1);
    case "yearly":
      return addYears(renewal, 1);
  }
}

/** Pure UTC calendar arithmetic for advancing a `yyyy-MM-dd` renewal date by one cycle. */
export function rollForwardDateStr(dateStr: string, cycle: BillingCycle): string {
  const [y, m, d] = parseDateParts(dateStr);
  if (cycle === "weekly") {
    return addDaysUtcStr(dateStr, 7);
  }
  const monthsToAdd = cycle === "monthly" ? 1 : 12;
  const targetYear = y + Math.floor((m - 1 + monthsToAdd) / 12);
  const targetMonthIndex = (m - 1 + monthsToAdd) % 12;
  const lastDay = new Date(Date.UTC(targetYear, targetMonthIndex + 1, 0)).getUTCDate();
  const clampedDay = Math.min(d, lastDay);
  return formatUtcDate(new Date(Date.UTC(targetYear, targetMonthIndex, clampedDay)));
}

/** Default next renewal date for new subscriptions: one month from today (UTC). */
export function defaultNextRenewalDate(now = new Date()): string {
  return rollForwardDateStr(todayUtcStr(now), "monthly");
}

/** Advance a renewal date until it is today or later. */
export function nextUpcomingRenewal(renewal: Date, cycle: BillingCycle, today = new Date()): Date {
  let next = renewal;
  const guard = 500;
  let i = 0;
  while (differenceInCalendarDays(next, today) < 0 && i < guard) {
    next = rollForward(next, cycle);
    i++;
  }
  return next;
}

/** Timezone-safe calendar day difference between a `yyyy-MM-dd` date and today. */
export function daysUntil(dateStr: string, today: Date | string = new Date()): number {
  const targetMs = toUtcDate(dateStr).getTime();
  const todayStr = typeof today === "string" ? today : todayUtcStr(today);
  const todayMs = toUtcDate(todayStr).getTime();
  return Math.round((targetMs - todayMs) / MS_PER_DAY);
}

/** Format a calendar date (`yyyy-MM-dd`) in UTC so it never shifts across timezones. */
export function formatDate(dateStr: string): string {
  return toUtcDate(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function addUtcDaysFromNow(days: number, now = new Date()): string {
  return addDaysUtcStr(todayUtcStr(now), days);
}

// Re-export unused helper guard avoided — keep date-fns addDays available internally if needed
export { addDays };
