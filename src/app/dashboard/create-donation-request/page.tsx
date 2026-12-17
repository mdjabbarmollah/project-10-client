"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DonationRequestForm } from "@/components/features/donation-request-form";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useApp } from "@/components/providers";

export default function CreateRequestPage() {
  const { currentUser, hydrated } = useApp();
  const router = useRouter();
  useEffect(() => { if (hydrated && !currentUser) router.replace("/login"); }, [hydrated, currentUser, router]);
  if (!currentUser) return <div className="min-h-screen bg-canvas" />;

  return (
    <DashboardShell breadcrumb="Create donation request" title="HELP SOMEONE FIND A DONOR">
      <h1 className="text-[32px] font-semibold tracking-[-0.035em] sm:text-[36px]">Create a donation request</h1>
      <p className="mt-2 text-[13px] text-muted">Share the details so our community can be there for you.</p>
      <DonationRequestForm />
    </DashboardShell>
  );
}
