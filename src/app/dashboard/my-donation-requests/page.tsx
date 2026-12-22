"use client";

import { RequestsPageHeader, RequestsTable } from "@/components/features/requests-table";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useApp } from "@/components/providers";

export default function MyRequestsPage() {
  const { currentUser, requests } = useApp();
  if (!currentUser) return null;

  const mine = requests
    .filter((r) => r.requesterId === currentUser.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <DashboardShell breadcrumb="My donation requests" title="">
      <RequestsPageHeader
        title="My donation requests"
        subtitle="Every request you have created, with its status. Filter, view, edit or delete them here."
        showCreate={currentUser.status !== "blocked"}
      />

      <div className="mt-5">
        <RequestsTable
          requests={mine}
          role={currentUser.role}
          scope="mine"
          emptyTitle="You have not created any donation requests yet"
        />
      </div>
    </DashboardShell>
  );
}
