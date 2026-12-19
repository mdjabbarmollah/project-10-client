"use client";

import { loadStripe } from "@stripe/stripe-js";
import { CardElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

const cardStyle = {
  style: {
    base: {
      fontSize: "13px",
      color: "rgb(var(--ink))",
      fontFamily: "var(--font-sans), sans-serif",
      "::placeholder": { color: "rgb(var(--muted))" },
    },
    invalid: { color: "#C1443E" },
  },
};

function CardFields({ amount, name, email, clientSecret, onSuccess, onError }: {
  amount: number; name: string; email: string; clientSecret: string;
  onSuccess: (id: string) => void; onError: (message: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [busy, setBusy] = useState(false);

  async function pay(e: FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setBusy(true);
    const card = elements.getElement(CardElement);
    if (!card) { onError("Card field is not ready."); setBusy(false); return; }

    const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card,
        billing_details: { name, email },
      },
    });

    if (error || !paymentIntent) {
      onError(error?.message || "Payment could not be completed.");
      setBusy(false);
      return;
    }

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("bb_token") : null;
      await fetch(`${API_URL}/payments/record`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ amount, name, transactionId: paymentIntent.id }),
      });
    } catch { /* webhook will also record the payment */ }
    onSuccess(paymentIntent.id);
    setBusy(false);
  }

  return (
    <form onSubmit={pay} className="space-y-4">
      <Field label="Your name"><Input readOnly value={name} className="bg-canvas text-muted" /></Field>
      <Field label="Your email"><Input readOnly value={email} className="bg-canvas text-muted" /></Field>
      <Field label="Card details" hint="Use test card 4242 4242 4242 4242 with any future expiry and CVC.">
        <div className="rounded-lg border border-line bg-surface px-3.5 py-3 focus-within:border-brand-300 focus-within:ring-4 focus-within:ring-brand-50">
          <CardElement options={cardStyle} />
        </div>
      </Field>
      <Button type="submit" className="w-full" disabled={busy || !stripe}>
        {busy ? "Processing payment…" : `Confirm & pay ৳${amount.toLocaleString("en-BD")}`}
      </Button>
    </form>
  );
}

/** Creates a PaymentIntent on the server, then renders the secure card form. */
export function StripeCardForm({ amount, name, email, onSuccess, onError }: {
  amount: number; name: string; email: string;
  onSuccess: (id: string) => void; onError: (message: string) => void;
}) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("bb_token") : null;
        const res = await fetch(`${API_URL}/payments/create-payment-intent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          body: JSON.stringify({ amount, name, email }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Unable to start payment.");
        if (active) setClientSecret(data.clientSecret);
      } catch (err: any) {
        if (active) setError(err.message || "Unable to start payment.");
      }
    })();
    return () => { active = false; };
  }, [amount, name, email]);

  if (!publishableKey) return <p className="text-xs text-muted">Stripe publishable key is not configured.</p>;
  if (error) return <p className="rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700">{error}</p>;
  if (!clientSecret || !stripePromise) return <p className="py-6 text-center text-xs text-muted">Preparing secure payment form…</p>;

  return (
    <Elements stripe={stripePromise} options={{ clientSecret }}>
      <CardFields amount={amount} name={name} email={email} clientSecret={clientSecret} onSuccess={onSuccess} onError={onError} />
    </Elements>
  );
}
