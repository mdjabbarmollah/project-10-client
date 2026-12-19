"use client";

import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { RequestDetailsModal } from "@/components/features/request-details";
import { useApp } from "@/components/providers";
import { BloodBadge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/ui/toast";
import { DonationRequest, RequestStatus, Role } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

const filters: { key: "all" | RequestStatus; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "inprogress", label: "In progress" },
  { key: "done", label: "Done" },
  { key: "canceled", label: "Canceled" },
];

export function RequestsTable({ requests, role, scope, compact = false, emptyTitle = "No requests here yet" }: {
  requests: DonationRequest[];
  role: Role;
  scope: "mine" | "all";
  compact?: boolean;
  emptyTitle?: string;
}) {
  const { deleteRequest, setRequestStatus } = useApp();
  const { notify } = useToast();
  const [filter, setFilter] = useState<"all" | RequestStatus>("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [viewing, setViewing] = useState<DonationRequest | null>(null);
  const [deleting, setDeleting] = useState<DonationRequest | null>(null);
  const perPage = compact ? 3 : pageSize;

  const canManage = role === "admin" || (scope === "mine" && role === "donor");
  const canUpdateStatus = role !== "donor" || scope === "mine";
  const isManager = role === "admin" || role === "volunteer";

  // Allowed forward transitions: pending -> inprogress/canceled, inprogress -> done/canceled.
  const nextStatuses = (status: RequestStatus): RequestStatus[] =>
    status === "pending" ? ["inprogress", "canceled"] : status === "inprogress" ? ["done", "canceled"] : [];

  const statusLabel: Record<RequestStatus, string> = {
    pending: "Pending", inprogress: "In progress", done: "Done", canceled: "Canceled",
  };

  function changeStatus(id: string, status: RequestStatus) {
    setRequestStatus(id, status);
    notify(`Status changed to ${statusLabel[status]}.`);
  }
  const filtered = filter === "all" ? requests : requests.filter((r) => r.status === filter);
  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(page, pages);
  const rows = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-1 border-b border-line px-4 py-3">
        {filters.map((f) => (
          <button key={f.key} onClick={() => { setFilter(f.key); setPage(1); }}
            className={cn("rounded-lg px-3.5 py-1.5 text-xs font-semibold transition", filter === f.key ? "bg-brand-50 text-brand-600" : "text-muted hover:bg-canvas hover:text-ink")}>
            {f.label}
          </button>
        ))}
        <span className="ml-auto text-[11px] text-muted">{filtered.length} requests</span>
      </div>

      {rows.length === 0 ? (
        <EmptyState title={filter === "all" ? emptyTitle : `No ${filter === "inprogress" ? "in progress" : filter} requests`} description="When a request is created, you'll see it here." />
      ) : (
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead><tr>
              <th className="table-head">Recipient</th>
              <th className="table-head">Location</th>
              <th className="table-head">Blood</th>
              <th className="table-head">Date &amp; time</th>
              <th className="table-head">Status</th>
              <th className="table-head">Actions</th>
            </tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="transition hover:bg-canvas">
                  <td className="table-cell">
                    <p className="font-semibold">{r.recipientName}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{scope === "all" ? `By ${r.requesterName}` : r.hospitalName}</p>
                  </td>
                  <td className="table-cell text-[12px] text-muted">{r.recipientUpazila}, {r.recipientDistrict}</td>
                  <td className="table-cell"><BloodBadge group={r.bloodGroup} /></td>
                  <td className="table-cell"><p className="text-[12px]">{formatDate(r.donationDate)}</p><p className="text-[11px] text-muted">{r.donationTime}</p></td>
                  <td className="table-cell">
                    <StatusBadge status={r.status} />
                    {r.status === "inprogress" && r.donorName && <p className="mt-1 text-[10px] leading-tight text-muted">Donor: {r.donorName}<br />{r.donorEmail}</p>}
                  </td>
                  <td className="table-cell">
                    <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-semibold">
                      <button onClick={() => setViewing(r)} className="text-ink hover:text-brand-600">View</button>
                      {canManage && <Link href={`/dashboard/edit-donation-request/${r.id}`} className="inline-flex items-center gap-1 text-ink hover:text-brand-600"><Pencil size={11} /> Edit</Link>}
                      {canManage && <button onClick={() => setDeleting(r)} className="inline-flex items-center gap-1 text-brand-600 hover:text-[#8F2A26]"><Trash2 size={11} /> Delete</button>}
                      {isManager && nextStatuses(r.status).length > 0 && (
                        <select
                          value=""
                          onChange={(e) => { if (e.target.value) changeStatus(r.id, e.target.value as RequestStatus); }}
                          className="h-7 rounded-md border border-line bg-surface px-1.5 text-[10px] font-semibold text-ink"
                          aria-label={`Change status for ${r.recipientName}`}
                        >
                          <option value="">Status…</option>
                          {nextStatuses(r.status).map((s) => (
                            <option key={s} value={s}>{s === "inprogress" ? "Mark in progress" : s === "done" ? "Mark done" : "Cancel"}</option>
                          ))}
                        </select>
                      )}
                      {!isManager && canUpdateStatus && r.status === "inprogress" && (
                        <>
                          <button onClick={() => changeStatus(r.id, "done")} className="text-[#3F7A50] hover:underline">Done</button>
                          <button onClick={() => changeStatus(r.id, "canceled")} className="text-[#9A5B54] hover:underline">Cancel</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Mobile card view */}
      {rows.length > 0 && (
        <div className="divide-y divide-line md:hidden">
          {rows.map((r) => (
            <div key={r.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-[13px] font-semibold">{r.recipientName}</p><p className="text-[11px] text-muted">{scope === "all" ? `By ${r.requesterName}` : r.hospitalName}</p></div>
                <BloodBadge group={r.bloodGroup} />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                <span>{r.recipientUpazila}, {r.recipientDistrict}</span><span>·</span><span>{formatDate(r.donationDate)} {r.donationTime}</span>
              </div>
              <div className="mt-3"><StatusBadge status={r.status} /></div>
              <div className="mt-3 flex flex-wrap gap-3 text-[11px] font-semibold">
                <button onClick={() => setViewing(r)} className="text-brand-600">View</button>
                {canManage && <Link href={`/dashboard/edit-donation-request/${r.id}`} className="text-brand-600">Edit</Link>}
                {canManage && <button onClick={() => setDeleting(r)} className="text-brand-600">Delete</button>}
                {isManager && nextStatuses(r.status).length > 0 && (
                  <select value="" onChange={(e) => { if (e.target.value) changeStatus(r.id, e.target.value as RequestStatus); }} className="h-7 rounded-md border border-line bg-surface px-1.5 text-[10px] font-semibold text-ink">
                    <option value="">Status…</option>
                    {nextStatuses(r.status).map((s) => <option key={s} value={s}>{s === "inprogress" ? "In progress" : s === "done" ? "Done" : "Canceled"}</option>)}
                  </select>
                )}
                {!isManager && canUpdateStatus && r.status === "inprogress" && <>
                  <button onClick={() => changeStatus(r.id, "done")} className="text-[#3F7A50]">Done</button>
                  <button onClick={() => changeStatus(r.id, "canceled")} className="text-[#9A5B54]">Cancel</button>
                </>}
              </div>
            </div>
          ))}
        </div>
      )}

      {!compact && <Pagination page={currentPage} totalPages={pages} onChange={setPage} pageSize={pageSize} onPageSizeChange={(s) => { setPageSize(s); setPage(1); }} />}

      <RequestDetailsModal request={viewing} open={!!viewing} onClose={() => setViewing(null)} />
      <Modal open={!!deleting} onClose={() => setDeleting(null)} className="max-w-md">
        <h3 className="text-xl font-semibold">Delete this request?</h3>
        <p className="mt-2 text-[13px] text-muted">The request for <b>{deleting?.recipientName}</b> will be permanently removed. This cannot be undone.</p>
        <div className="mt-7 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleting(null)}>Keep it</Button>
          <Button onClick={() => { if (deleting) { deleteRequest(deleting.id); notify("Request deleted."); } setDeleting(null); }}>Yes, delete</Button>
        </div>
      </Modal>
    </div>
  );
}
