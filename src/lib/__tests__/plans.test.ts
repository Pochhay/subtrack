import { describe, expect, it } from "vitest";
import { canAddSubscription, FREE_SUBSCRIPTION_LIMIT } from "../plans";

describe("plan limits", () => {
  it("enforces the free subscription limit", () => {
    expect(canAddSubscription("free", 0)).toBe(true);
    expect(canAddSubscription("free", FREE_SUBSCRIPTION_LIMIT - 1)).toBe(true);
    expect(canAddSubscription("free", FREE_SUBSCRIPTION_LIMIT)).toBe(false);
    expect(canAddSubscription("free", FREE_SUBSCRIPTION_LIMIT + 3)).toBe(false);
  });

  it("allows unlimited subscriptions on pro", () => {
    expect(canAddSubscription("pro", 0)).toBe(true);
    expect(canAddSubscription("pro", 100)).toBe(true);
  });
});
