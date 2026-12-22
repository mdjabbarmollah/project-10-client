"use client";

import { ArrowRight, CalendarDays, Clock3, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { useApp } from "@/components/providers";
import { api } from "@/lib/api";
import { BLOOD_GROUPS, DonationRequest } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";
import { getDemoRequests } from "./demo-data";

const PAGE_SIZE = 9;

export default function DonationRequestsPage() {
  const router = useRouter();
  const { currentUser } = useApp();
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [filter, setFilter] = useState<string>("All");
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    api<any>("/donations/public")
      .then((data) => {
        if (!active) return;
        const list: any[] = data.requests ?? [];
        const mapped = list
          .map((r) => ({ ...r, id: r.id ?? String(r._id), requesterId: String(r.requesterId ?? "") }))
          .filter((r) => r.status === "pending");
        setRequests(data.demo ? getDemoRequests() : mapped);
      })
      .catch(() => {
        if (active) setRequests(getDemoRequests());
      });
    return () => { active = false; };
  }, []);

  // Only pending requests are ever rendered on this public page.
  const pending = requests.filter((r) => r.status === "pending");
  const filtered = filter === "All" ? pending : pending.filter((r) => r.bloodGroup === filter);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function view(request: DonationRequest) {
    const path = `/donation-requests/${request.id}`;
    // Request details are private — guests must sign in first.
    router.push(currentUser ? path : `/login?next=${encodeURIComponent(path)}`);
  }

  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-canvas">
      <Navbar />

      <main className="flex-1">
        {/* White header */}
        <section className="border-b border-[#F0E9E9] bg-white dark:border-line dark:bg-surface">
          <div className="mx-auto max-w-[1240px] px-6 py-12 sm:px-10 lg:py-14">
            <div className="flex flex-wrap items-start justify-between gap-5">
              <div>
                <h1 className="text-[32px] font-bold leading-tight tracking-[-0.035em] text-[#2F2F2F] dark:text-ink sm:text-[40px]">
                  Blood donation requests
                </h1>
                <p className="mt-2 text-[14px] text-[#6E6E6E] dark:text-muted">
                  People waiting for a donor right now. Open a request to see the full details.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#FFF3D6] px-4 py-2 text-[12px] font-semibold text-[#5C4A12] dark:bg-amber-500/15 dark:text-amber-200">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E8A415]" />
                {rows.length} pending requests
              </span>
            </div>

            <div className="mt-8 flex flex-wrap gap-2.5">
              {["All", ...BLOOD_GROUPS].map((group) => (
                <button
                  key={group}
                  type="button"
                  onClick={() => { setFilter(group); setPage(1); }}
                  aria-pressed={filter === group}
                  className={cn(
                    "h-10 min-w-[52px] rounded-full border px-5 text-[13px] font-semibold transition",
                    filter === group
                      ? "border-[#B0101E] bg-[#B0101E] text-white"
                      : "border-[#E6E0E0] bg-white text-[#3D3D3D] hover:border-[#B0101E] hover:text-[#B0101E] dark:border-line dark:bg-surface dark:text-ink dark:hover:border-coral dark:hover:text-coral"
                  )}
                >
                  {group}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Warm cream request grid */}
        <section className="bg-[#FDF5F3] dark:bg-canvas">
          <div className="mx-auto max-w-[1240px] px-6 py-12 sm:px-10 lg:py-14">
            {rows.length === 0 ? (
              <div className="rounded-2xl border border-[#F0E6E4] bg-white px-6 py-20 text-center dark:border-line dark:bg-surface">
                <p className="text-[16px] font-semibold text-[#2F2F2F] dark:text-ink">No pending requests right now</p>
                <p className="mt-2 text-[13px] text-[#6E6E6E] dark:text-muted">When someone needs blood, their request will appear here.</p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {rows.map((r) => (
                  <article key={r.id} className="flex flex-col rounded-2xl border border-[#F0E6E4] bg-white p-6 shadow-[0_8px_24px_rgba(60,25,25,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_32px_rgba(60,25,25,0.08)] dark:border-line dark:bg-surface">
                    <div className="flex items-start justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#B0101E] text-[16px] font-bold text-white">
                        {r.bloodGroup}
                      </span>
                      <span className="rounded-full bg-[#FFF3D6] px-3 py-1 text-[11px] font-semibold text-[#5C4A12] dark:bg-amber-500/15 dark:text-amber-200">Pending</span>
                    </div>

                    <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.16em] text-[#9B9B9B] dark:text-muted">Recipient</p>
                    <h2 className="mt-1 text-[18px] font-bold tracking-tight text-[#2F2F2F] dark:text-ink">{r.recipientName}</h2>

                    <div className="mt-5 flex-1 space-y-3 text-[13px] text-[#6E6E6E] dark:text-muted">
                      <p className="flex items-center gap-2">
                        <MapPin size={14} className="shrink-0 text-[#B0101E]" />
                        {[r.recipientUpazila, r.recipientDistrict].filter(Boolean).join(", ") || "Location unavailable"}
                      </p>
                      <p className="flex items-center gap-2"><CalendarDays size={14} className="shrink-0 text-[#B0101E]" /> {formatDate(r.donationDate)}</p>
                      <p className="flex items-center gap-2"><Clock3 size={14} className="shrink-0 text-[#B0101E]" /> {r.donationTime}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => view(r)}
                      className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#B0101E] text-[13px] font-bold text-[#B0101E] transition hover:bg-[#B0101E] hover:text-white dark:border-[#F4A7AF] dark:text-[#F4A7AF] dark:hover:bg-[#B0101E] dark:hover:text-white"
                    >
                      View details <ArrowRight size={15} />
                    </button>
                  </article>
                ))}
              </div>
            )}

            {pages > 1 && (
              <nav className="mt-12 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPage(n)}
                    aria-current={n === currentPage ? "page" : undefined}
                    className={cn(
                      "h-10 w-10 rounded-lg text-[13px] font-semibold transition",
                      n === currentPage ? "bg-[#B0101E] text-white" : "border border-[#E8E0DE] bg-white text-[#3D3D3D] hover:border-[#B0101E] hover:text-[#B0101E] dark:border-line dark:bg-surface dark:text-ink dark:hover:border-coral dark:hover:text-coral"
                    )}
                  >
                    {n}
                  </button>
                ))}
                {currentPage < pages && (
                  <button
                    type="button"
                    onClick={() => setPage(currentPage + 1)}
                    className="h-10 rounded-lg border border-[#E8E0DE] bg-white px-4 text-[13px] font-semibold text-[#3D3D3D] transition hover:border-[#B0101E] hover:text-[#B0101E] dark:border-line dark:bg-surface dark:text-ink dark:hover:border-coral dark:hover:text-coral"
                  >
                    Next
                  </button>
                )}
              </nav>
            )}
          </div>
        </section>

        {/* Dark contact footer */}
        <footer className="bg-[#1A1A1A] text-white/65">
          <div className="mx-auto flex max-w-[1240px] flex-col gap-3 px-6 py-7 text-[12px] sm:flex-row sm:items-center sm:justify-between sm:px-10">
            <p>© {new Date().getFullYear()} BloodBridge. All rights reserved.</p>
            <p>+880 1719-482605 · hello@bloodbridge.com</p>
          </div>
        </footer>
      </main>
    </div>
  );
}
