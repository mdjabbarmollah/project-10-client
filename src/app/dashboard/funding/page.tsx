"use client";

import { ArrowRight, HandCoins } from "lucide-react";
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
import { formatDate, money } from "@/lib/utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function FundingPage() {
  const { currentUser, fundings, addFunding, hydrated } = useApp();
  const { notify } = useToast();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("100");
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => { if (hydrated && !currentUser) router.replace("/login"); }, [hydrated, currentUser, router]);
  if (!currentUser) return <div className="min-h-screen bg-canvas" />;

  const total = fundings.reduce((s, f) => s + f.amount, 0);
  const pages = Math.max(1, Math.ceil(fundings.length / 5));
  const currentPage = Math.min(page, pages);
  const rows = fundings.slice((currentPage - 1) * 5, currentPage * 5);

  async function give(e: FormEvent) {
    e.preventDefault();
    const value = Number(amount);
    if (!value || value <= 0) return;
    setBusy(true);
    try {
      const res = await fetch(`${API_URL}/payments/create-checkout`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: value, email: currentUser!.email, name: currentUser!.name }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.url) { window.location.href = data.url; return; }
      }
    } catch { /* demo mode: record locally */ }
    addFunding(value);
    setOpen(false);
    setBusy(false);
    notify(`Thank you! ${money(value)} recorded as a demo contribution.`);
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
                <tr key={f.id} className="transition hover:bg-[#FDFAF9]">
                  <td className="table-cell"><div className="flex items-center gap-3"><Avatar name={f.userName} size="sm" /><span className="text-[13px] font-semibold">{f.userName}</span></div></td>
                  <td className="table-cell font-semibold">{money(f.amount)}</td>
                  <td className="table-cell text-[12px] text-muted">{formatDate(f.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={currentPage} totalPages={pages} onChange={setPage} />
      </div>
      <p className="mt-4 text-center text-[10px] text-muted">Demo mode: contributions are recorded locally. Stripe payments are configured on the server.</p>

      <Modal open={open} onClose={() => setOpen(false)} className="max-w-md">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">Small gifts, big impact</p>
        <h3 className="mt-2 text-[26px] font-semibold tracking-tight">Give a fund</h3>
        <p className="mt-2 text-[13px] text-muted">Your contribution keeps lifesaving work moving.</p>
        <form onSubmit={give} className="mt-6 space-y-4">
          <Field label="Amount (BDT)"><Input type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
          <Field label="Your name"><Input readOnly value={currentUser.name} className="bg-[#FBF8F7] text-muted" /></Field>
          <Field label="Your email"><Input readOnly value={currentUser.email} className="bg-[#FBF8F7] text-muted" /></Field>
          <Button type="submit" className="w-full" disabled={busy}>{busy ? "Processing…" : "Confirm & pay"} <ArrowRight size={15} /></Button>
        </form>
        <p className="mt-3 text-center text-[10px] text-muted">Secured by Stripe · Demo mode records locally</p>
      </Modal>
    </DashboardShell>
  );
}
