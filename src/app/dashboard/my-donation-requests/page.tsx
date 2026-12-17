"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { RequestsTable } from "@/components/features/requests-table";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useApp } from "@/components/providers";
import { Button } from "@/components/ui/button";

export default function MyRequestsPage() {
  const { currentUser, requests, hydrated } = useApp();
  const router = useRouter();
  useEffect(() => { if (hydrated && !currentUser) router.replace("/login"); }, [hydrated, currentUser, router]);
  if (!currentUser) return <div className="min-h-screen bg-canvas" />;

  const mine = requests.filter((r) => r.requesterId === currentUser.id);

  return (
    <DashboardShell breadcrumb="My donation requests" title="YOUR ACTIVITY">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div><h1 className="text-[34px] font-semibold tracking-[-0.035em]">My donation requests</h1><p className="mt-2 text-[13px] text-muted">Track and manage the requests you&apos;ve created.</p></div>
        <Link href="/dashboard/create-donation-request"><Button><Plus size={15} /> New request</Button></Link>
      </div>
      <div className="mt-8"><RequestsTable requests={mine} role={currentUser.role} scope="mine" /></div>
    </DashboardShell>
  );
}
