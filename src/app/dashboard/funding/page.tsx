"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { HandCoins } from "lucide-react";
import { PaymentSuccessModal, type PaymentStatus } from "@/components/features/payment-success-modal";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useApp } from "@/components/providers";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { cn, formatDate } from "@/lib/utils";

const PAGE_SIZE = 5;
const tk = (amount: number) => `tk${Math.round(amount).toLocaleString("en-BD")}`;

function methodLabel(method?: string) {
  const value = (method ?? "").toLowerCase();
  if (value.includes("bkash")) return "SSLCommerz (bKash)";
  if (value.includes("ssl")) return "SSLCommerz";
  if (value.includes("stripe")) return "Stripe (Card)";
  if (!value) return "—";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function FundingPage() {
  const { currentUser, fundings, hydrated } = useApp();
  const { notify } = useToast();
  const router = useRouter();
  const [amount, setAmount] = useState("100");
  const [anonymous, setAnonymous] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [range, setRange] = useState<"all" | "week" | "month">("all");
  const [highlight, setHighlight] = useState(false);
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [result, setResult] = useState<{ status: PaymentStatus; name: string; amount: number; method: string; transactionId: string; date: string } | null>(null);

  useEffect(() => { if (hydrated && !currentUser) router.replace("/login"); }, [hydrated, currentUser, router]);

  // Top "Give Fund" button -> jump to the payment form, focus it and briefly highlight it.
  function openPayment() {
    const form = formRef.current;
    if (!form) return;
    const top = form.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top, behavior: "smooth" });
    setHighlight(true);
    window.setTimeout(() => setHighlight(false), 1800);
    window.setTimeout(() => document.getElementById("fund-amount")?.focus({ preventScroll: true }), 350);
  }

  function showResult(status: PaymentStatus) {
    let pending: { amount?: number; name?: string; method?: string } = {};
    try { pending = JSON.parse(sessionStorage.getItem("bb_pending_payment") || "{}"); } catch { /* ignore */ }
    sessionStorage.removeItem("bb_pending_payment");
    setResult({
      status,
      name: pending.name || currentUser?.name || "donor",
      amount: Number(pending.amount) || Number(amount) || 0,
      method: pending.method || "SSLCommerz",
      transactionId: `TXN-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
      date: formatDate(new Date().toISOString()),
    });
    window.history.replaceState(null, "", "/dashboard/funding");
  }

  useEffect(() => {
    if (!hydrated || !currentUser) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("ssl_success")) { showResult("success"); return; }
    const sessionId = params.get("session_id");
    if (sessionId) {
      api<{ success: boolean }>("/funding/verify-session", {
        method: "POST",
        body: JSON.stringify({ sessionId }),
        token: localStorage.getItem("bb_token") ?? undefined,
      }).then(() => showResult("success")).catch(() => showResult("failed"));
    } else if (params.get("payment") === "cancelled" || params.get("ssl_cancel") || params.get("ssl_fail")) {
      showResult(params.get("ssl_fail") ? "failed" : "canceled");
    }
  }, [hydrated, currentUser, notify, router]);

  if (!currentUser) return <div className="min-h-screen bg-canvas" />;

  const total = fundings.reduce((s, f) => s + (f.amountBdt ?? f.amount), 0);
  const now = new Date();
  const inRange = fundings.filter((f) => {
    if (range === "all") return true;
    const d = new Date(f.date);
    if (Number.isNaN(d.getTime())) return false;
    if (range === "week") return (now.getTime() - d.getTime()) / 86400000 <= 7;
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const totalPages = Math.max(1, Math.ceil(inRange.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = inRange.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const value = Number(amount) || 0;

  async function pay(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (value <= 0) return setError("Please enter a valid amount.");
    setBusy(true);
    setError("");
    try {
      const data = await api<{ url: string; provider?: string }>("/funding/create-checkout-session", {
        method: "POST",
        body: JSON.stringify({
          amount: value,
          currency: "bdt",
          name: anonymous ? "Anonymous donor" : currentUser!.name,
          email: currentUser!.email,
          method: "stripe",
        }),
        token: localStorage.getItem("bb_token") ?? undefined,
      });
      sessionStorage.setItem("bb_pending_payment", JSON.stringify({
        amount: value,
        name: anonymous ? "Anonymous donor" : currentUser!.name,
        method: "Stripe",
      }));
      // Card details are collected securely on Stripe's hosted checkout.
      window.location.href = data.url;
    } catch (err: any) {
      setError(err.message || "Unable to start checkout.");
      setBusy(false);
    }
  }

  function retryPayment() {
    setResult(null);
    openPayment();
  }

  return (
    <DashboardShell breadcrumb="Funding" title="">
      {/* Hero-coloured community funding banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#B0101E] via-[#A0102F] to-[#7A0E3A] p-6 text-white sm:p-7">
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/5" />
        <div className="relative grid gap-6 xl:grid-cols-[1fr_300px]">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/65">Community funding</p>
            <h1 className="mt-3 text-[28px] font-bold leading-[1.15] tracking-[-0.03em] sm:text-[34px]">
              Fuel the next <span className="font-serif font-normal italic text-[#F4A7AF]">donation drive</span>
            </h1>
            <p className="mt-2 max-w-[460px] text-[11px] leading-relaxed text-white/70">
              Every contribution helps us reach more donors and bring lifesaving blood to the people who need it.
            </p>
            <p className="mt-5 text-[10px] text-white/60">Total community contributions</p>
            <p className="text-[34px] font-bold leading-tight">{tk(total)}</p>
            <p className="text-[10px] text-white/60">{fundings.length} contributions so far</p>
            <button
              type="button"
              onClick={openPayment}
              aria-controls="give-a-fund"
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-[12px] font-bold text-[#B0101E] shadow-sm transition hover:-translate-y-0.5 hover:bg-white/90 active:scale-95"
            >
              <HandCoins size={15} /> Give Fund
            </button>
          </div>

          <div className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-semibold">Daily pulse</span>
              <span className="text-[10px] text-white/60">Last 14 days</span>
            </div>
            <svg viewBox="0 0 300 60" className="mt-6 h-16 w-full" role="img" aria-label="Daily giving activity">
              <path d="M0 40 H54 L70 18 L88 52 L108 10 L128 40 H180 L194 22 L210 44 L226 16 L244 40 H300"
                fill="none" stroke="#F4A7AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p className="mt-3 text-[9px] text-white/60">Each peak is a day of giving</p>
          </div>
        </div>
      </div>

      {/* Funding history table */}
      <div className="mt-5 overflow-hidden rounded-2xl border border-[#F0E6E4] bg-white dark:border-line dark:bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1EAEA] px-5 py-4 dark:border-line">
          <div>
            <h2 className="text-[17px] font-bold tracking-tight text-ink">Funding history</h2>
            <p className="mt-0.5 text-[11px] text-muted">All funds given by the community, shown in a table.</p>
          </div>
          <div className="flex items-center gap-1.5">
            {(["all", "week", "month"] as const).map((r) => (
              <button key={r} type="button" onClick={() => { setRange(r); setPage(1); }}
                className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize transition ${range === r ? "border-[#B0101E] bg-[#B0101E] text-white" : "border-[#E9E4E4] text-muted hover:border-[#B0101E] hover:text-[#B0101E] dark:border-line dark:hover:border-coral dark:hover:text-coral"}`}>
                {r === "all" ? "All time" : `This ${r}`}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="px-5 py-12 text-center text-[12px] text-muted">No contributions in this period yet. Be the first to give.</p>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[620px] border-collapse text-left">
                <thead>
                  <tr>
                    <th className="table-head">Donor Name</th>
                    <th className="table-head">Fund Amount</th>
                    <th className="table-head">Funding Date</th>
                    <th className="table-head">Payment Method</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((f) => (
                    <tr key={f.id} className="transition hover:bg-canvas">
                      <td className="table-cell">
                        <span className="flex items-center gap-3 font-semibold">
                          <Avatar name={f.userName || "Donor"} size="sm" className="bg-accent-soft text-brand-600" />
                          {f.userName || "Anonymous donor"}
                        </span>
                      </td>
                      <td className="table-cell font-bold text-brand-600 dark:text-coral">{tk(f.amountBdt ?? f.amount)}</td>
                      <td className="table-cell text-[13px] text-muted">{formatDate(f.date)}</td>
                      <td className="table-cell text-[12px] text-muted">{methodLabel(f.method)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-[#F1EAEA] dark:divide-line md:hidden">
              {visible.map((f) => (
                <div key={f.id} className="flex items-start justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-ink">{f.userName || "Anonymous donor"}</p>
                    <p className="mt-1 text-[11px] text-muted">{formatDate(f.date)} · {methodLabel(f.method)}</p>
                  </div>
                  <span className="shrink-0 text-[14px] font-bold text-brand-600 dark:text-coral">{tk(f.amountBdt ?? f.amount)}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F1EAEA] px-5 py-3 text-[11px] text-muted dark:border-line">
              <span>Showing {visible.length} of {inRange.length} contributions</span>
              <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} />
            </div>
          </>
        )}
      </div>

      {/* Give a fund */}
      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_360px] xl:items-start">
        <div className="rounded-2xl border border-[#F0E6E4] bg-white p-5 dark:border-line dark:bg-surface sm:p-6">
          <h2 className="text-[17px] font-bold tracking-tight text-ink">How your fund helps</h2>
          <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-muted">
            <li>• Keeps blood donation camps and awareness drives running.</li>
            <li>• Supports transport so donors can reach hospitals in time.</li>
            <li>• Helps maintain safe storage facilities for donated blood.</li>
          </ul>
          <p className="mt-4 rounded-lg bg-canvas px-3 py-2 text-[11px] text-muted dark:bg-canvas">
            Every contribution is recorded in the table above with the donor name, amount, date and payment method.
          </p>
        </div>

        <form
          id="give-a-fund"
          ref={formRef}
          onSubmit={pay}
          className={cn(
            "h-fit rounded-2xl border bg-white p-5 transition-shadow duration-500 dark:bg-surface sm:p-6",
            highlight ? "border-[#B0101E] shadow-[0_0_0_5px_rgba(176,16,30,0.12)]" : "border-[#F0E6E4] dark:border-line"
          )}
        >
          <h2 className="text-[17px] font-bold tracking-tight text-ink">Give a fund</h2>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">Pick an amount. Checkout runs securely through Stripe.</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {[100, 500, 1000].map((preset) => (
              <button key={preset} type="button" onClick={() => setAmount(String(preset))}
                className={`rounded-md border px-3 py-1.5 text-[11px] font-bold transition ${amount === String(preset) ? "border-[#B0101E] bg-[#FDF2F2] text-[#B0101E] dark:bg-accent-soft dark:text-rose-200" : "border-[#E9E4E4] text-muted hover:border-[#B0101E] hover:text-[#B0101E] dark:border-line dark:hover:border-coral dark:hover:text-coral"}`}>
                {tk(preset)}
              </button>
            ))}
            <button type="button" onClick={() => setAmount("")}
              className={`rounded-md border px-3 py-1.5 text-[11px] font-bold transition ${!amount || ![100, 500, 1000].includes(Number(amount)) ? "border-[#B0101E] bg-[#FDF2F2] text-[#B0101E] dark:bg-accent-soft dark:text-rose-200" : "border-[#E9E4E4] text-muted hover:border-[#B0101E] hover:text-[#B0101E] dark:border-line dark:hover:border-coral dark:hover:text-coral"}`}>
              Custom
            </button>
          </div>

          <label className="field-label mt-4 block" htmlFor="fund-amount">Amount (tk)</label>
          <Input id="fund-amount" type="number" min="1" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />

          <label className="mt-3 flex items-center gap-2 text-[11px] text-muted">
            <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} className="accent-[#B0101E]" />
            Give anonymously
          </label>

          {error && <p role="alert" className="mt-3 rounded-lg bg-[#FDF2F2] px-3 py-2 text-[11px] font-semibold text-[#B0101E] dark:bg-accent-soft dark:text-rose-200">{error}</p>}

          <Button type="submit" className="mt-4 h-10 w-full bg-[#B0101E]">
            Continue to payment
          </Button>
        </form>
      </div>

      {result && (
        <PaymentSuccessModal
          open
          status={result.status}
          onClose={() => setResult(null)}
          name={result.name}
          amount={result.amount}
          method={result.method}
          transactionId={result.transactionId}
          date={result.date}
          onRetry={retryPayment}
          onOtherMethod={retryPayment}
        />
      )}
    </DashboardShell>
  );
}
