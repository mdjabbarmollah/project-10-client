"use client";

import { ArrowRight, CalendarDays, Clock3, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Navbar } from "@/components/layout/navbar";
import { useApp } from "@/components/providers";
import { api } from "@/lib/api";
import { BLOOD_GROUPS, DonationRequest } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";
import { getDemoRequests } from "./demo-data";

const PAGE_SIZE = 9;

function InfoBlock({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#FBECEE] text-[#9E1B3A] dark:bg-rose-500/15 dark:text-rose-300">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[9px] font-bold uppercase leading-none tracking-[0.15em] text-[#9A8F8F] dark:text-muted">{label}</p>
        <p className="mt-1 truncate text-[12.5px] font-bold leading-tight text-[#1F1F1F] dark:text-ink">{value}</p>
      </div>
    </div>
  );
}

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
        <section className="bg-white dark:bg-surface">
          <div className="mx-auto max-w-[1240px] px-6 pb-8 pt-10 sm:px-10 sm:pt-12">
            <div className="flex flex-wrap items-center justify-between gap-5">
              <div>
                <h1 className="text-[32px] font-extrabold leading-tight tracking-[-0.035em] text-[#1F1F1F] dark:text-ink sm:text-[40px]">
                  Blood donation requests
                </h1>
                <p className="mt-2.5 text-[14px] text-[#777070] dark:text-muted">
                  People waiting for a donor right now. Open a request to see the full details.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#F9DEDB] px-4 py-2 text-[12px] font-semibold text-[#7E1D1D] dark:bg-rose-500/15 dark:text-rose-200">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D4463F]" aria-hidden="true" />
                {filtered.length} pending {filtered.length === 1 ? "request" : "requests"}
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
                    "h-9 min-w-[46px] rounded-full border px-4 text-[12.5px] font-semibold transition focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#8E1737]/20",
                    filter === group
                      ? "border-[#8E1737] bg-[#8E1737] text-white"
                      : "border-[#EFE6E6] bg-white text-[#3D3D3D] hover:border-[#8E1737] hover:text-[#8E1737] dark:border-line dark:bg-surface dark:text-ink dark:hover:border-[#F4A7AF] dark:hover:text-[#F4A7AF]"
                  )}
                >
                  {group}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Warm pink request grid */}
        <section className="bg-[#FDF4F3] dark:bg-canvas">
          <div className="mx-auto max-w-[1240px] px-6 py-10 sm:px-10 sm:py-12">
            {rows.length === 0 ? (
              <div className="rounded-2xl border border-[#F0E6E4] bg-white px-6 py-20 text-center dark:border-line dark:bg-surface">
                <p className="text-[16px] font-semibold text-[#2F2F2F] dark:text-ink">No pending requests right now</p>
                <p className="mt-2 text-[13px] text-[#6E6E6E] dark:text-muted">When someone needs blood, their request will appear here.</p>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {rows.map((r) => (
                  <article
                    key={r.id}
                    className="group flex flex-col overflow-hidden rounded-[20px] border border-[#F2E7E6] bg-white shadow-[0_12px_30px_rgba(110,30,55,0.10)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_38px_rgba(110,30,55,0.16)] dark:border-line dark:bg-surface"
                  >
                    {/* Maroon header */}
                    <div className="relative overflow-hidden bg-gradient-to-br from-[#8E1636] via-[#7D1734] to-[#6A1B31] px-5 pb-8 pt-5">
                      <span className="pointer-events-none absolute -bottom-10 -right-8 h-36 w-36 rounded-full bg-white/[0.06]" aria-hidden="true" />
                      <span className="pointer-events-none absolute -bottom-16 right-10 h-32 w-32 rounded-full bg-white/[0.04]" aria-hidden="true" />
                      <div className="relative flex items-start justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/90">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#F0A9A1]" aria-hidden="true" />
                          Pending
                        </span>
                        <span className="flex h-11 min-w-[44px] items-center justify-center rounded-[12px] bg-white px-2.5 text-[16px] font-extrabold tracking-tight text-[#8E1636] shadow-sm">
                          {r.bloodGroup}
                        </span>
                      </div>
                      <p className="relative mt-6 text-[9.5px] font-bold uppercase tracking-[0.2em] text-white/65">Recipient</p>
                      <h2 className="relative mt-1.5 truncate text-[20px] font-bold leading-tight tracking-tight text-white">{r.recipientName}</h2>
                    </div>

                    {/* White body with ticket notches */}
                    <div className="relative flex flex-1 flex-col bg-white px-5 pb-5 pt-5 dark:bg-surface">
                      <span className="pointer-events-none absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full bg-[#FDF4F3] dark:bg-canvas" aria-hidden="true" />
                      <span className="pointer-events-none absolute -right-2.5 -top-2.5 h-5 w-5 rounded-full bg-[#FDF4F3] dark:bg-canvas" aria-hidden="true" />

                      <InfoBlock
                        icon={<MapPin size={14} aria-hidden="true" />}
                        label="Location"
                        value={[r.recipientUpazila, r.recipientDistrict].filter(Boolean).join(", ") || "Location unavailable"}
                      />

                      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <InfoBlock icon={<CalendarDays size={14} aria-hidden="true" />} label="Date" value={formatDate(r.donationDate)} />
                        <InfoBlock icon={<Clock3 size={14} aria-hidden="true" />} label="Time" value={r.donationTime || "—"} />
                      </div>

                      <button
                        type="button"
                        onClick={() => view(r)}
                        className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#16282F] text-[12.5px] font-bold text-white transition hover:bg-[#223B44] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#16282F]/25 dark:bg-charcoal dark:hover:bg-charcoal-soft"
                      >
                        View details <ArrowRight size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {pages > 1 && (
              <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPage(n)}
                    aria-current={n === currentPage ? "page" : undefined}
                    className={cn(
                      "h-10 w-10 rounded-full text-[13px] font-semibold transition",
                      n === currentPage ? "bg-[#8E1737] text-white" : "border border-[#E8E0DE] bg-white text-[#3D3D3D] hover:border-[#8E1737] hover:text-[#8E1737] dark:border-line dark:bg-surface dark:text-ink dark:hover:border-coral dark:hover:text-coral"
                    )}
                  >
                    {n}
                  </button>
                ))}
                {currentPage < pages && (
                  <button
                    type="button"
                    onClick={() => setPage(currentPage + 1)}
                    className="h-10 rounded-full border border-[#E8E0DE] bg-white px-4 text-[13px] font-semibold text-[#3D3D3D] transition hover:border-[#8E1737] hover:text-[#8E1737] dark:border-line dark:bg-surface dark:text-ink dark:hover:border-coral dark:hover:text-coral"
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
