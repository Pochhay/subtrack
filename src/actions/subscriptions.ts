"use server";

import { and, count, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import { requireProfile, requireUser } from "@/lib/auth";
import { canAddSubscription, FREE_SUBSCRIPTION_LIMIT } from "@/lib/plans";
import { subscriptionSchema, uuidSchema } from "@/lib/validations";

export interface ActionResult {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  limitReached?: boolean;
}

function parseForm(formData: FormData) {
  // isActive uses the hidden-input + checkbox pattern; the last value wins
  const isActiveValues = formData.getAll("isActive");
  return subscriptionSchema.safeParse({
    name: formData.get("name"),
    cost: formData.get("cost"),
    currency: (formData.get("currency") as string) || "USD",
    billingCycle: formData.get("billingCycle"),
    nextRenewal: formData.get("nextRenewal"),
    categoryId: formData.get("categoryId") || null,
    notes: formData.get("notes") || null,
    isActive:
      isActiveValues.length === 0 ||
      isActiveValues[isActiveValues.length - 1] === "true",
  });
}

function fieldErrors(error: import("zod").ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export async function createSubscription(formData: FormData): Promise<ActionResult> {
  const { user, profile } = await requireProfile();

  const parsed = parseForm(formData);
  if (!parsed.success) {
    return { ok: false, fieldErrors: fieldErrors(parsed.error) };
  }

  const d = parsed.data;

  // Count and insert must be atomic, or two parallel creates both pass the
  // free-tier check. A transaction-scoped advisory lock serializes per user
  // (released on commit, so it is safe through the Supabase transaction pooler).
  const withinLimit = await db.transaction(async (tx) => {
    if (profile.plan === "free") {
      await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${user.id}))`);

      const [{ value: current }] = await tx
        .select({ value: count() })
        .from(subscriptions)
        .where(eq(subscriptions.userId, user.id));

      if (!canAddSubscription(profile.plan, current)) return false;
    }

    await tx.insert(subscriptions).values({
      userId: user.id,
      name: d.name,
      cost: d.cost.toFixed(2),
      currency: d.currency.toUpperCase(),
      billingCycle: d.billingCycle,
      nextRenewal: d.nextRenewal,
      categoryId: d.categoryId ?? null,
      notes: d.notes ?? null,
      isActive: d.isActive,
    });
    return true;
  });

  if (!withinLimit) {
    return {
      ok: false,
      limitReached: true,
      error: `Free plan is limited to ${FREE_SUBSCRIPTION_LIMIT} subscriptions. Upgrade to Pro for unlimited.`,
    };
  }

  revalidatePath("/subscriptions");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function updateSubscription(
  id: string,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser();

  const validId = uuidSchema.safeParse(id);
  if (!validId.success) {
    return { ok: false, error: "Subscription not found." };
  }

  const parsed = parseForm(formData);
  if (!parsed.success) {
    return { ok: false, fieldErrors: fieldErrors(parsed.error) };
  }

  const d = parsed.data;
  const updated = await db
    .update(subscriptions)
    .set({
      name: d.name,
      cost: d.cost.toFixed(2),
      currency: d.currency.toUpperCase(),
      billingCycle: d.billingCycle,
      nextRenewal: d.nextRenewal,
      categoryId: d.categoryId ?? null,
      notes: d.notes ?? null,
      isActive: d.isActive,
      updatedAt: new Date(),
    })
    .where(and(eq(subscriptions.id, validId.data), eq(subscriptions.userId, user.id)))
    .returning({ id: subscriptions.id });

  if (updated.length === 0) {
    return { ok: false, error: "Subscription not found." };
  }

  revalidatePath("/subscriptions");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function toggleSubscriptionActive(id: string): Promise<ActionResult> {
  const user = await requireUser();

  const validId = uuidSchema.safeParse(id);
  if (!validId.success) {
    return { ok: false, error: "Subscription not found." };
  }

  const updated = await db
    .update(subscriptions)
    .set({
      isActive: sql`NOT ${subscriptions.isActive}`,
      updatedAt: new Date(),
    })
    .where(and(eq(subscriptions.id, validId.data), eq(subscriptions.userId, user.id)))
    .returning({ id: subscriptions.id });

  if (updated.length === 0) {
    return { ok: false, error: "Subscription not found." };
  }

  revalidatePath("/subscriptions");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deleteSubscription(id: string): Promise<ActionResult> {
  const user = await requireUser();

  const validId = uuidSchema.safeParse(id);
  if (!validId.success) {
    return { ok: false, error: "Subscription not found." };
  }

  const deleted = await db
    .delete(subscriptions)
    .where(and(eq(subscriptions.id, validId.data), eq(subscriptions.userId, user.id)))
    .returning({ id: subscriptions.id });

  if (deleted.length === 0) {
    return { ok: false, error: "Subscription not found." };
  }

  revalidatePath("/subscriptions");
  revalidatePath("/dashboard");
  return { ok: true };
}
