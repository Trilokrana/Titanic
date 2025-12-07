import { loadStripe, Stripe } from "@stripe/stripe-js";

let stripePromise: Promise<Stripe | null>;

const getStripe = (publishableKey?: string) => {
  const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!;

  // If a specific key is provided, always load with that key
  // Otherwise, use singleton pattern for default key
  if (publishableKey) {
    return loadStripe(key);
  }

  if (!stripePromise) {
    stripePromise = loadStripe(key);
  }
  return stripePromise;
};

export default getStripe;
