import { describe, expect, it } from "vitest";
import { subscriptionsToCsv } from "../csv";

describe("CSV export", () => {
  it("escapes commas, quotes, and newlines", () => {
    const csv = subscriptionsToCsv([
      {
        name: 'Acme, "Pro"',
        cost: "19.99",
        currency: "USD",
        billingCycle: "monthly",
        nextRenewal: "2026-06-01",
        category: "Software",
        isActive: true,
        notes: "Line 1\nLine 2",
      },
    ]);
    expect(csv).toContain('"Acme, ""Pro"""');
    expect(csv).toContain('"Line 1\nLine 2"');
  });

  it("neutralizes spreadsheet formula injection prefixes", () => {
    const csv = subscriptionsToCsv([
      {
        name: "=CMD('calc')",
        cost: "10.00",
        currency: "USD",
        billingCycle: "monthly",
        nextRenewal: "2026-06-01",
        category: "+SUM(1,2)",
        isActive: false,
        notes: "@evil-formula",
      },
    ]);
    expect(csv).toContain("'=CMD('calc')");
    expect(csv).toContain("'+SUM(1,2)");
    expect(csv).toContain("'@evil-formula");
  });
});
