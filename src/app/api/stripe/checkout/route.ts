import { and, eq, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { getOrCreateProfile } from "@/lib/auth";
import { getStripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const priceId = process.env.STRIPE_PRO_PRICE_ID;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (!priceId || !appUrl) {
    return NextResponse.json(
      { error: "Billing is not configured yet." },
      { status: 500 },
    );
  }

  const profile = await getOrCreateProfile(user.id, user.email ?? "");
  if (profile.plan === "pro") {
    return NextResponse.json(
      { error: "You are already on the Pro plan." },
      { status: 409 },
    );
  }

  try {
    let customerId = profile.stripeCustomerId;
    if (!customerId) {
      const customer = await getStripe().customers.create({
        email: profile.email,
        metadata: { userId: user.id },
      });
      const updated = await db
        .update(profiles)
        .set({ stripeCustomerId: customer.id })
        .where(and(eq(profiles.id, user.id), isNull(profiles.stripeCustomerId)))
        .returning({ stripeCustomerId: profiles.stripeCustomerId });

      if (updated[0]?.stripeCustomerId) {
        customerId = updated[0].stripeCustomerId;
      } else {
        const latest = await db.query.profiles.findFirst({
          where: eq(profiles.id, user.id),
        });
        customerId = latest?.stripeCustomerId ?? customer.id;
      }
    }

    const session = await getStripe().checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${appUrl}/settings?upgraded=1`,
      cancel_url: `${appUrl}/settings`,
      metadata: { userId: user.id },
      subscription_data: { metadata: { userId: user.id } },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Stripe checkout session error:", err);
    return NextResponse.json(
      { error: "Could not start checkout session. Please try again." },
      { status: 500 },
    );
  }
}
