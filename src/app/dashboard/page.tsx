"use client";

import { ArrowRight, Heart, Plus, Sparkles, UserRound, Users, HandCoins } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { DonationChart } from "@/components/features/donation-chart";
import { RequestsTable } from "@/components/features/requests-table";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useApp } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { greeting, money } from "@/lib/utils";

export default function DashboardHome() {
  const { currentUser, requests, users, fundings, hydrated } = useApp();
  const router = useRouter();

  useEffect(() => { if (hydrated && !currentUser) router.replace("/login"); }, [hydrated, currentUser, router]);

  if (!currentUser) return <div className="min-h-screen bg-canvas" />;
  const isDonor = currentUser.role === "donor";
  const mine = requests.filter((r) => r.requesterId === currentUser.id).slice(0, 3);

  const stats = [
    { label: "Community donors", value: String(users.filter((u) => u.role === "donor").length), icon: Users, tone: "bg-brand-50 text-brand-500" },
    { label: "Community funding", value: money(fundings.reduce((s, f) => s + f.amount, 0)), icon: HandCoins, tone: "bg-[#E7F1E9] text-[#4B7E58]" },
    { label: "Donation requests", value: String(requests.length), icon: Heart, tone: "bg-[#EEEAF7] text-[#7361A3]" },
  ];

  return (
    <DashboardShell breadcrumb="Overview" title="YOUR DASHBOARD">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.035em] sm:text-[38px]">{greeting()}, {currentUser.name.split(" ")[0]} <span className="text-brand-500">✳</span></h1>
          <p className="mt-2 text-[13px] text-muted">Here&apos;s what&apos;s happening in your blood donation community.</p>
        </div>
        <Link href="/dashboard/create-donation-request"><Button><Plus size={15} /> New request</Button></Link>
      </div>

      {!isDonor && (
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="card flex items-center gap-4 p-5">
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${s.tone}`}><Icon size={19} /></span>
                <div><p className="text-[22px] font-semibold tracking-tight">{s.value}</p><p className="text-[11px] text-muted">{s.label}</p></div>
              </div>
            );
          })}
        </div>
      )}

      {!isDonor && <div className="mt-6"><DonationChart requests={requests} /></div>}

      <div className="mt-8 grid gap-5 xl:grid-cols-[1fr_290px]">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div><p className="text-[10px] font-bold uppercase tracking-wider text-muted">{isDonor ? "Your activity" : "Community"}</p><h2 className="mt-1 text-[19px] font-semibold tracking-tight">{isDonor ? "Your recent requests" : "Recent requests"}</h2></div>
            <Link href={isDonor ? "/dashboard/my-donation-requests" : "/dashboard/all-blood-donation-request"} className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-600">View all <ArrowRight size={12} /></Link>
          </div>
          {isDonor ? (
            mine.length === 0 ? (
              <div className="card flex flex-col items-center px-6 py-14 text-center">
                <Heart size={26} strokeWidth={1.4} className="mb-4 text-brand-300" />
                <p className="text-sm font-semibold">No requests yet</p>
                <p className="mt-1 text-xs text-muted">Create your first request and let the community help.</p>
                <Link href="/dashboard/create-donation-request" className="mt-5"><Button>Create a request</Button></Link>
              </div>
            ) : <RequestsTable requests={mine} role={currentUser.role} scope="mine" compact emptyTitle="No recent requests" />
          ) : (
            <RequestsTable requests={requests.slice(0, 5)} role={currentUser.role} scope="all" compact />
          )}
          {isDonor && mine.length > 0 && (
            <Link href="/dashboard/my-donation-requests" className="mt-4 inline-flex"><Button variant="outline" size="sm">View my all requests <ArrowRight size={13} /></Button></Link>
          )}
        </div>

        <div className="card h-fit p-5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Quick actions</p>
          <h3 className="mt-1 text-[19px] font-semibold tracking-tight">Make a difference</h3>
          <div className="mt-5 space-y-2">
            <Link href="/donation-requests" className="flex items-center gap-3 rounded-xl border border-line p-3.5 transition hover:border-brand-300 hover:bg-brand-50">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-500"><Heart size={16} /></span>
              <span className="flex-1"><b className="block text-[12px]">Browse requests</b><small className="text-[10px] text-muted">Find someone who needs you</small></span>
              <ArrowRight size={13} className="text-muted" />
            </Link>
            <Link href="/dashboard/profile" className="flex items-center gap-3 rounded-xl border border-line p-3.5 transition hover:border-brand-300 hover:bg-brand-50">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEEAF7] text-[#7361A3]"><UserRound size={16} /></span>
              <span className="flex-1"><b className="block text-[12px]">Update profile</b><small className="text-[10px] text-muted">Keep your details up to date</small></span>
              <ArrowRight size={13} className="text-muted" />
            </Link>
            <div className="flex items-start gap-3 rounded-xl bg-brand-50 p-3.5">
              <Sparkles size={16} className="mt-0.5 text-brand-500" />
              <p className="text-[11px] leading-relaxed text-[#8F4740]">One donation can help save up to three lives.</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
