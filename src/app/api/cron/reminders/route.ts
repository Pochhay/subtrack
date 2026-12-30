import { timingSafeEqual } from "node:crypto";
import { and, eq, gte, lte } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { profiles, reminderLog, subscriptions } from "@/db/schema";
import {
  addDaysUtcStr,
  daysUntil,
  rollForwardDateStr,
  todayUtcStr,
} from "@/lib/dates";
import { renewalReminderHtml, renewalReminderSubject } from "@/lib/emails";
import { EMAIL_FROM, getResend } from "@/lib/resend";

const MAX_REMINDER_WINDOW_DAYS = 14;
const ROLL_FORWARD_BATCH_SIZE = 10;

/** Constant-time string compare that does not leak length via early return. */
function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    timingSafeEqual(bufB, bufB);
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    console.error("CRON_SECRET is not set — refusing to run the reminder job");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (
    !timingSafeEqualStr(
      request.headers.get("authorization") ?? "",
      `Bearer ${secret}`,
    )
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const todayStr = todayUtcStr();
  const yesterdayStr = addDaysUtcStr(todayStr, -1);
  const windowEndStr = addDaysUtcStr(todayStr, MAX_REMINDER_WINDOW_DAYS);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  // Roll past-due renewal dates forward using pure UTC calendar arithmetic
  const overdue = await db.query.subscriptions.findMany({
    where: and(
      eq(subscriptions.isActive, true),
      lte(subscriptions.nextRenewal, yesterdayStr),
    ),
  });

  for (let i = 0; i < overdue.length; i += ROLL_FORWARD_BATCH_SIZE) {
    const chunk = overdue.slice(i, i + ROLL_FORWARD_BATCH_SIZE);
    await Promise.all(
      chunk.map((sub) => {
        let next = sub.nextRenewal;
        let guard = 0;
        while (next < todayStr && guard < 500) {
          next = rollForwardDateStr(next, sub.billingCycle);
          guard++;
        }
        return db
          .update(subscriptions)
          .set({ nextRenewal: next, updatedAt: new Date() })
          .where(eq(subscriptions.id, sub.id));
      }),
    );
  }

  // Pull candidates within the max reminder window joined with user alert prefs
  const candidates = await db
    .select({
      id: subscriptions.id,
      name: subscriptions.name,
      cost: subscriptions.cost,
      currency: subscriptions.currency,
      nextRenewal: subscriptions.nextRenewal,
      email: profiles.email,
      remindersEnabled: profiles.remindersEnabled,
      reminderDays: profiles.reminderDays,
    })
    .from(subscriptions)
    .innerJoin(profiles, eq(subscriptions.userId, profiles.id))
    .where(
      and(
        eq(subscriptions.isActive, true),
        eq(profiles.remindersEnabled, true),
        gte(subscriptions.nextRenewal, todayStr),
        lte(subscriptions.nextRenewal, windowEndStr),
      ),
    );

  const due = candidates.filter(
    (sub) => daysUntil(sub.nextRenewal, todayStr) <= sub.reminderDays,
  );

  if (due.length === 0) {
    return NextResponse.json({
      checked: 0,
      sent: 0,
      rolledForward: overdue.length,
    });
  }

  let sent = 0;
  const errors: string[] = [];

  for (const sub of due) {
    // Claim first using the unique index so concurrent cron runs never double-send
    const [claimed] = await db
      .insert(reminderLog)
      .values({
        subscriptionId: sub.id,
        renewalDate: sub.nextRenewal,
      })
      .onConflictDoNothing()
      .returning({ id: reminderLog.id });

    if (!claimed) continue;

    const params = {
      subscriptionName: sub.name,
      cost: Number(sub.cost),
      currency: sub.currency,
      renewalDate: sub.nextRenewal,
      appUrl,
    };

    const { error } = await getResend().emails.send({
      from: EMAIL_FROM,
      to: sub.email,
      subject: renewalReminderSubject(params),
      html: renewalReminderHtml(params),
    });

    if (error) {
      // Release the claim so a subsequent run retries cleanly
      await db.delete(reminderLog).where(eq(reminderLog.id, claimed.id));
      errors.push(`${sub.id}: ${error.message}`);
      continue;
    }

    sent++;
  }

  return NextResponse.json({
    checked: due.length,
    sent,
    rolledForward: overdue.length,
    errors: errors.length ? errors : undefined,
  });
}
