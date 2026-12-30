import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { categories, subscriptions } from "@/db/schema";
import { subscriptionsToCsv } from "@/lib/csv";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select({
      name: subscriptions.name,
      cost: subscriptions.cost,
      currency: subscriptions.currency,
      billingCycle: subscriptions.billingCycle,
      nextRenewal: subscriptions.nextRenewal,
      category: categories.name,
      isActive: subscriptions.isActive,
      notes: subscriptions.notes,
    })
    .from(subscriptions)
    .leftJoin(categories, eq(subscriptions.categoryId, categories.id))
    .where(eq(subscriptions.userId, user.id))
    .orderBy(asc(subscriptions.name));

  const csv = subscriptionsToCsv(
    rows.map((r) => ({
      name: r.name,
      cost: r.cost,
      currency: r.currency,
      billingCycle: r.billingCycle,
      nextRenewal: r.nextRenewal,
      category: r.category ?? "",
      isActive: r.isActive,
      notes: r.notes ?? "",
    })),
  );

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="subtrack-subscriptions.csv"',
    },
  });
}
