"use client";

import { DonationRequestForm } from "@/components/features/donation-request-form";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useApp } from "@/components/providers";

export default function CreateRequestPage() {
  const { currentUser } = useApp();
  if (!currentUser) return null;

  return (
    <DashboardShell breadcrumb="Create donation request" title="">
      <h1 className="text-[28px] font-bold tracking-[-0.035em] sm:text-[36px]">Create donation request</h1>
      <p className="mt-1.5 text-[13px] text-muted">Three short steps. Donors see your request on the public list once it is sent.</p>
      <DonationRequestForm />
    </DashboardShell>
  );
}
