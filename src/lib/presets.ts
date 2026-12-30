import type { BillingCycle } from "./money";

export interface SubscriptionPreset {
  name: string;
  cost: number;
  currency: string;
  billingCycle: BillingCycle;
  categoryName: string;
}

export const SUBSCRIPTION_PRESETS: SubscriptionPreset[] = [
  { name: "Netflix", cost: 15.49, currency: "USD", billingCycle: "monthly", categoryName: "Streaming" },
  { name: "Spotify", cost: 11.99, currency: "USD", billingCycle: "monthly", categoryName: "Music" },
  { name: "ChatGPT Plus", cost: 20, currency: "USD", billingCycle: "monthly", categoryName: "Software" },
  { name: "Claude Pro", cost: 20, currency: "USD", billingCycle: "monthly", categoryName: "Software" },
  { name: "iCloud+", cost: 2.99, currency: "USD", billingCycle: "monthly", categoryName: "Cloud" },
  { name: "YouTube Premium", cost: 13.99, currency: "USD", billingCycle: "monthly", categoryName: "Streaming" },
  { name: "Figma", cost: 15, currency: "USD", billingCycle: "monthly", categoryName: "Software" },
  { name: "Notion", cost: 10, currency: "USD", billingCycle: "monthly", categoryName: "Software" },
  { name: "Adobe CC", cost: 59.99, currency: "USD", billingCycle: "monthly", categoryName: "Software" },
  { name: "GitHub Copilot", cost: 10, currency: "USD", billingCycle: "monthly", categoryName: "Software" },
  { name: "Xbox Game Pass", cost: 19.99, currency: "USD", billingCycle: "monthly", categoryName: "Gaming" },
  { name: "Dropbox", cost: 11.99, currency: "USD", billingCycle: "monthly", categoryName: "Cloud" },
];
