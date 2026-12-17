"use client";

import { ArrowRight, MapPin, Clock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/components/providers";
import { BloodBadge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { DonationRequest } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export function RequestDetailsBody({ request, showDonate = false }: { request: DonationRequest; showDonate?: boolean }) {
  const { currentUser, setRequestStatus } = useApp();
  const { notify } = useToast();
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);

  function donate() {
    if (!currentUser) { router.push("/login"); return; }
    setRequestStatus(request.id, "inprogress", currentUser);
    setConfirm(false);
    notify("Thank you! The request is now in progress.");
  }

  return (
    <div>
      <BloodBadge group={request.bloodGroup} />
      <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">Donation request</p>
      <h2 className="mt-2 text-[30px] font-semibold tracking-[-0.035em]">{request.recipientName}</h2>
      <p className="mt-1 text-[13px] text-muted">{request.hospitalName}</p>

      <div className="mt-6 grid gap-5 rounded-xl bg-[#FCF8F7] p-5 sm:grid-cols-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Location</p>
          <p className="mt-1.5 flex items-start gap-1.5 text-[13px] font-semibold"><MapPin size={13} className="mt-0.5 shrink-0 text-brand-500" /> {request.recipientUpazila}, {request.recipientDistrict}</p>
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
        <p className="mt-2 text-[13px] leading-relaxed text-[#4A4542]">{request.requestMessage}</p>
      </div>

      {showDonate && request.status === "pending" && (
        <Button className="mt-7 w-full" onClick={() => setConfirm(true)}>I can donate — respond to request <ArrowRight size={15} /></Button>
      )}
      {showDonate && !currentUser && request.status === "pending" && (
        <p className="mt-4 text-center text-[11px] text-muted">Please <button onClick={() => router.push("/login")} className="font-bold text-brand-600 underline">sign in</button> to respond.</p>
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
          <Button className="mt-6 w-full" onClick={donate}>Confirm donation <ArrowRight size={15} /></Button>
        </div>
      </Modal>
    </div>
  );
}

export function RequestDetailsModal({ request, open, onClose }: { request: DonationRequest | null; open: boolean; onClose: () => void }) {
  if (!request) return null;
  return <Modal open={open} onClose={onClose} className="max-w-xl"><RequestDetailsBody request={request} /></Modal>;
}
