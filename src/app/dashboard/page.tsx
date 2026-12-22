"use client";

import { ArrowRight, Droplet, HandCoins, Plus, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { RequestsTable } from "@/components/features/requests-table";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useApp } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { DonationRequest, RequestStatus, Role, STATUS_LABEL } from "@/lib/types";
import { formatDate, initials } from "@/lib/utils";

type Stats = { donors: number; funding: number; requests: number };
type Range = "daily" | "weekly" | "monthly";
const tk = (amount: number) => `${Math.round(amount).toLocaleString("en-BD")} tk`;

const OVERVIEW_STATUS_STYLES: Record<RequestStatus, string> = {
  pending: "bg-[#FEF5D6] text-[#A87100] dark:bg-amber-500/15 dark:text-amber-300",
  inprogress: "bg-[#EAF3FF] text-[#2563EB] dark:bg-blue-500/15 dark:text-blue-300",
  done: "bg-[#E6F6EC] text-[#1B7A43] dark:bg-emerald-500/15 dark:text-emerald-300",
  canceled: "bg-[#F3EFEA] text-[#7A6650] dark:bg-stone-500/20 dark:text-stone-300",
};

function chartData(requests: DonationRequest[], range: Range) {
  const now = new Date();
  if (range === "weekly") {
    const counts = Array(8).fill(0) as number[];
    requests.forEach((r) => {
      const days = (now.getTime() - new Date(r.createdAt).getTime()) / 86400000;
      const idx = 7 - Math.min(7, Math.max(0, Math.floor(days / 7)));
      counts[idx]++;
    });
    return counts.map((count, i) => ({ label: `W${i + 1}`, count }));
  }
  if (range === "daily") {
    const counts = Array(7).fill(0) as number[];
    requests.forEach((r) => {
      const days = Math.floor((now.getTime() - new Date(r.createdAt).getTime()) / 86400000);
      const idx = 6 - Math.min(6, Math.max(0, days));
      counts[idx]++;
    });
    return counts.map((count, i) => {
      const d = new Date(now); d.setDate(d.getDate() - (6 - i));
      return { label: d.toLocaleDateString("en-GB", { weekday: "short" }), count };
    });
  }
  const counts = Array(6).fill(0) as number[];
  requests.forEach((r) => {
    const d = new Date(r.createdAt);
    const idx = (now.getFullYear() - d.getFullYear()) * 12 + now.getMonth() - d.getMonth();
    counts[5 - Math.min(5, Math.max(0, idx))]++;
  });
  return counts.map((count, i) => {
    const d = new Date(now); d.setMonth(d.getMonth() - (5 - i));
    return { label: d.toLocaleDateString("en-GB", { month: "short" }), count };
  });
}

