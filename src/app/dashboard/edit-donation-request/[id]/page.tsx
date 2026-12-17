"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { DonationRequestForm } from "@/components/features/donation-request-form";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useApp } from "@/components/providers";
import { EmptyState } from "@/components/ui/empty-state";

export default function EditRequestPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { currentUser, requests, hydrated } = useApp();
  const request = requests.find((r) => r.id === params.id);

  useEffect(() => { if (hydrated && !currentUser) router.replace("/login"); }, [hydrated, currentUser, router]);

  return (
    <DashboardShell breadcrumb="Edit donation request" title="UPDATE A REQUEST">
      <h1 className="text-[32px] font-semibold tracking-[-0.035em] sm:text-[36px]">Edit donation request</h1>
      <p className="mt-2 text-[13px] text-muted">Update the details below and save your changes.</p>
      {request ? <DonationRequestForm initial={request} requestId={request.id} /> : <div className="card mt-8"><EmptyState title="Request not found" description="It may have been deleted." /></div>}
    </DashboardShell>
  );
}
