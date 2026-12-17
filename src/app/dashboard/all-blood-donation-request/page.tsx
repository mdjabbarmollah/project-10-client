"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { RequestsTable } from "@/components/features/requests-table";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useApp } from "@/components/providers";
import { Button } from "@/components/ui/button";

export default function AllRequestsPage() {
  const { currentUser, requests, hydrated } = useApp();
  const router = useRouter();
  useEffect(() => { if (hydrated && !currentUser) router.replace("/login"); }, [hydrated, currentUser, router]);
  if (!currentUser) return <div className="min-h-screen bg-canvas" />;
  if (currentUser.role === "donor") return <div className="min-h-screen bg-canvas p-10 text-sm text-muted">You don&apos;t have access to this page.</div>;

  return (
    <DashboardShell breadcrumb="All donation requests" title="COMMUNITY MANAGEMENT">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div><h1 className="text-[34px] font-semibold tracking-[-0.035em]">All donation requests</h1><p className="mt-2 text-[13px] text-muted">Manage blood requests across the community.</p></div>
        <Link href="/dashboard/create-donation-request"><Button><Plus size={15} /> New request</Button></Link>
      </div>
      {currentUser.role === "volunteer" && <p className="mt-4 rounded-lg bg-[#F8F3F1] px-4 py-2.5 text-[11px] text-muted">As a volunteer you can view all requests and update their status.</p>}
      <div className="mt-8"><RequestsTable requests={requests} role={currentUser.role} scope="all" /></div>
    </DashboardShell>
  );
}
