"use client";

import { AlertCircle, Check, CheckCircle2, Info, Lock, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { saveDemoDonation } from "@/app/donation-requests/demo-data";
import { useApp } from "@/components/providers";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { DonationRequest, RequestStatus, STATUS_LABEL } from "@/lib/types";
import { cn, formatDate, initials } from "@/lib/utils";

type ModalVariant = "donor" | "manager";

const HEADER_CLIP = "polygon(0 0, 100% 0, 100% 84%, 0 100%)";

function StatusStepper({ status }: { status: RequestStatus }) {
  if (status === "canceled") {
    const steps = [
      { key: "created", label: "Created", state: "done" as const },
      { key: "pending", label: "Pending", state: "done" as const },
      { key: "canceled", label: "Canceled", state: "canceled" as const },
    ];
    return (
      <div className="flex items-start justify-between px-1 sm:px-3" aria-label="Request progress">
        {steps.map((step, i) => (
          <div key={step.key} className="contents">
            <div className="flex min-w-[64px] flex-col items-center gap-1.5">
              {step.state === "done" ? (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0F2B2E] text-white">
                  <Check size={13} strokeWidth={2.8} aria-hidden="true" />
                </span>
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFDCD6] text-[#D94336] ring-4 ring-[#FFF0ED] dark:bg-rose-500/20 dark:text-rose-300 dark:ring-rose-500/10">
                  <AlertCircle size={14} strokeWidth={2.4} aria-hidden="true" />
                </span>
              )}
              <span
                className={cn(
                  "text-[11px] font-semibold",
                  step.state === "canceled" ? "text-[#111819] dark:text-ink" : "text-[#1B2426] dark:text-ink"
                )}
              >
                {step.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className="mt-[13px] h-[2px] flex-1 bg-[#B6C2C4] dark:bg-line-strong" aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
    );
  }

  const order: RequestStatus[] = ["pending", "inprogress", "done"];
  const activeIdx = order.indexOf(status);

  const steps = [
    { label: "Created", num: 1, done: true, active: false },
    { label: "Pending", num: 2, done: activeIdx > 0, active: activeIdx === 0 },
    { label: "In progress", num: 3, done: activeIdx > 1, active: activeIdx === 1 },
    { label: "Done", num: 4, done: status === "done", active: false },
  ];

  return (
    <div className="flex items-start justify-between px-1 sm:px-2" aria-label="Request progress">
      {steps.map((step, i) => (
        <div key={step.label} className="contents">
          <div className="flex min-w-[60px] flex-col items-center gap-1.5">
            {step.done ? (
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0F2B2E] text-white">
                <Check size={13} strokeWidth={2.8} aria-hidden="true" />
              </span>
            ) : step.active ? (
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FF7A6B]/90 text-[11px] font-bold text-[#111819] ring-4 ring-[#FFECE8] dark:bg-[#FF7A6B] dark:text-[#111819] dark:ring-[#FF7A6B]/20">
                {step.num}
              </span>
            ) : (
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EEF1F4] text-[11px] font-bold text-[#647073] dark:bg-canvas dark:text-muted">
                {step.num}
              </span>
            )}
            <span
              className={cn(
                "text-center text-[11px] font-semibold",
                step.done || step.active
                  ? "text-[#111819] dark:text-ink"
                  : "text-[#8C9699] dark:text-muted"
              )}
            >
              {step.label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div
              className={cn(
                "mt-[13px] h-[2px] flex-1",
                step.done ? "bg-[#9AAAB0] dark:bg-line-strong" : "bg-[#E9EDF1] dark:bg-line"
              )}
              aria-hidden="true"
            />
          )}
        </div>
      ))}
    </div>
  );
}

function FooterStatusPill({ status }: { status: RequestStatus }) {
  if (status === "canceled") {
    return (
      <span className="inline-flex items-center rounded-full bg-[#ECEFF2] px-2.5 py-0.5 text-[10.5px] font-bold text-[#5C6669] dark:bg-slate-700 dark:text-slate-200">
        {STATUS_LABEL[status]}
      </span>
    );
  }
  if (status === "done") {
    return (
      <span className="inline-flex items-center rounded-full bg-[#E4F3EE] px-2.5 py-0.5 text-[10.5px] font-bold text-[#0F5132] dark:bg-emerald-500/20 dark:text-emerald-300">
        {STATUS_LABEL[status]}
      </span>
    );
  }
  if (status === "inprogress") {
    return (
      <span className="inline-flex items-center rounded-full bg-[#E4F3EE] px-2.5 py-0.5 text-[10.5px] font-bold text-[#0F2B2E] dark:bg-teal-500/20 dark:text-teal-300">
        {STATUS_LABEL[status]}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[#FBEBD4] px-2.5 py-0.5 text-[10.5px] font-bold text-[#7A4F0B] dark:bg-amber-500/20 dark:text-amber-200">
      {STATUS_LABEL[status]}
    </span>
  );
}

export function DonateConfirmModal({
  open,
  onClose,
  request,
  donorName,
  donorEmail,
  saving,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  request: DonationRequest;
  donorName: string;
  donorEmail: string;
  saving: boolean;
  onConfirm: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      hideClose
      labelledBy="confirm-donation-title"
      className="max-w-[440px] overflow-hidden rounded-[20px] bg-white p-0 shadow-pop dark:bg-surface"
    >
      {/* Slanted burgundy-magenta header */}
      <div
        className="relative bg-gradient-to-br from-[#831439] via-[#6D0F32] to-[#580B2C] px-6 pb-8 pt-6 text-white"
        style={{ clipPath: HEADER_CLIP }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
        >
          <X size={15} strokeWidth={2.2} />
        </button>

        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/75">
          Donate blood
        </p>
        <h3
          id="confirm-donation-title"
          className="mt-1.5 pr-10 text-[22px] font-bold leading-tight tracking-[-0.025em] text-white"
        >
          Confirm your donation
        </h3>
        <p className="mt-1 pr-8 text-[12px] text-white/80">
          {request.recipientName} · {request.bloodGroup} · {request.hospitalName}
        </p>
      </div>

      {/* Body */}
      <div className="space-y-4 px-6 pb-5 pt-3">
        <div>
          <label
            htmlFor="confirm-donor-name"
            className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.08em] text-[#647073] dark:text-muted"
          >
            Donor name (read only)
          </label>
          <input
            id="confirm-donor-name"
            readOnly
            value={donorName}
            className="h-11 w-full rounded-[10px] border border-[#ECEFF2] bg-[#F6F8FB] px-3.5 text-[13px] font-medium text-[#111819] outline-none dark:border-line dark:bg-canvas dark:text-ink"
          />
        </div>

        <div>
          <label
            htmlFor="confirm-donor-email"
            className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.08em] text-[#647073] dark:text-muted"
          >
            Donor email (read only)
          </label>
          <input
            id="confirm-donor-email"
            readOnly
            value={donorEmail}
            className="h-11 w-full rounded-[10px] border border-[#ECEFF2] bg-[#F6F8FB] px-3.5 text-[13px] font-medium text-[#111819] outline-none dark:border-line dark:bg-canvas dark:text-ink"
          />
        </div>

        <div className="rounded-xl bg-[#E4F3EE] px-4 py-3 text-[12px] font-medium leading-relaxed text-[#0F2B2E] dark:bg-[#193A3B] dark:text-[#D5F0E7]">
          After you confirm, this request moves from Pending to In progress.
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end gap-2.5 border-t border-[#ECEFF2] bg-[#FAFBFD] px-6 py-4 dark:border-line dark:bg-canvas">
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          className="inline-flex h-10 items-center justify-center rounded-[10px] border border-[#1B2426]/65 bg-white px-4 text-[13px] font-semibold text-[#111819] transition hover:bg-[#F6F8FB] disabled:opacity-50 dark:border-line-strong dark:bg-surface dark:text-ink dark:hover:bg-canvas"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={saving}
          className="inline-flex h-10 items-center justify-center rounded-[10px] bg-[#0F2B2E] px-5 text-[13px] font-semibold text-white transition hover:bg-[#173D41] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#0F2B2E]/25 disabled:opacity-60 dark:bg-[#17464B] dark:hover:bg-[#1E585E]"
        >
          {saving ? "Updating…" : "Confirm donation"}
        </button>
      </div>
    </Modal>
  );
}

export function RequestDetailsBody({
  request,
  showDonate = false,
  onDonated,
  onClose,
  variant,
}: {
  request: DonationRequest;
  showDonate?: boolean;
  onDonated?: (id: string) => void;
  onClose?: () => void;
  variant?: ModalVariant;
}) {
  const { currentUser, setRequestStatus } = useApp();
  const { notify } = useToast();
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<RequestStatus>(request.status);
  const [donor, setDonor] = useState({
    name: request.donorName,
    email: request.donorEmail,
  });

  useEffect(() => {
    setStatus(request.status);
    setDonor({ name: request.donorName, email: request.donorEmail });
    setConfirm(false);
  }, [request.id, request.status, request.donorName, request.donorEmail]);

  const effectiveVariant: ModalVariant =
    variant ??
    (currentUser?.role === "admin" || currentUser?.role === "volunteer"
      ? "manager"
      : "donor");

  const isManagerView = effectiveVariant === "manager";
  const isSelf =
    !!currentUser &&
    (currentUser.id === request.requesterId ||
      currentUser.email.toLowerCase() === request.requesterEmail.toLowerCase());
  const alreadyResponded =
    !!currentUser &&
    !!donor.email &&
    currentUser.email.toLowerCase() === donor.email.toLowerCase();
  const isBlocked = currentUser?.status === "blocked";
  const canDonate =
    showDonate && !isManagerView && status === "pending" && !isSelf && !alreadyResponded && !isBlocked;

  const statusNote =
    status === "canceled"
      ? "Canceled requests are locked. Status can't change."
      : isBlocked
        ? "Your account is blocked — you cannot donate right now."
        : isSelf
          ? "You created this request — you cannot donate to your own request."
          : alreadyResponded
            ? "You have already responded to this request. Thank you!"
            : status === "inprogress"
              ? donor.name
                ? "In progress — a donor has been assigned."
                : "In progress — waiting for a donor to be assigned."
              : status === "done"
                ? "This request has been completed."
                : isManagerView
                  ? "Pending — waiting for a donor to respond."
                  : "";

  const locationText =
    [request.recipientUpazila, request.recipientDistrict].filter(Boolean).join(", ") ||
    "Not provided";

  const subtitleText = [request.hospitalName, locationText].filter(Boolean).join(" · ");

  function openConfirm() {
    if (!currentUser) {
      router.push(`/login?next=${encodeURIComponent(`/donation-requests/${request.id}`)}`);
      return;
    }
    if (isBlocked) {
      notify("Your account is blocked — you cannot donate right now.");
      return;
    }
    if (alreadyResponded || status !== "pending") {
      notify("This request is no longer open for donations.");
      return;
    }
    setConfirm(true);
  }

  async function donate() {
    if (!currentUser) {
      router.push(`/login?next=${encodeURIComponent(`/donation-requests/${request.id}`)}`);
      return;
    }
    if (saving) return;
    setSaving(true);
    if (request.id.startsWith("demo-")) {
      const updated = saveDemoDonation(request.id, {
        id: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
      });
      setSaving(false);
      if (!updated) {
        notify("Could not update this preview request.");
        return;
      }
      setStatus("inprogress");
      setDonor({ name: currentUser.name, email: currentUser.email });
      setConfirm(false);
      onDonated?.(request.id);
      notify("Thank you! The request is now in progress (preview mode).");
      return;
    }

    const res = await setRequestStatus(request.id, "inprogress", currentUser);
    setSaving(false);
    if (!res.ok) {
      notify(res.message || "Could not update the request. Please try again.");
      return;
    }
    setStatus("inprogress");
    setDonor({
      name: res.request?.donorName || currentUser.name,
      email: res.request?.donorEmail || currentUser.email,
    });
    setConfirm(false);
    onDonated?.(request.id);
    notify("Thank you! The request is now in progress.");
  }

  return (
    <div className="bg-white dark:bg-surface">
      {/* Slanted burgundy-magenta header */}
      <div
        className="relative bg-gradient-to-br from-[#831439] via-[#6D0F32] to-[#580B2C] px-5 pb-9 pt-6 text-white sm:px-7"
        style={{ clipPath: HEADER_CLIP }}
      >
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <X size={15} strokeWidth={2.2} />
          </button>
        )}

        <div className="flex items-start gap-4 pr-10">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FF7A6B] text-[20px] font-bold tracking-tight text-[#111819] shadow-sm sm:h-[60px] sm:w-[60px]">
            {request.bloodGroup}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/75">
              Blood donation request
            </p>
            <h2
              id="request-details-title"
              className="mt-1 truncate text-[23px] font-bold leading-tight tracking-[-0.025em] text-white sm:text-[26px]"
            >
              {request.recipientName}
            </h2>
            <p className="mt-1 truncate text-[12px] text-white/80">{subtitleText}</p>
            {isManagerView && (
              <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#FF7A6B] px-2.5 py-0.5 text-[10.5px] font-bold text-[#111819]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#111819]" aria-hidden="true" />
                Urgent
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="px-5 pb-5 pt-3 sm:px-7">
        {request.patientImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={request.patientImage}
            alt={`Patient ${request.recipientName}`}
            className="mb-5 h-36 w-full rounded-xl object-cover"
          />
        )}

        <StatusStepper status={status} />

        {/* 2x2 info grid */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-[#F6F8FB] px-4 py-3.5 dark:bg-canvas">
            <p className="text-[10px] font-bold uppercase tracking-[0.09em] text-[#647073] dark:text-muted">
              Date and time
            </p>
            <p className="mt-1 text-[14px] font-bold text-[#111819] dark:text-ink">
              {formatDate(request.donationDate)}
            </p>
            <p className="mt-0.5 text-[11.5px] text-[#647073] dark:text-muted">
              {request.donationTime}
            </p>
          </div>

          <div className="rounded-xl bg-[#F6F8FB] px-4 py-3.5 dark:bg-canvas">
            <p className="text-[10px] font-bold uppercase tracking-[0.09em] text-[#647073] dark:text-muted">
              Location
            </p>
            <p className="mt-1 truncate text-[14px] font-bold text-[#111819] dark:text-ink">
              {locationText}
            </p>
            <p className="mt-0.5 truncate text-[11.5px] text-[#647073] dark:text-muted">
              {request.fullAddress || request.recipientDistrict || "Address provided on confirmation"}
            </p>
          </div>

          <div className="rounded-xl bg-[#F6F8FB] px-4 py-3.5 dark:bg-canvas">
            <p className="text-[10px] font-bold uppercase tracking-[0.09em] text-[#647073] dark:text-muted">
              Blood group
            </p>
            <p className="mt-1 text-[14px] font-bold text-[#111819] dark:text-ink">
              {request.bloodGroup}
            </p>
            <p className="mt-0.5 text-[11.5px] text-[#647073] dark:text-muted">
              {isManagerView ? "Urgent request" : "Check your group before donating"}
            </p>
          </div>

          <div className="rounded-xl bg-[#F6F8FB] px-4 py-3.5 dark:bg-canvas">
            <p className="text-[10px] font-bold uppercase tracking-[0.09em] text-[#647073] dark:text-muted">
              Hospital
            </p>
            <p className="mt-1 truncate text-[14px] font-bold text-[#111819] dark:text-ink">
              {request.hospitalName}
            </p>
            <p className="mt-0.5 truncate text-[11.5px] text-[#647073] dark:text-muted">
              {request.recipientDistrict || locationText}
            </p>
          </div>
        </div>

        {/* Request message callout */}
        <div className="mt-4 rounded-xl border-l-[3px] border-[#FF7A6B] bg-[#FFF4F1] px-4 py-3.5 dark:bg-[#2E1918]">
          <p className="text-[10px] font-bold uppercase tracking-[0.09em] text-[#647073] dark:text-rose-200/80">
            Request message
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-[#1B2426] dark:text-ink">
            {request.requestMessage || "No additional message provided."}
          </p>
        </div>

        {/* Donor instruction banner */}
        {canDonate && (
          <div className="mt-3 rounded-xl bg-[#E4F3EE] px-4 py-2.5 text-[12px] font-medium text-[#0F2B2E] dark:bg-[#193A3B] dark:text-[#D5F0E7]">
            Press Donate, then confirm your details.
          </div>
        )}

        {/* Requester row */}
        <div className="mt-4 flex items-center justify-between gap-3 pt-1">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0F2B2E] text-[12px] font-bold text-white">
              {initials(request.requesterName || "RQ")}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13.5px] font-bold text-[#111819] dark:text-ink">
                {request.requesterName}
              </p>
              <p className="truncate text-[11.5px] text-[#647073] dark:text-muted">
                {request.requesterEmail}
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-[#E4F3EE] px-3 py-1 text-[11px] font-semibold text-[#0F2B2E] dark:bg-[#193A3B] dark:text-[#D5F0E7]">
            Requester
          </span>
        </div>

        {/* Assigned donor row */}
        {donor.name && (
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#F0F2F5] pt-3 dark:border-line">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#15803D] text-[12px] font-bold text-white">
                {initials(donor.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-bold text-[#111819] dark:text-ink">
                  {donor.name}
                </p>
                {donor.email && (
                  <p className="truncate text-[11.5px] text-[#647073] dark:text-muted">
                    {donor.email}
                  </p>
                )}
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-[#E7F8EE] px-3 py-1 text-[11px] font-semibold text-[#15803D] dark:bg-emerald-500/20 dark:text-emerald-300">
              Donor
            </span>
          </div>
        )}
      </div>

      {/* Footer action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEFF2] bg-[#FAFBFD] px-5 py-3.5 dark:border-line dark:bg-canvas sm:px-7">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-[11.5px] text-[#647073] dark:text-muted">
          {canDonate ? (
            <span>You can close this without confirming.</span>
          ) : (
            <>
              {status === "canceled" ? (
                <Lock size={13} className="shrink-0 text-[#8C9699]" aria-hidden="true" />
              ) : status === "done" ? (
                <CheckCircle2 size={13} className="shrink-0 text-[#15803D]" aria-hidden="true" />
              ) : (
                <Info size={13} className="shrink-0 text-[#647073]" aria-hidden="true" />
              )}
              <span>{statusNote}</span>
              {(isManagerView || status !== "pending") && <FooterStatusPill status={status} />}
            </>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 items-center justify-center rounded-[10px] border border-[#1B2426]/65 bg-white px-4 text-[13px] font-semibold text-[#111819] transition hover:bg-[#F6F8FB] dark:border-line-strong dark:bg-surface dark:text-ink dark:hover:bg-canvas"
            >
              Close
            </button>
          )}
          {canDonate && (
            <button
              type="button"
              onClick={openConfirm}
              className="inline-flex h-10 items-center justify-center rounded-[10px] bg-[#0F2B2E] px-5 text-[13px] font-semibold text-white transition hover:bg-[#173D41] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#0F2B2E]/25 dark:bg-[#17464B] dark:hover:bg-[#1E585E]"
            >
              Donate
            </button>
          )}
        </div>
      </div>

      <DonateConfirmModal
        open={confirm}
        onClose={() => setConfirm(false)}
        request={request}
        donorName={currentUser?.name ?? ""}
        donorEmail={currentUser?.email ?? ""}
        saving={saving}
        onConfirm={donate}
      />
    </div>
  );
}

export function RequestDetailsModal({
  request,
  open,
  onClose,
  onDonated,
  variant,
}: {
  request: DonationRequest | null;
  open: boolean;
  onClose: () => void;
  onDonated?: (id: string) => void;
  variant?: ModalVariant;
}) {
  if (!request) return null;
  return (
    <Modal
      open={open}
      onClose={onClose}
      hideClose
      labelledBy="request-details-title"
      className="max-w-[540px] overflow-hidden rounded-[20px] bg-white p-0 shadow-pop dark:bg-surface"
    >
      <div className="max-h-[92vh] overflow-y-auto">
        <RequestDetailsBody
          request={request}
          showDonate
          variant={variant}
          onClose={onClose}
          onDonated={(id) => {
            onClose();
            onDonated?.(id);
          }}
        />
      </div>
    </Modal>
  );
}
