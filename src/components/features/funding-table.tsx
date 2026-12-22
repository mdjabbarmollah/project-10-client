"use client";

import { HandCoins } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import type { Funding } from "@/lib/types";
import { cn, formatDate, money } from "@/lib/utils";

const PAGE_SIZE = 8;

function methodLabel(method?: string) {
  const value = (method ?? "").toLowerCase();
  if (value.includes("bkash")) return "SSLCommerz (bKash)";
  if (value.includes("ssl")) return "SSLCommerz";
  if (value.includes("stripe")) return "Stripe (Card)";
  if (!value) return "—";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Funding history table with dedicated loading and empty states. */
export function FundingTable({ fundings, loading, onGive }: {
  fundings: Funding[];
  loading: boolean;
  onGive: () => void;
}) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(fundings.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = fundings.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  if (loading) {
    return (
      <div className="card overflow-hidden" aria-busy="true" aria-label="Loading funding history">
        <div className="border-b border-line px-4 py-3">
          <div className="h-3 w-32 animate-pulse rounded bg-status-bg" />
        </div>
        {[0, 1, 2, 3].map((n) => (
          <div key={n} className="flex items-center gap-3 border-b border-line px-4 py-5 last:border-0 sm:gap-6">
            <div className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-status-bg" />
            <div className="h-3 min-w-0 flex-1 animate-pulse rounded bg-status-bg" />
            <div className="h-3 w-14 shrink-0 animate-pulse rounded bg-status-bg sm:w-20" />
            <div className="hidden h-3 w-16 shrink-0 animate-pulse rounded bg-status-bg sm:block sm:w-24" />
            <div className="hidden h-3 w-20 shrink-0 animate-pulse rounded bg-status-bg md:block sm:w-28" />
          </div>
        ))}
      </div>
    );
  }

  if (fundings.length === 0) {
    return (
      <div className="card overflow-hidden">
        <EmptyState
          icon={<HandCoins size={26} strokeWidth={1.4} />}
          title="No contributions yet"
          description="Be the first to support our blood donation campaigns, transport, and storage facilities."
          action={<Button onClick={onGive}><HandCoins size={15} /> Give Fund</Button>}
        />
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Funding History</p>
        <span className="text-[11px] text-muted">{fundings.length} contribution{fundings.length === 1 ? "" : "s"}</span>
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[680px] border-collapse text-left">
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
                    <span className={cn("flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-[11px] font-bold text-brand-600")}>
                      {f.userName?.slice(0, 1).toUpperCase() || "D"}
                    </span>
                    {f.userName || "Anonymous donor"}
                  </span>
                </td>
                <td className="table-cell font-bold text-brand-600">{money(f.amountBdt ?? f.amount)}</td>
                <td className="table-cell text-[13px] text-muted">{formatDate(f.date)}</td>
                <td className="table-cell text-[12px] text-muted">{methodLabel(f.method)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-line md:hidden">
        {visible.map((f) => (
          <div key={f.id} className="flex items-start justify-between gap-4 p-4">
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold">{f.userName || "Anonymous donor"}</p>
              <p className="mt-1 text-[11px] text-muted">{formatDate(f.date)} · {methodLabel(f.method)}</p>
            </div>
            <span className="shrink-0 text-[15px] font-bold text-brand-600">{money(f.amountBdt ?? f.amount)}</span>
          </div>
        ))}
      </div>

      {fundings.length > PAGE_SIZE && <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} />}
    </div>
  );
}
