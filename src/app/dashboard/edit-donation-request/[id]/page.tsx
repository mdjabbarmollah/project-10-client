"use client";

import { useParams } from "next/navigation";
import { DonationRequestForm } from "@/components/features/donation-request-form";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useApp } from "@/components/providers";
import { EmptyState } from "@/components/ui/empty-state";
import { RoleGuard } from "@/components/features/role-guard";

export default function EditRequestPage() {
  const params = useParams<{ id: string }>();
  const { currentUser, requests } = useApp();
  if (!currentUser) return null;

  const request = requests.find((r) => r.id === params.id);
  const canEdit =
    currentUser.role === "admin" ||
    (currentUser.role === "donor" && request?.requesterId === currentUser.id);

  return (
    <RoleGuard allow={["admin", "donor"]}>
      <DashboardShell breadcrumb="Edit donation request" title="UPDATE A REQUEST">
        <h1 className="text-[32px] font-semibold tracking-[-0.035em] sm:text-[36px]">Edit donation request</h1>
        <p className="mt-2 text-[13px] text-muted">Update the details below and save your changes.</p>
        {!request ? (
          <div className="card mt-8"><EmptyState title="Request not found" description="It may have been deleted." /></div>
        ) : canEdit ? (
          <DonationRequestForm initial={request} requestId={request.id} />
        ) : (
          <div className="card mt-8"><EmptyState title="Access restricted" description="You can only edit your own donation requests." /></div>
        )}
      </DashboardShell>
    </RoleGuard>
  );
}
