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

const PAGE_SIZE = 9;

export default function FundingPage() {
  const { currentUser, fundings, hydrated } = useApp();
  const { notify } = useToast();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("100");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => { if (hydrated && !currentUser) router.replace("/login"); }, [hydrated, currentUser, router]);

  // Returning from the hosted checkout — verify and refresh the contributions.
  useEffect(() => {
    if (!hydrated || !currentUser) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("ssl_success")) {
      notify("Payment complete. Thank you for your support!");
      router.replace("/dashboard/funding");
      return;
    }
    const sessionId = params.get("session_id");
    if (sessionId) {
      api<{ success: boolean }>("/funding/verify-session", {
        method: "POST",
        body: JSON.stringify({ sessionId }),
        token: localStorage.getItem("bb_token") ?? undefined,
      })
        .then(() => { notify("Payment complete. Thank you for your support!"); router.replace("/dashboard/funding"); })
        .catch((e) => notify(e.message || "We could not verify that payment."));
    } else if (params.get("payment") === "cancelled") {
      notify("Payment was cancelled. No charge was made.");
      router.replace("/dashboard/funding");
    }
  }, [hydrated, currentUser, notify, router]);

  if (!currentUser) return <div className="min-h-screen bg-canvas" />;

  const total = fundings.reduce((s, f) => s + (f.amountBdt ?? f.amount), 0);
  const totalPages = Math.max(1, Math.ceil(fundings.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = fundings.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const value = Number(amount) || 0;

  async function pay(e: FormEvent) {
    e.preventDefault();
    if (value <= 0) return setError("Please enter a valid amount.");
    setBusy(true);
    setError("");
    try {
      const data = await api<{ url: string }>("/funding/create-checkout-session", {
        method: "POST",
        body: JSON.stringify({ amount: value, currency: "bdt", name: currentUser!.name, email: currentUser!.email }),
        token: localStorage.getItem("bb_token") ?? undefined,
      });
      window.location.href = data.url;
    } catch (err: any) {
      setError(err.message || "Unable to start checkout.");
      setBusy(false);
    }
  }

  return (
    <DashboardShell breadcrumb="Funding" title="">
      <div className="flex flex-wrap items-center gap-5 rounded-2xl bg-brand-500 px-6 py-7 text-white sm:px-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15"><HandCoins size={22} /></span>
        <div className="flex-1">
          <p className="text-[11px] text-white/70">Total community contributions</p>
          <p className="mt-1 text-[30px] font-semibold tracking-tight">{money(total)}</p>
        </div>
        <Button onClick={() => setOpen(true)} className="bg-white text-brand-600 hover:bg-brand-50"><HandCoins size={15} /> Give a fund</Button>
      </div>

      <div className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[34px] font-semibold tracking-[-0.035em]">Our Proud Lifesavers</h1>
            <p className="mt-2 text-[13px] text-muted">Every drop you give is a life you save.</p>
          </div>
          <span className="text-[11px] text-muted">{fundings.length} contributions</span>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((f) => (
            <div key={f.id} className="card flex min-h-[168px] flex-col justify-between p-5 transition hover:-translate-y-0.5 hover:shadow-pop">
              <div className="flex items-center gap-3">
                <Avatar name={f.userName} size="sm" className="bg-brand-100 text-brand-600" />
                <span className="text-[13px] font-semibold text-ink">{f.userName}</span>
              </div>
              <div className="mt-6 flex items-end justify-between gap-3">
                <span className="text-[26px] font-bold leading-none tracking-tight text-brand-600">{money(f.amountBdt ?? f.amount)}</span>
                <span className="text-[11px] text-muted">{formatDate(f.date)}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-7">
          <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} />
        </div>
      </div>

      <Modal open={open} onClose={() => { setOpen(false); setError(""); }} className="max-w-md">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">Small gifts, big impact</p>
        <h3 className="mt-2 text-[26px] font-semibold tracking-tight">Give a fund</h3>
        <p className="mt-2 text-[13px] text-muted">Your contribution keeps lifesaving work moving.</p>
        <form onSubmit={pay} className="mt-6 space-y-4">
          <Field label="Amount (BDT)"><Input type="number" min="1" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
          <Field label="Your name"><Input readOnly value={currentUser.name} className="bg-canvas text-muted" /></Field>
          <Field label="Your email"><Input readOnly value={currentUser.email} className="bg-canvas text-muted" /></Field>
          {error && <p className="rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700">{error}</p>}
          <Button type="submit" className="w-full" disabled={busy}>{busy ? "Redirecting…" : "Continue to payment"} <ArrowRight size={15} /></Button>
        </form>
        <p className="mt-3 flex items-center justify-center gap-1 text-center text-[10px] text-muted"><Check size={11} /> Secure payment in BDT</p>
      </Modal>
    </DashboardShell>
  );
}
