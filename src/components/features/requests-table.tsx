"use client";

import { AlertTriangle, CalendarDays, Clock, Droplet, Eye, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { BlockedNotice } from "@/components/features/blocked-notice";
import { useApp } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/ui/toast";
import { DonationRequest, RequestStatus, Role, STATUS_LABEL } from "@/lib/types";
import { cn, formatDate, initials } from "@/lib/utils";

const filters: { key: "all" | RequestStatus; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "inprogress", label: "In progress" },
  { key: "done", label: "Done" },
  { key: "canceled", label: "Canceled" },
];

const statusButtonLabel: Record<RequestStatus, string> = {
  pending: "Mark pending",
  inprogress: "In progress",
  done: "Done",
  canceled: "Cancel",
};

const statusPill: Record<RequestStatus, { wrap: string; dot: string }> = {
  pending: {
    wrap: "bg-[#FBEBD4] text-[#7A4F0B] dark:bg-amber-500/20 dark:text-amber-200",
    dot: "bg-[#C98A1B] dark:bg-amber-300",
  },
  inprogress: {
    wrap: "bg-[#E4F3EE] text-[#0F2B2E] dark:bg-teal-500/20 dark:text-teal-200",
    dot: "bg-[#15803D] dark:bg-emerald-300",
  },
  done: {
    wrap: "bg-[#E4F3EE] text-[#0F5132] dark:bg-emerald-500/20 dark:text-emerald-200",
    dot: "bg-[#0F5132] dark:bg-emerald-300",
  },
  canceled: {
    wrap: "bg-[#ECEFF2] text-[#5C6669] dark:bg-slate-700 dark:text-slate-200",
    dot: "bg-[#8C9699] dark:bg-slate-300",
  },
};

/** Page header for the request list pages: maroon droplet tile, title and the New request pill. */
export function RequestsPageHeader({
  title,
  subtitle,
  showCreate = true,
}: {
  title: string;
  subtitle: string;
  showCreate?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3.5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#A6103B] via-[#8E1237] to-[#6E0E2C] text-white shadow-sm">
          <Droplet size={18} fill="currentColor" strokeWidth={0} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="text-[22px] font-bold leading-tight tracking-[-0.03em] text-ink sm:text-[26px]">{title}</h1>
          <p className="mt-0.5 text-[12px] text-muted">{subtitle}</p>
        </div>
      </div>
      {showCreate && (
        <Link
          href="/dashboard/create-donation-request"
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-charcoal px-5 text-[12px] font-semibold text-white transition hover:bg-charcoal-soft focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-charcoal/25"
        >
          <Plus size={14} aria-hidden="true" /> New request
        </Link>
      )}
    </div>
  );
}

