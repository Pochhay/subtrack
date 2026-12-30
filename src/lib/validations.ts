import { z } from "zod";
import { isValidCalendarDate } from "./dates";

export const uuidSchema = z.string().uuid("Invalid subscription ID");

export const subscriptionSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  cost: z.coerce
    .number()
    .positive("Cost must be greater than 0")
    .max(1_000_000, "Cost too large"),
  // ISO 4217 shape only — anything else reaches Intl.NumberFormat and throws
  currency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/, "Currency must be a 3-letter code")
    .default("USD"),
  billingCycle: z.enum(["weekly", "monthly", "yearly"]),
  nextRenewal: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a renewal date")
    .refine(isValidCalendarDate, "Pick a valid calendar date"),
  categoryId: z.coerce.number().int().positive().optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
  isActive: z.boolean().default(true),
});

export const preferencesSchema = z.object({
  defaultCurrency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/, "Pick a valid currency")
    .transform((v) => v.toUpperCase()),
  remindersEnabled: z.boolean(),
  reminderDays: z.coerce
    .number()
    .int()
    .min(1, "Must be at least 1 day")
    .max(14, "Must be 14 days or fewer"),
});

export type SubscriptionInput = z.infer<typeof subscriptionSchema>;
export type PreferencesInput = z.infer<typeof preferencesSchema>;
