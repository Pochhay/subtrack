import { describe, expect, it } from "vitest";
import {
  formatMoney,
  monthlyCost,
  normalizeCurrencyCode,
  totalMonthly,
  totalsByCurrency,
  yearlyCost,
} from "../money";

describe("money helpers", () => {
  it("normalizes weekly, monthly, and yearly billing cycles", () => {
    expect(monthlyCost(10, "weekly")).toBeCloseTo((10 * 52) / 12, 5);
    expect(monthlyCost(15.99, "monthly")).toBeCloseTo(15.99, 5);
    expect(monthlyCost(120, "yearly")).toBeCloseTo(10, 5);
    expect(yearlyCost(10, "monthly")).toBeCloseTo(120, 5);
  });

  it("sums only active subscriptions in totalMonthly", () => {
    const total = totalMonthly([
      { cost: "10.00", billingCycle: "monthly", isActive: true },
      { cost: "120.00", billingCycle: "yearly", isActive: true },
      { cost: "50.00", billingCycle: "monthly", isActive: false },
    ]);
    expect(total).toBeCloseTo(20, 5);
  });

  it("groups active subscriptions by currency descending", () => {
    const grouped = totalsByCurrency([
      { cost: "10.00", billingCycle: "monthly", currency: "EUR", isActive: true },
      { cost: "20.00", billingCycle: "monthly", currency: "usd", isActive: true },
      { cost: "120.00", billingCycle: "yearly", currency: "USD", isActive: true },
      { cost: "99.00", billingCycle: "monthly", currency: "GBP", isActive: false },
    ]);
    expect(grouped).toEqual([
      { currency: "USD", monthly: 30, yearly: 360 },
      { currency: "EUR", monthly: 10, yearly: 120 },
    ]);
  });

  it("safely falls back to USD on malformed currency codes", () => {
    expect(normalizeCurrencyCode("bad")).toBe("BAD");
    expect(normalizeCurrencyCode("invalid!")).toBe("USD");
    expect(formatMoney(12.5, "123")).toBe("$12.50");
    expect(formatMoney(12.5, "eur")).toContain("12.50");
  });
});
