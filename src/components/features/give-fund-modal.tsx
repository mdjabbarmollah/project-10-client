"use client";

import { ArrowLeft, ArrowRight, Check, LockKeyhole } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";
import { cn } from "@/lib/utils";

const CARDS = ["VISA", "MC", "AMEX", "DISC"];

/** Checkout step 2 — payment method and card details, matching the RedPulse checkout design. */
export function GiveFundModal({ open, onClose, user, amount = 100, onBack, onFailed }: {
  open: boolean;
  onClose: () => void;
  user: User;
  amount?: number;
  onBack?: () => void;
  onFailed?: () => void;
}) {
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [nameOnCard, setNameOnCard] = useState("");
  const [saveInfo, setSaveInfo] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) { setError(""); setBusy(false); }
  }, [open]);

  async function startCheckout() {
    setBusy(true);
    setError("");
    try {
      const data = await api<{ url: string; provider?: string }>("/funding/create-checkout-session", {
        method: "POST",
        body: JSON.stringify({ amount, currency: "bdt", name: user.name, email: user.email, method: "stripe" }),
        token: typeof window !== "undefined" ? localStorage.getItem("bb_token") ?? undefined : undefined,
      });
      sessionStorage.setItem("bb_pending_payment", JSON.stringify({ amount, name: user.name, method: "Stripe" }));
      window.location.href = data.url;
    } catch (err: any) {
      setError(err?.message || "Unable to start the secure checkout. Please try again.");
      setBusy(false);
      onFailed?.();
    }
  }

  function pay(e: FormEvent) {
    e.preventDefault();
    if (cardNumber.replace(/\D/g, "").length < 16) return setError("Card number is incomplete");
    void startCheckout();
  }

  const back = () => { if (onBack) onBack(); else onClose(); };

  return (
    <Modal open={open} onClose={onClose} className="max-w-xl p-6 sm:p-8" labelledBy="checkout-title">
      {/* Stepper */}
      <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold">
        <button type="button" onClick={back} className="flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1.5 text-[#3D3D3D] transition hover:bg-canvas dark:text-ink">
          <ArrowLeft size={12} /> Back
        </button>
        <span className="flex items-center gap-1.5 text-[#3D3D3D] dark:text-ink">
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#E7F5E9] text-emerald-600"><Check size={10} strokeWidth={3} /></span>
          Amount
        </span>
        <span className="h-px w-6 bg-line" aria-hidden="true" />
        <span className="flex items-center gap-1.5 text-[#8E1237]">
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#8E1237] text-white">2</span>
          Details
        </span>
        <span className="h-px w-6 bg-line" aria-hidden="true" />
        <span className="flex items-center gap-1.5 text-muted">
          <span className="flex h-4 w-4 items-center justify-center rounded-full border border-line-strong text-muted">3</span>
          Confirm
        </span>
      </div>

      <h2 id="checkout-title" className="mt-5 text-[22px] font-bold tracking-[-0.03em] text-[#2F2F2F] dark:text-ink">Complete your gift</h2>
      <p className="mt-1 text-[12px] text-muted">Choose how you&apos;d like to pay. A receipt goes to your email.</p>

      <form onSubmit={pay} className="mt-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => void startCheckout()} disabled={busy}
            className="flex h-10 items-center justify-center rounded-lg bg-[#141414] text-[12px] font-bold text-white transition hover:bg-[#2A2A2A] disabled:opacity-60">
            Apple Pay
          </button>
          <button type="button" onClick={() => void startCheckout()} disabled={busy}
            className="flex h-10 items-center justify-center rounded-lg bg-[#12B76A] text-[12px] font-bold text-white transition hover:bg-[#0E9E5B] disabled:opacity-60">
            link
          </button>
        </div>
        <p className="my-4 flex items-center gap-3 text-[10px] text-muted">
          <span className="h-px flex-1 bg-line" /> or pay by card <span className="h-px flex-1 bg-line" />
        </p>

        <label className="field-label" htmlFor="checkout-email">Email</label>
        <input id="checkout-email" readOnly value={user.email} className="field-input h-10 bg-canvas text-[12px] text-muted" />

        <div className="mt-4 rounded-xl border border-[#E9A6B6] p-4">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-[12px] font-bold text-[#2F2F2F] dark:text-ink">
              <input type="radio" name="pay-method" defaultChecked className="accent-[#8E1237]" /> Card
            </label>
            <div className="flex items-center gap-1.5 text-[8px] font-bold italic text-slate-400">
              {CARDS.map((c) => <span key={c}>{c}</span>)}
            </div>
          </div>

          <label className="field-label mt-4" htmlFor="card-number">Card number</label>
          <input
            id="card-number"
            value={cardNumber}
            onChange={(e) => { setCardNumber(e.target.value); setError(""); }}
            className={cn("field-input h-10 text-[12px]", error && "border-[#E9A6B6] ring-2 ring-[#FCE8EA]")}
            placeholder="4242 4242 4242 4242"
          />
          {error && <p className="mt-1 text-[10px] font-semibold text-[#B0101E]">{error}</p>}

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="card-expiry">Expiry</label>
              <input id="card-expiry" value={expiry} onChange={(e) => setExpiry(e.target.value)} className="field-input h-10 text-[12px]" placeholder="MM / YY" />
            </div>
            <div>
              <label className="field-label" htmlFor="card-cvc">Security code</label>
              <input id="card-cvc" value={cvc} onChange={(e) => setCvc(e.target.value)} className="field-input h-10 text-[12px]" placeholder="CVC" />
            </div>
          </div>

          <div className="mt-4">
            <label className="field-label" htmlFor="card-name">Name on card</label>
            <input id="card-name" value={nameOnCard} onChange={(e) => setNameOnCard(e.target.value)} className="field-input h-10 text-[12px]" placeholder="First and last name" />
          </div>
        </div>

        <label className="mt-4 flex items-center gap-2 text-[11px] text-muted">
          <input type="checkbox" checked={saveInfo} onChange={(e) => setSaveInfo(e.target.checked)} className="accent-[#8E1237]" />
          Save my information for faster checkout.
        </label>

        <Button type="submit" disabled={busy} className="mt-4 h-11 w-full rounded-lg bg-[#102724] text-[13px] font-bold hover:bg-[#0B1D1B]">
          {busy ? "Redirecting…" : `Give tk${amount}`} <ArrowRight size={15} />
        </Button>

        <p className="mt-3 flex flex-wrap items-center justify-center gap-2 text-center text-[10px] text-muted">
          <LockKeyhole size={11} /> Powered by Stripe
          <span>Terms</span><span>Privacy</span>
        </p>
      </form>
    </Modal>
  );
}
