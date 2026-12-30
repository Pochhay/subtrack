import Stripe from "stripe";

let client: Stripe | null = null;

/** Lazy singleton so the app can build without Stripe env vars present. */
export function getStripe(): Stripe {
  if (!client) {
    client = new Stripe(process.env.STRIPE_SECRET_KEY!, { typescript: true });
  }
  return client;
}