export function RequestsTable({ requests, role, scope, compact = false, emptyTitle = "No requests here yet" }: {
  requests: DonationRequest[];
  role: Role;
  scope: "mine" | "all";
  compact?: boolean;
  emptyTitle?: string;
}) {
  const { currentUser, deleteRequest, setRequestStatus } = useApp();
  const { notify } = useToast();
  const [filter, setFilter] = useState<"all" | RequestStatus>("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [deleting, setDeleting] = useState<DonationRequest | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const perPage = compact ? 3 : pageSize;

  // Admins manage every request; donors manage only their own. Volunteers may
  // view every request and change its status, but never edit or delete.
  // Blocked accounts keep read access but cannot mutate any request.
  const isBlocked = currentUser?.status === "blocked";
  const canManage = !isBlocked && (role === "admin" || (scope === "mine" && (role === "donor" || role === "volunteer")));
  const isManager = !isBlocked && (role === "admin" || role === "volunteer");

  // Allowed forward transitions: pending -> inprogress/canceled, inprogress -> done/canceled.
  // Donors only act while a request is in progress (done or cancel).
  const statusActions = (status: RequestStatus): RequestStatus[] =>
    status === "pending" ? ["inprogress", "canceled"] : status === "inprogress" ? ["done", "canceled"] : [];
  const allowedActions = (r: DonationRequest): RequestStatus[] => {
    if (isBlocked) return [];
    if (isManager) return statusActions(r.status);
    if (r.status === "inprogress") return statusActions(r.status);
    return [];
  };

  async function changeStatus(id: string, status: RequestStatus) {
    if (updatingId) return;
    setUpdatingId(id);
    const res = await setRequestStatus(id, status);
    setUpdatingId(null);
    if (!res.ok) {
      notify(res.message || "Could not update the status.");
      return;
    }
    notify(`Status changed to ${STATUS_LABEL[status]}.`);
  }

  const counts: Record<"all" | RequestStatus, number> = {
    all: requests.length,
    pending: requests.filter((r) => r.status === "pending").length,
    inprogress: requests.filter((r) => r.status === "inprogress").length,
    done: requests.filter((r) => r.status === "done").length,
    canceled: requests.filter((r) => r.status === "canceled").length,
  };

  const filtered = filter === "all" ? requests : requests.filter((r) => r.status === filter);
  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(page, pages);
  const rows = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  const iconButton =
    "inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-muted shadow-sm transition hover:border-charcoal/30 hover:text-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-charcoal/20 disabled:cursor-not-allowed disabled:opacity-50";
  const dangerButton =
    "inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F6D6DB] bg-[#FBE9EC] text-[#B0101E] shadow-sm transition hover:bg-[#F6D6DB] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#B0101E]/20 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200 dark:hover:bg-rose-500/25";

  const actionIcons = (r: DonationRequest) => (
    <div className="flex items-center gap-1.5">
      {(role !== "volunteer" || scope === "mine") && (
        <Link
          href={`/donation-requests/${r.id}`}
          title="View request"
          aria-label={`View request for ${r.recipientName}`}
          className={iconButton}
        >
          <Eye size={14} aria-hidden="true" />
        </Link>
      )}
      {canManage && (
        <Link
          href={`/dashboard/edit-donation-request/${r.id}`}
          title="Edit request"
          aria-label={`Edit request for ${r.recipientName}`}
          className={iconButton}
        >
          <Pencil size={13} aria-hidden="true" />
        </Link>
      )}
      {canManage && (
        <button
          type="button"
          onClick={() => setDeleting(r)}
          title="Delete request"
          aria-label={`Delete request for ${r.recipientName}`}
          className={dangerButton}
        >
          <Trash2 size={13} aria-hidden="true" />
        </button>
      )}
    </div>
  );

  const statusButtons = (r: DonationRequest) => {
    const actions = allowedActions(r);
    if (actions.length === 0) return null;
    const busy = updatingId === r.id;
    return (
      <div className="flex flex-wrap items-center justify-end gap-1.5" role="group" aria-label={`Update status for ${r.recipientName}`}>
        {actions.map((s) => (
          <button
            key={s}
            type="button"
            disabled={busy}
            onClick={() => changeStatus(r.id, s)}
            className={cn(
              "inline-flex h-8 items-center justify-center rounded-full border px-3 text-[11px] font-semibold shadow-sm transition focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-charcoal/20 disabled:cursor-not-allowed disabled:opacity-60",
              s === "canceled"
                ? "border-[#F6D6DB] bg-[#FBE9EC] text-[#B0101E] hover:bg-[#F6D6DB] dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200 dark:hover:bg-rose-500/25"
                : s === "inprogress"
                  ? "border-[#BFD9F2] bg-[#EAF3FF] text-[#1D4ED8] hover:bg-[#DCEAFF] dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-200 dark:hover:bg-blue-500/25"
                  : "border-[#BFE3D0] bg-[#E6F6EC] text-[#1B7A43] hover:bg-[#D5F0DF] dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200 dark:hover:bg-emerald-500/25"
            )}
          >
            {busy ? "Updating…" : statusButtonLabel[s]}
          </button>
        ))}
      </div>
    );
  };

  const statusBadge = (status: RequestStatus) => (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold", statusPill[status].wrap)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", statusPill[status].dot)} aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );

  const bloodBadge = (group: string) => (
    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#FBE9EC] text-[11.5px] font-bold text-[#8E1230] dark:bg-rose-500/15 dark:text-rose-200">
      {group}
    </span>
  );

  const donorInfo = (r: DonationRequest) => {
    if (r.status !== "inprogress") return <span className="text-[12px] text-muted">—</span>;
    if (!r.donorName) return <span className="text-[11px] text-muted">Awaiting donor</span>;
    return (
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-charcoal text-[9px] font-bold text-white">
          {initials(r.donorName)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[11.5px] font-semibold text-ink">{r.donorName}</p>
          <p className="max-w-[150px] truncate text-[10.5px] text-muted">{r.donorEmail}</p>
        </div>
      </div>
    );
  };

  return (
    <>
      {isBlocked && <div className="mb-4"><BlockedNotice compact /></div>}
      <div className="overflow-hidden rounded-[20px] border border-line bg-surface shadow-soft">
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3.5 sm:px-5">
          {filters.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => { setFilter(f.key); setPage(1); }}
                aria-pressed={active}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11.5px] font-semibold transition",
                  active
                    ? "border-charcoal bg-charcoal text-white"
                    : "border-line bg-surface text-muted hover:border-charcoal/30 hover:text-ink"
                )}
              >
                {f.label}
                <span className={cn("text-[10.5px] font-bold tabular-nums", active ? "text-white/70" : "text-muted")}>
                  {counts[f.key]}
                </span>
              </button>
            );
          })}
          <span className="ml-auto text-[11px] text-muted">{filtered.length} {filtered.length === 1 ? "request" : "requests"}</span>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            icon={<Droplet size={26} strokeWidth={0} fill="currentColor" aria-hidden="true" />}
            title={filter === "all" ? emptyTitle : `No ${filter === "inprogress" ? "in progress" : filter} requests`}
            description="When a request is created, you'll see it here."
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[1000px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-line">
                    <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Recipient</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Location</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Date &amp; time</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Blood group</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Status</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Donor info</th>
                    <th className="px-5 py-3.5 text-right text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-b border-line/70 transition last:border-0 hover:bg-canvas/60">
                      <td className="px-5 py-4 align-middle">
                        <p className="text-[13px] font-semibold text-ink">{r.recipientName}</p>
                        {scope === "all" ? (
                          <span className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-muted">
                            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-charcoal text-[8px] font-bold text-white">
                              {initials(r.requesterName || "R")}
                            </span>
                            By {r.requesterName}
                          </span>
                        ) : (
                          <p className="mt-0.5 text-[11px] text-muted">{r.hospitalName}</p>
                        )}
                      </td>
                      <td className="px-4 py-4 align-middle">
                        <span className="inline-flex items-start gap-1.5 text-[12px] text-muted">
                          <MapPin size={13} className="mt-0.5 shrink-0 text-[#B0101E] dark:text-rose-300" aria-hidden="true" />
                          <span>{r.recipientUpazila}, {r.recipientDistrict}</span>
                        </span>
                      </td>
                      <td className="px-4 py-4 align-middle">
                        <p className="flex items-center gap-1.5 text-[12px] font-medium text-ink">
                          <CalendarDays size={13} className="shrink-0 text-muted" aria-hidden="true" />
                          {formatDate(r.donationDate)}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-[11px] text-muted">
                          <Clock size={12} className="shrink-0" aria-hidden="true" />
                          {r.donationTime}
                        </p>
                      </td>
                      <td className="px-4 py-4 align-middle">{bloodBadge(r.bloodGroup)}</td>
                      <td className="px-4 py-4 align-middle">{statusBadge(r.status)}</td>
                      <td className="px-4 py-4 align-middle">{donorInfo(r)}</td>
                      <td className="px-5 py-4 align-middle">
                        <div className="flex flex-col items-end gap-2">
                          {actionIcons(r)}
                          {statusButtons(r)}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile card view */}
            <div className="divide-y divide-line md:hidden">
              {rows.map((r) => (
                <div key={r.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-ink">{r.recipientName}</p>
                      {scope === "all" ? (
                        <span className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-muted">
                          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-charcoal text-[8px] font-bold text-white">
                            {initials(r.requesterName || "R")}
                          </span>
                          By {r.requesterName}
                        </span>
                      ) : (
                        <p className="mt-0.5 text-[11px] text-muted">{r.hospitalName}</p>
                      )}
                    </div>
                    {bloodBadge(r.bloodGroup)}
                  </div>

                  <div className="mt-3 space-y-1.5 text-[11px] text-muted">
                    <p className="flex items-center gap-1.5">
                      <MapPin size={12} className="shrink-0 text-[#B0101E] dark:text-rose-300" aria-hidden="true" />
                      {r.recipientUpazila}, {r.recipientDistrict}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <CalendarDays size={12} className="shrink-0" aria-hidden="true" />
                      {formatDate(r.donationDate)} · {r.donationTime}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    {statusBadge(r.status)}
                    {donorInfo(r)}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    {actionIcons(r)}
                    {statusButtons(r)}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {!compact && <Pagination page={currentPage} totalPages={pages} onChange={setPage} pageSize={pageSize} onPageSizeChange={(s) => { setPageSize(s); setPage(1); }} />}
      </div>

      <Modal open={!!deleting} onClose={() => setDeleting(null)} className="max-w-md" labelledBy="delete-request-title">
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <AlertTriangle size={22} aria-hidden="true" />
          </span>
          <h3 id="delete-request-title" className="mt-4 text-xl font-semibold tracking-tight">Delete Donation Request?</h3>
          <p className="mx-auto mt-2 max-w-xs text-[13px] leading-relaxed text-muted">
            Are you sure you want to delete the blood donation request for <b className="text-ink">{deleting?.recipientName}</b> ({deleting?.bloodGroup}, {deleting?.hospitalName})? This action cannot be undone.
          </p>
        </div>
        <div className="mt-7 flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
          <Button
            onClick={() => { if (deleting) { deleteRequest(deleting.id); notify("Request deleted."); } setDeleting(null); }}
          >
            Delete Request
          </Button>
        </div>
      </Modal>
    </>
  );
}
