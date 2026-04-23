import { loadStripe } from "@stripe/stripe-js";

const key = process.env.REACT_APP_STRIPE_PUBLIC_KEY;

if (!key) {
  console.warn("⚠️ REACT_APP_STRIPE_PUBLIC_KEY manquante dans .env");
}

export const stripePromise = key ? loadStripe(key) : null;
