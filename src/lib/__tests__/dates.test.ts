import { describe, expect, it } from "vitest";
import {
  addDaysUtcStr,
  daysUntil,
  defaultNextRenewalDate,
  formatDate,
  isValidCalendarDate,
  nextUpcomingRenewal,
  rollForward,
  rollForwardDateStr,
} from "../dates";

describe("date helpers", () => {
  it("validates real calendar dates", () => {
    expect(isValidCalendarDate("2026-05-01")).toBe(true);
    expect(isValidCalendarDate("2026-02-30")).toBe(false);
    expect(isValidCalendarDate("2024-02-29")).toBe(true);
    expect(isValidCalendarDate("2026-02-29")).toBe(false);
    expect(isValidCalendarDate("05-01-2026")).toBe(false);
  });

  it("computes UTC calendar day diffs without timezone drift", () => {
    expect(daysUntil("2026-05-01", "2026-05-01")).toBe(0);
    expect(daysUntil("2026-05-04", "2026-05-01")).toBe(3);
    expect(daysUntil("2026-04-29", "2026-05-01")).toBe(-2);
    expect(addDaysUtcStr("2026-05-01", -1)).toBe("2026-04-30");
  });

  it("rolls forward UTC date strings accurately including month-end clamping", () => {
    expect(rollForwardDateStr("2026-01-31", "monthly")).toBe("2026-02-28");
    expect(rollForwardDateStr("2026-05-01", "weekly")).toBe("2026-05-08");
    expect(rollForwardDateStr("2024-02-29", "yearly")).toBe("2025-02-28");
  });

  it("rolls Date instances forward via rollForward and nextUpcomingRenewal", () => {
    const start = new Date("2026-01-01T12:00:00Z");
    const rolled = rollForward(start, "monthly");
    expect(rolled.getUTCMonth()).toBe(1);

    const past = new Date("2026-01-01T00:00:00Z");
    const today = new Date("2026-03-15T00:00:00Z");
    const next = nextUpcomingRenewal(past, "monthly", today);
    expect(next.getTime()).toBeGreaterThanOrEqual(today.getTime());
  });

  it("formats calendar dates in UTC and computes default renewal date", () => {
    expect(formatDate("2026-05-01")).toBe("May 1, 2026");
    expect(defaultNextRenewalDate(new Date("2026-05-10T23:59:59Z"))).toBe("2026-06-10");
  });
});
