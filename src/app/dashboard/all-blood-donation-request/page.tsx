"use client";

import { RequestsPageHeader, RequestsTable } from "@/components/features/requests-table";
import { RoleGuard } from "@/components/features/role-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useApp } from "@/components/providers";

export default function AllRequestsPage() {
  const { currentUser, requests } = useApp();
  if (!currentUser) return null;

  const isVolunteer = currentUser.role === "volunteer";
  const all = [...requests].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <RoleGuard allow={["admin", "volunteer"]}>
      <DashboardShell breadcrumb="All blood requests" title="">
        <RequestsPageHeader
          title="All blood donation requests"
          subtitle={
            isVolunteer
              ? "View every request and update its status. Editing and deleting are restricted for volunteers."
              : "Every request on the platform, with its status. Filter, view, edit or delete any request here."
          }
          showCreate={currentUser.status !== "blocked" && !isVolunteer}
        />

        {isVolunteer && (
          <p className="mt-4 rounded-xl bg-accent-soft px-4 py-2.5 text-[11px] text-muted">
            Volunteer access: view all requests and update donation status only. Editing, deleting and user management are restricted.
          </p>
        )}

        <div className="mt-5">
          <RequestsTable
            requests={all}
            role={currentUser.role}
            scope="all"
            emptyTitle="No donation requests on the platform yet"
          />
        </div>
      </DashboardShell>
    </RoleGuard>
  );
}
