"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { preferencesSchema } from "@/lib/validations";
import type { ActionResult } from "./subscriptions";

export async function updatePreferences(formData: FormData): Promise<ActionResult> {
  const user = await requireUser();

  const enabledValues = formData.getAll("remindersEnabled");
  const parsed = preferencesSchema.safeParse({
    defaultCurrency: formData.get("defaultCurrency"),
    remindersEnabled:
      enabledValues.length === 0 ||
      enabledValues[enabledValues.length - 1] === "true",
    reminderDays: formData.get("reminderDays"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, fieldErrors };
  }

  await db
    .update(profiles)
    .set({
      defaultCurrency: parsed.data.defaultCurrency,
      remindersEnabled: parsed.data.remindersEnabled,
      reminderDays: parsed.data.reminderDays,
    })
    .where(eq(profiles.id, user.id));

  revalidatePath("/settings");
  revalidatePath("/dashboard");
  revalidatePath("/subscriptions");
  return { ok: true };
}
