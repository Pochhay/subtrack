import { describe, expect, it } from "vitest";
import { preferencesSchema, subscriptionSchema, uuidSchema } from "../validations";

describe("validation schemas", () => {
  it("validates a correct subscription payload", () => {
    const parsed = subscriptionSchema.safeParse({
      name: "  Spotify  ",
      cost: "11.99",
      currency: "usd",
      billingCycle: "monthly",
      nextRenewal: "2026-05-15",
      categoryId: "2",
      notes: "Family plan",
      isActive: true,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBe("Spotify");
      expect(parsed.data.cost).toBe(11.99);
      expect(parsed.data.categoryId).toBe(2);
    }
  });

  it("rejects invalid cost, currency, and impossible calendar dates", () => {
    expect(
      subscriptionSchema.safeParse({
        name: "Bad",
        cost: "-5",
        currency: "US",
        billingCycle: "monthly",
        nextRenewal: "2026-02-30",
        isActive: true,
      }).success,
    ).toBe(false);
  });

  it("validates user preferences within reminder bounds", () => {
    const ok = preferencesSchema.safeParse({
      defaultCurrency: "eur",
      remindersEnabled: true,
      reminderDays: "7",
    });
    expect(ok.success).toBe(true);
    if (ok.success) {
      expect(ok.data.defaultCurrency).toBe("EUR");
      expect(ok.data.reminderDays).toBe(7);
    }

    expect(
      preferencesSchema.safeParse({
        defaultCurrency: "USD",
        remindersEnabled: true,
        reminderDays: 30,
      }).success,
    ).toBe(false);
  });

  it("validates UUID strings", () => {
    expect(uuidSchema.safeParse("550e8400-e29b-41d4-a716-446655440000").success).toBe(true);
    expect(uuidSchema.safeParse("not-a-uuid").success).toBe(false);
  });
});
