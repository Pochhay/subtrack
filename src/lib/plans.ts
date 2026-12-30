export const FREE_SUBSCRIPTION_LIMIT = 5;

export function canAddSubscription(plan: "free" | "pro", currentCount: number): boolean {
  return plan === "pro" || currentCount < FREE_SUBSCRIPTION_LIMIT;
}
