"use client";

import { ArrowRight, MapPin, Clock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useApp } from "@/components/providers";
import { BloodBadge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { DonationRequest } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export function RequestDetailsBody({ request, showDonate = false, onDonated }: { request: DonationRequest; showDonate?: boolean; onDonated?: (id: string) => void }) {
  const { currentUser, setRequestStatus } = useApp();
  const { notify } = useToast();
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [responded, setResponded] = useState(false);
  const isSelf = !!currentUser && (currentUser.id === request.requesterId || currentUser.email.toLowerCase() === request.requesterEmail.toLowerCase());
  const sameEmail = (a?: string, b?: string) => !!a && !!b && a.toLowerCase() === b.toLowerCase();
  // Persisted across reloads via the donor info saved on the request.
  const alreadyResponded = responded || (!!currentUser && sameEmail(currentUser.email, request.donorEmail));
  const canDonate = showDonate && request.status === "pending" && !isSelf && !alreadyResponded;

  useEffect(() => { setResponded(false); setConfirm(false); }, [request.id]);

  function openConfirm() {
    if (!currentUser) { router.push(`/login?next=/donation-requests/${request.id}`); return; }
    if (alreadyResponded || request.status !== "pending") { notify("You have already responded to this request."); return; }
    setConfirm(true);
  }

  async function donate() {
    if (!currentUser) { router.push(`/login?next=/donation-requests/${request.id}`); return; }
    if (alreadyResponded || request.status !== "pending") { notify("You have already responded to this request."); setConfirm(false); return; }
    if (saving) return;
    setSaving(true);
    const ok = await setRequestStatus(request.id, "inprogress", currentUser);
    setSaving(false);
    setConfirm(false);
    if (!ok) { notify("Could not update the request. Please try again."); return; }
    setResponded(true);
    onDonated?.(request.id);
    notify("Thank you! The request is now in progress.");
  }

  return (
    <div>
      {request.patientImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={request.patientImage} alt={`Patient ${request.recipientName}`} className="mb-5 h-36 w-full rounded-xl object-cover" />
      ) : (
        <div className="mb-5 flex h-28 items-center justify-center rounded-xl bg-canvas px-6 text-center text-[11px] text-muted">Photo or location is unavailable</div>
      )}
      <BloodBadge group={request.bloodGroup} />
      <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">Donation request</p>
      <h2 className="mt-2 text-[30px] font-semibold tracking-[-0.035em]">{request.recipientName}</h2>
      <p className="mt-1 text-[13px] text-muted">{request.hospitalName}</p>

      <div className="mt-6 grid gap-5 rounded-xl bg-canvas p-5 sm:grid-cols-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Location</p>
          <p className="mt-1.5 flex items-start gap-1.5 text-[13px] font-semibold"><MapPin size={13} className="mt-0.5 shrink-0 text-brand-500" /> {[request.recipientUpazila, request.recipientDistrict].filter(Boolean).join(", ") || "Photo or location is unavailable"}</p>
          <p className="mt-1 pl-5 text-[12px] text-muted">{request.fullAddress}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted">When</p>
          <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-semibold"><Clock size={13} className="text-brand-500" /> {formatDate(request.donationDate)}</p>
          <p className="mt-1 pl-5 text-[12px] text-muted">{request.donationTime}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Requested by</p>
          <p className="mt-1.5 text-[13px] font-semibold">{request.requesterName}</p>
          <p className="mt-1 text-[12px] text-muted">{request.requesterEmail}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Status</p>
          <div className="mt-1.5"><StatusBadge status={request.status} /></div>
          {request.donorName && <p className="mt-1.5 text-[12px] text-muted">Donor: {request.donorName}</p>}
        </div>
      </div>

      <div className="mt-6">
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Message from the family</p>
        <p className="mt-2 text-[13px] leading-relaxed text-ink">{request.requestMessage}</p>
      </div>

      {canDonate && (
        <Button className="mt-7 w-full" onClick={openConfirm}>I can donate — respond to request <ArrowRight size={15} /></Button>
      )}
      {showDonate && alreadyResponded && (
        <Button disabled variant="soft" className="mt-7 w-full">Already responded · In progress</Button>
      )}
      {showDonate && !alreadyResponded && !isSelf && request.status === "inprogress" && (
        <Button disabled variant="soft" className="mt-7 w-full">In progress — donor assigned</Button>
      )}
      {showDonate && !alreadyResponded && !isSelf && (request.status === "done" || request.status === "canceled") && (
        <Button disabled variant="soft" className="mt-7 w-full">{request.status === "done" ? "Completed" : "Canceled"}</Button>
      )}
      {showDonate && request.status === "pending" && isSelf && (
        <p className="mt-7 rounded-lg bg-canvas px-4 py-3 text-center text-[11px] text-muted">You created this request — you cannot donate to it.</p>
      )}
      {canDonate && !currentUser && (
        <p className="mt-4 text-center text-[11px] text-muted">Please <button onClick={openConfirm} className="font-bold text-brand-600 underline">sign in</button> to respond.</p>
      )}

      <Modal open={confirm} onClose={() => setConfirm(false)} labelledBy="confirm-donation">
        <div id="confirm-donation">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">Step up for someone</p>
          <h3 className="mt-2 text-[26px] font-semibold tracking-tight">Confirm your support</h3>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">Your details will be shared with the requester so they can coordinate with you.</p>
          <div className="mt-6 space-y-4">
            <Field label="Your name"><Input readOnly value={currentUser?.name ?? ""} /></Field>
            <Field label="Your email"><Input readOnly value={currentUser?.email ?? ""} /></Field>
          </div>
          <Button className="mt-6 w-full" onClick={donate} disabled={saving}>{saving ? "Updating…" : "Confirm donation"} <ArrowRight size={15} /></Button>
        </div>
      </Modal>
    </div>
  );
}

export function RequestDetailsModal({ request, open, onClose, onDonated }: { request: DonationRequest | null; open: boolean; onClose: () => void; onDonated?: (id: string) => void }) {
  if (!request) return null;
  return (
    <Modal open={open} onClose={onClose} className="max-w-xl">
      <RequestDetailsBody
        request={request}
        showDonate
        onDonated={(id) => { onClose(); onDonated?.(id); }}
      />
    </Modal>
  );
}
