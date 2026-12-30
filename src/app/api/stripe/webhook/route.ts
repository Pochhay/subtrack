import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { getStripe } from "@/lib/stripe";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      const isSettled =
        session.payment_status === "paid" ||
        session.payment_status === "no_payment_required";
      if (!isSettled) break;

      const userId = session.metadata?.userId;
      const customerId =
        typeof session.customer === "string"
          ? session.customer
          : session.customer?.id;
      const subscriptionId =
        typeof session.subscription === "string"
          ? session.subscription
          : session.subscription?.id;

      if (userId) {
        await db
          .update(profiles)
          .set({
            plan: "pro",
            stripeCustomerId: customerId ?? null,
            stripeSubscriptionId: subscriptionId ?? null,
          })
          .where(eq(profiles.id, userId));
      }
      break;
    }

    case "customer.subscription.updated": {
      const sub = event.data.object;
      const customerId =
        typeof sub.customer === "string" ? sub.customer : sub.customer.id;
      const isActive = sub.status === "active" || sub.status === "trialing";
      const patch = {
        plan: (isActive ? "pro" : "free") as "pro" | "free",
        stripeSubscriptionId: isActive ? sub.id : null,
      };

      const updated = await db
        .update(profiles)
        .set(patch)
        .where(eq(profiles.stripeCustomerId, customerId))
        .returning({ id: profiles.id });

      if (updated.length === 0 && sub.metadata?.userId) {
        await db
          .update(profiles)
          .set({ ...patch, stripeCustomerId: customerId })
          .where(eq(profiles.id, sub.metadata.userId));
      }
      break;
    }

    case "customer.subscription.deleted": {
      const sub = event.data.object;
      const customerId =
        typeof sub.customer === "string" ? sub.customer : sub.customer.id;

      const updated = await db
        .update(profiles)
        .set({ plan: "free", stripeSubscriptionId: null })
        .where(eq(profiles.stripeCustomerId, customerId))
        .returning({ id: profiles.id });

      if (updated.length === 0 && sub.metadata?.userId) {
        await db
          .update(profiles)
          .set({ plan: "free", stripeSubscriptionId: null })
          .where(eq(profiles.id, sub.metadata.userId));
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
