"use client";

import { ArrowRight, Check, HandCoins } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useApp } from "@/components/providers";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { formatDate, money } from "@/lib/utils";

type Currency = "bdt" | "usd";

export default function FundingPage() {
  const { currentUser, fundings, hydrated } = useApp();
  const { notify } = useToast();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("100");
  const [currency, setCurrency] = useState<Currency>("bdt");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => { if (hydrated && !currentUser) router.replace("/login"); }, [hydrated, currentUser, router]);

  // Returning from Stripe Hosted Checkout — verify and refresh the table/stats.
  useEffect(() => {
    if (!hydrated || !currentUser) return;
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    if (sessionId) {
      api<{ success: boolean }>("/funding/verify-session", {
        method: "POST",
        body: JSON.stringify({ sessionId }),
        token: localStorage.getItem("bb_token") ?? undefined,
      })
        .then(() => {
          notify("Payment complete. Thank you for your support!");
          router.replace("/dashboard/funding");
        })
        .catch((e) => notify(e.message || "We could not verify that payment."));
    } else if (params.get("payment") === "cancelled") {
      notify("Payment was cancelled. No charge was made.");
      router.replace("/dashboard/funding");
    }
  }, [hydrated, currentUser, notify, router]);

  if (!currentUser) return <div className="min-h-screen bg-canvas" />;

  const total = fundings.reduce((s, f) => s + (f.amountBdt ?? f.amount), 0);
  const pages = Math.max(1, Math.ceil(fundings.length / 5));
  const currentPage = Math.min(page, pages);
  const rows = fundings.slice((currentPage - 1) * 5, currentPage * 5);
  const value = Number(amount) || 0;
  const symbol = currency === "usd" ? "$" : "৳";

  async function pay(e: FormEvent) {
    e.preventDefault();
    if (value <= 0) return setError("Please enter a valid amount.");
    setBusy(true);
    setError("");
    try {
      const data = await api<{ url: string }>("/funding/create-checkout-session", {
        method: "POST",
        body: JSON.stringify({ amount: value, currency, name: currentUser!.name, email: currentUser!.email }),
        token: localStorage.getItem("bb_token") ?? undefined,
      });
      window.location.href = data.url;
    } catch (err: any) {
      setError(err.message || "Unable to start checkout.");
      setBusy(false);
    }
  }

  return (
    <DashboardShell breadcrumb="Funding" title="SMALL GIFTS, BIG IMPACT">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div><h1 className="text-[34px] font-semibold tracking-[-0.035em]">Community funding</h1><p className="mt-2 text-[13px] text-muted">Every contribution helps keep lifesaving work moving.</p></div>
        <Button onClick={() => setOpen(true)}><HandCoins size={15} /> Give a fund</Button>
      </div>

      <div className="mt-8 flex items-center gap-5 rounded-2xl bg-brand-500 px-6 py-7 text-white sm:px-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15"><HandCoins size={22} /></span>
        <div className="flex-1"><p className="text-[11px] text-white/70">Total community contributions</p><p className="mt-1 text-[30px] font-semibold tracking-tight">{money(total)}</p></div>
        <p className="hidden text-[11px] text-white/70 sm:block">Raised by people like you ✦</p>
      </div>

      <div className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-4 py-5">
          <div><p className="text-[10px] font-bold uppercase tracking-wider text-muted">Community generosity</p><h2 className="mt-1 text-[18px] font-semibold tracking-tight">Recent contributions</h2></div>
          <span className="text-[11px] text-muted">{fundings.length} contributions</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left">
            <thead><tr><th className="table-head">Contributor</th><th className="table-head">Amount</th><th className="table-head">Date</th></tr></thead>
            <tbody>
              {rows.map((f) => (
                <tr key={f.id} className="transition hover:bg-canvas">
                  <td className="table-cell"><div className="flex items-center gap-3"><Avatar name={f.userName} size="sm" /><span className="text-[13px] font-semibold">{f.userName}</span></div></td>
                  <td className="table-cell font-semibold">{f.currency === "usd" ? "$" : "৳"}{f.amount.toLocaleString("en-BD")}</td>
                  <td className="table-cell text-[12px] text-muted">{formatDate(f.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={currentPage} totalPages={pages} onChange={setPage} />
      </div>
      <p className="mt-4 text-center text-[10px] text-muted">Secure payments powered by Stripe · Sandbox mode records test payments</p>

      <Modal open={open} onClose={() => { setOpen(false); setError(""); }} className="max-w-md">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">Small gifts, big impact</p>
        <h3 className="mt-2 text-[26px] font-semibold tracking-tight">Give a fund</h3>
        <p className="mt-2 text-[13px] text-muted">Your contribution keeps lifesaving work moving.</p>
        <form onSubmit={pay} className="mt-6 space-y-4">
          <Field label="Amount">
            <div className="flex gap-2">
              <Input type="number" min="1" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="flex-1" />
              <div className="flex rounded-lg border border-line p-1">
                {(["bdt", "usd"] as Currency[]).map((c) => (
                  <button key={c} type="button" onClick={() => setCurrency(c)}
                    className={`rounded-md px-3 text-[11px] font-bold uppercase transition ${currency === c ? "bg-brand-50 text-brand-600" : "text-muted hover:text-ink"}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </Field>
          <Field label="Your name"><Input readOnly value={currentUser.name} className="bg-canvas text-muted" /></Field>
          <Field label="Your email"><Input readOnly value={currentUser.email} className="bg-canvas text-muted" /></Field>
          {error && <p className="rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700">{error}</p>}
          <Button type="submit" className="w-full" disabled={busy}>{busy ? "Redirecting to Stripe…" : `Continue to payment`} <ArrowRight size={15} /></Button>
        </form>
        <p className="mt-3 text-center text-[10px] text-muted">1 USD = 129.428 BDT. Charges may vary based on exchange rates.</p>
        <p className="mt-2 flex items-center justify-center gap-1 text-center text-[10px] text-muted"><Check size={11} /> Secured by Stripe Hosted Checkout</p>
      </Modal>
    </DashboardShell>
  );
}