function RecentRequestsCard({ requests }: { requests: DonationRequest[] }) {
  const recent = [...requests]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  return (
    <section
      aria-labelledby="recent-requests-heading"
      className="mt-5 overflow-hidden rounded-2xl border border-[#F0E6E4] bg-white dark:border-line dark:bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-4 pt-5 sm:px-6">
        <div>
          <h2 id="recent-requests-heading" className="text-[16px] font-bold tracking-tight text-[#1E293B] dark:text-ink">
            Recent donation requests
          </h2>
          <p className="mt-0.5 text-[11px] text-muted">
            Latest activity across the platform (showing up to 3 recent requests)
          </p>
        </div>
        <Link
          href="/dashboard/all-blood-donation-request"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#EAE0DF] bg-white px-3.5 text-[11px] font-semibold text-[#1E293B] transition hover:border-[#8E1230]/40 hover:bg-[#FDF6F7] hover:text-[#8E1230] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1230]/25 dark:border-line dark:bg-surface dark:text-ink dark:hover:border-coral dark:hover:text-coral"
        >
          View all requests <ArrowRight size={13} />
        </Link>
      </div>

      {recent.length === 0 ? (
        <div className="border-t border-[#F3ECEB] px-6 py-10 text-center dark:border-line">
          <p className="text-[13px] font-semibold text-[#1E293B] dark:text-ink">No donation requests yet</p>
          <p className="mt-1 text-[11px] text-muted">New requests across BloodBridge will appear here automatically.</p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-y border-[#F3ECEB] bg-[#FCFBFB] dark:border-line dark:bg-canvas">
                  <th className="py-3 pl-6 pr-4 text-[11px] font-semibold text-[#64748B] dark:text-muted">Requester</th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#64748B] dark:text-muted">Blood group</th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#64748B] dark:text-muted">Hospital</th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#64748B] dark:text-muted">Date &amp; Time</th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-[#64748B] dark:text-muted">Status</th>
                  <th className="py-3 pl-4 pr-6 text-right text-[11px] font-semibold text-[#64748B] dark:text-muted">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3ECEB] dark:divide-line">
                {recent.map((r) => {
                  const displayName = r.requesterName || r.recipientName;
                  return (
                    <tr key={r.id} className="transition-colors hover:bg-[#FCF9F9] dark:hover:bg-canvas">
                      <td className="py-3.5 pl-6 pr-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#7A102B] text-[11px] font-bold text-white shadow-sm">
                            {initials(displayName)}
                          </span>
                          <span className="truncate text-[13px] font-semibold text-[#1E293B] dark:text-ink">
                            {displayName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex h-6 min-w-[34px] items-center justify-center rounded-full bg-[#FDECEF] px-2.5 text-[11px] font-bold text-[#B0101E] dark:bg-rose-500/15 dark:text-rose-300">
                          {r.bloodGroup}
                        </span>
                      </td>
                      <td className="max-w-[260px] truncate px-4 py-3.5 text-[12.5px] text-[#475569] dark:text-muted" title={r.hospitalName}>
                        {r.hospitalName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-[12px] font-medium tabular-nums text-[#1E293B] dark:text-ink">
                        {formatDate(r.donationDate)}
                        {r.donationTime ? <span className="text-muted"> • </span> : null}
                        {r.donationTime}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold ${OVERVIEW_STATUS_STYLES[r.status]}`}>
                          {STATUS_LABEL[r.status]}
                        </span>
                      </td>
                      <td className="py-3.5 pl-4 pr-6 text-right">
                        <Link
                          href={`/donation-requests/${r.id}`}
                          className="inline-flex h-8 items-center justify-center whitespace-nowrap rounded-lg border border-[#E6DFDF] bg-white px-3.5 text-[11px] font-semibold text-[#1E293B] transition hover:border-[#8E1230] hover:bg-[#FDF6F7] hover:text-[#8E1230] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1230]/25 dark:border-line dark:bg-surface dark:text-ink dark:hover:border-coral dark:hover:text-coral"
                        >
                          View details
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="divide-y divide-[#F3ECEB] border-t border-[#F3ECEB] dark:divide-line dark:border-line md:hidden">
            {recent.map((r) => {
              const displayName = r.requesterName || r.recipientName;
              return (
                <div key={r.id} className="p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#7A102B] text-[11px] font-bold text-white">
                        {initials(displayName)}
                      </span>
                      <span className="truncate text-[13px] font-semibold text-[#1E293B] dark:text-ink">
                        {displayName}
                      </span>
                    </div>
                    <span className="inline-flex h-6 min-w-[34px] shrink-0 items-center justify-center rounded-full bg-[#FDECEF] px-2.5 text-[11px] font-bold text-[#B0101E] dark:bg-rose-500/15 dark:text-rose-300">
                      {r.bloodGroup}
                    </span>
                  </div>
                  <p className="mt-2.5 truncate text-[12px] text-[#475569] dark:text-muted">{r.hospitalName}</p>
                  <p className="mt-1 text-[11px] font-medium tabular-nums text-[#64748B] dark:text-muted">
                    {formatDate(r.donationDate)}{r.donationTime ? ` • ${r.donationTime}` : ""}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold ${OVERVIEW_STATUS_STYLES[r.status]}`}>
                      {STATUS_LABEL[r.status]}
                    </span>
                    <Link
                      href={`/donation-requests/${r.id}`}
                      className="inline-flex h-8 items-center justify-center rounded-lg border border-[#E6DFDF] bg-white px-3.5 text-[11px] font-semibold text-[#1E293B] transition hover:border-[#8E1230] hover:text-[#8E1230] dark:border-line dark:bg-surface dark:text-ink"
                    >
                      View details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

function RequestChart({ requests }: { requests: DonationRequest[] }) {
  const [range, setRange] = useState<Range>("weekly");
  const data = chartData(requests, range);
  const rawMax = Math.max(0, ...data.map((d) => d.count));
  const max = Math.max(1, rawMax);
  const mid = max > 1 ? Math.round(max / 2) : null;
  const peak = rawMax > 0 ? data.reduce((best, d, i) => (d.count > data[best].count ? i : best), 0) : -1;

  return (
    <div className="rounded-2xl border border-[#F0E6E4] bg-white p-5 sm:p-6 dark:border-line dark:bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Activity</p>
          <h2 className="mt-1 text-[16px] font-bold tracking-tight text-[#1E293B] dark:text-ink">Donation requests</h2>
        </div>
        <div className="flex items-center gap-1 rounded-full border border-[#EFE9E9] bg-[#FCFBFB] p-1 dark:border-line dark:bg-canvas">
          {(["daily", "weekly", "monthly"] as Range[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              aria-pressed={range === r}
              className={`rounded-full px-3 py-1 text-[10px] font-bold capitalize transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#13262B]/30 ${
                range === r
                  ? "bg-[#13262B] text-white shadow-sm"
                  : "text-muted hover:text-[#B0101E] dark:hover:text-coral"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-7 flex gap-3">
        <div className="flex h-[156px] flex-col justify-between pb-6 pt-1 text-right text-[10px] tabular-nums text-muted">
          <span>{max}</span>
          <span>{mid ?? ""}</span>
          <span>0</span>
        </div>
        <div className="flex flex-1 items-end gap-2 border-b border-[#EFE9E9] dark:border-line sm:gap-3">
          {data.map((d, i) => {
            const isPeak = i === peak && d.count > 0;
            const barHeight = d.count === 0 ? 4 : Math.max(8, (d.count / max) * 116);
            return (
              <div
                key={d.label}
                title={`${d.label}: ${d.count} request${d.count === 1 ? "" : "s"}`}
                className="group flex flex-1 flex-col items-center gap-2 pb-2"
              >
                <span className="h-3.5 text-[10px] font-bold tabular-nums text-[#1E293B] dark:text-ink">
                  {d.count > 0 ? d.count : ""}
                </span>
                <div
                  className={`w-full max-w-[30px] rounded-t-md transition-all duration-300 ${
                    isPeak
                      ? "bg-[#13262B] group-hover:bg-[#1E3B42] dark:bg-coral"
                      : "bg-[#BFE3D5] group-hover:bg-[#9FD4BF] dark:bg-emerald-400/35"
                  }`}
                  style={{ height: `${barHeight}px` }}
                />
                <span className={`text-[10px] ${isPeak ? "font-bold text-[#1E293B] dark:text-ink" : "text-muted"}`}>
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StatusBreakdown({ requests }: { requests: DonationRequest[] }) {
  const rows: { label: string; key: RequestStatus; color: string; text: string }[] = [
    { label: "Pending", key: "pending", color: "bg-[#E55B64]", text: "text-[#B0101E] dark:text-rose-300" },
    { label: "In progress", key: "inprogress", color: "bg-[#13262B] dark:bg-sky-400", text: "text-[#13262B] dark:text-sky-200" },
    { label: "Done", key: "done", color: "bg-[#2E9E5B]", text: "text-[#1B7A43] dark:text-emerald-300" },
    { label: "Canceled", key: "canceled", color: "bg-[#9A8570]", text: "text-[#7A6650] dark:text-stone-300" },
  ];
  const total = Math.max(1, requests.length);
  return (
    <div className="rounded-2xl border border-[#F0E6E4] bg-white p-5 sm:p-6 dark:border-line dark:bg-surface">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[16px] font-bold tracking-tight text-[#1E293B] dark:text-ink">Requests by status</h2>
        <span className="text-[11px] font-bold tabular-nums text-[#B0101E] dark:text-coral">{requests.length}</span>
      </div>
      <div className="mt-6 space-y-5">
        {rows.map((row) => {
          const count = requests.filter((r) => r.status === row.key).length;
          const pct = Math.min(100, (count / total) * 100);
          return (
            <div key={row.key}>
              <div className="flex items-center justify-between text-[11.5px]">
                <span className="font-semibold text-[#334155] dark:text-ink">{row.label}</span>
                <span className={`font-bold tabular-nums ${row.text}`}>{count}</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F1EAEA] dark:bg-status-bg">
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${row.color}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function WelcomeBanner({ name, role, subtitle, showCreate = true }: { name: string; role: Role; subtitle: string; showCreate?: boolean }) {
  return (
    <section className="relative overflow-hidden rounded-[22px] bg-gradient-to-r from-[#8C173F] via-[#7E123A] to-[#6C1036] px-5 pb-8 pt-6 text-white shadow-[0_18px_40px_-26px_rgba(108,16,54,0.7)] sm:px-8 sm:pb-10 sm:pt-8">
      {/* Decorative rings, droplet outline and light corner shape */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-white/[0.07]" />
        <div className="absolute right-20 top-8 h-44 w-44 rounded-full bg-white/[0.05]" />
        <div className="absolute -bottom-28 right-24 h-64 w-64 rounded-full bg-white/[0.05]" />
        <div className="absolute -bottom-10 -right-10 h-16 w-[46%] -rotate-[7deg] rounded-[40px] bg-[#F5F3F5] sm:h-20" />
      </div>
      <div className="relative">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.18em] text-white/90">
          <span className="h-1.5 w-1.5 rounded-full bg-[#F58A98]" aria-hidden="true" />
          {role} dashboard
        </span>
        <div className="mt-4 flex items-center gap-3">
          <h1 className="text-[26px] font-bold leading-tight tracking-[-0.03em] sm:text-[36px]">Welcome back, {name}</h1>
          <Droplet size={44} strokeWidth={1} className="hidden shrink-0 text-white/20 sm:block" aria-hidden="true" />
        </div>
        <p className="mt-2 text-[12.5px] text-white/75 sm:text-[13.5px]">{subtitle}</p>
        {showCreate && (
          <Link
            href="/dashboard/create-donation-request"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-white pl-4 pr-5 text-[12px] font-bold text-[#1B1B1B] shadow-sm transition hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#7E123A]"
          >
            <Plus size={14} strokeWidth={2.6} aria-hidden="true" /> New request
          </Link>
        )}
      </div>
    </section>
  );
}

function NoRequestsCard({ description, showCreate = true, className = "mt-4" }: { description: string; showCreate?: boolean; className?: string }) {
  return (
    <section className={`flex flex-col gap-4 rounded-2xl border border-[#F0E6E4] bg-white px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-line dark:bg-surface ${className}`}>
      <div className="flex items-center gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FBE9EC] text-[#8E1230] dark:bg-rose-500/15 dark:text-rose-300">
          <Droplet size={18} strokeWidth={0} fill="currentColor" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-[14px] font-bold tracking-tight text-[#1E293B] dark:text-ink">No requests yet</h2>
          <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">{description}</p>
        </div>
      </div>
      {showCreate && (
        <Link
          href="/dashboard/create-donation-request"
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-[#13262B] px-5 text-[12px] font-bold text-white transition hover:bg-[#1F3B42] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#13262B]/30 dark:bg-coral dark:text-[#13262B]"
        >
          Create your first request
        </Link>
      )}
    </section>
  );
}

export default function DashboardHome() {
  const { currentUser, requests, users, fundings } = useApp();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    if (!currentUser || currentUser.role === "donor") return;
    const token = typeof window !== "undefined" ? localStorage.getItem("bb_token") ?? undefined : undefined;
    api<{ stats: Stats }>("/users/stats", { token }).then((data) => setStats(data.stats)).catch(() => {});
  }, [currentUser]);

  if (!currentUser) return null;
  const isDonor = currentUser.role === "donor";
  const canCreate = currentUser.status !== "blocked" && currentUser.role !== "volunteer";
  const mine = requests
    .filter((r) => r.requesterId === currentUser.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  const kpis = [
    {
      label: "Total users / donors",
      value: String(stats?.donors ?? users.filter((u) => u.role === "donor").length),
      icon: Users,
      tone: "bg-[#E6F3F0] text-[#1B7A43] dark:bg-emerald-500/15 dark:text-emerald-300",
    },
    {
      label: "Total funding",
      value: tk(stats?.funding ?? fundings.reduce((s, f) => s + f.amount, 0)),
      icon: HandCoins,
      tone: "bg-[#FDECEC] text-[#B0101E] dark:bg-rose-500/15 dark:text-rose-300",
    },
    {
      label: "Total blood donation requests",
      value: String(stats?.requests ?? requests.length),
      icon: Droplet,
      tone: "bg-[#EAF1FF] text-[#1D4ED8] dark:bg-blue-500/15 dark:text-blue-300",
    },
  ];

  return (
    <DashboardShell breadcrumb="Overview" title="">
      {isDonor ? (
        <>
          <WelcomeBanner name={currentUser.name} role={currentUser.role} subtitle="Here is how your donation activity is doing today." showCreate={canCreate} />

          {/* Requirement: hide the recent-requests section when the donor has no requests yet. */}
          {mine.length > 0 && (
            <div className="mt-6">
              <div className="mb-4"><p className="text-[10px] font-bold uppercase tracking-wider text-muted">Your activity</p><h2 className="mt-1 text-[18px] font-bold">My recent donation requests</h2></div>
              <RequestsTable requests={mine} role={currentUser.role} scope="mine" compact emptyTitle="No recent requests" />
              <Link href="/dashboard/my-donation-requests" className="mt-4 inline-flex">
                <Button variant="outline" size="sm">View my all requests <ArrowRight size={13} /></Button>
              </Link>
            </div>
          )}
        </>
      ) : (
        <>
          {/* Welcome banner */}
          <WelcomeBanner name={currentUser.name} role={currentUser.role} subtitle="Here is how BloodBridge is doing today." showCreate={canCreate} />

          {/* KPI cards */}
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {kpis.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="flex items-center gap-4 rounded-2xl border border-[#F0E6E4] bg-white px-5 py-4 transition hover:border-[#E5D4D4] hover:shadow-soft dark:border-line dark:bg-surface"
                >
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${kpi.tone}`}>
                    <Icon size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[21px] font-bold leading-tight tracking-[-0.02em] tabular-nums text-[#1E293B] dark:text-ink">
                      {kpi.value}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">{kpi.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {requests.length === 0 ? (
            <NoRequestsCard className="mt-5" description="New donation requests across BloodBridge will show up here." showCreate={canCreate} />
          ) : (
            <>
              {/* Recent donation requests */}
              <RecentRequestsCard requests={requests} />

              {/* Chart + status */}
              <div className="mt-5 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
                <RequestChart requests={requests} />
                <StatusBreakdown requests={requests} />
              </div>
            </>
          )}

          {/* Admin-only extras */}
          {currentUser.role === "admin" && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F0E6E4] bg-white p-5 transition hover:border-[#E5D4D4] hover:shadow-soft dark:border-line dark:bg-surface">
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EAF1FF] text-[#1D4ED8] dark:bg-blue-500/15 dark:text-blue-300">
                  <Users size={18} />
                </span>
                <div>
                  <h2 className="text-[15px] font-bold text-[#1E293B] dark:text-ink">User management</h2>
                  <p className="mt-0.5 text-[11px] text-muted">Block or unblock users, and assign volunteer or admin roles.</p>
                </div>
              </div>
              <Link href="/dashboard/all-users">
                <Button className="h-9 rounded-lg bg-[#13262B] px-4 text-[11px] font-semibold text-white hover:bg-[#1F3B42]">
                  Manage users <ArrowRight size={13} />
                </Button>
              </Link>
            </div>
          )}
        </>
      )}
    </DashboardShell>
  );
}
