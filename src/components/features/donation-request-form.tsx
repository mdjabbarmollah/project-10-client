"use client";

import { ArrowRight, CalendarDays, Clock, LockKeyhole, Mail, MapPin, UploadCloud, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, ReactNode, useRef, useState } from "react";
import { BlockedRequestState } from "@/components/features/blocked-notice";
import { useApp } from "@/components/providers";
import { Avatar } from "@/components/ui/avatar";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { DISTRICTS, DISTRICT_NAMES } from "@/lib/constants";
import { BLOOD_GROUPS, BloodGroup, DonationRequest } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";
import { validateRequest } from "@/lib/validation";
import { uploadAvatar } from "@/lib/upload";

type FormState = {
  recipientName: string; patientImage: string; recipientDistrict: string; recipientUpazila: string;
  hospitalName: string; fullAddress: string; bloodGroup: BloodGroup | "";
  donationDate: string; donationTime: string; requestMessage: string;
};

const empty: FormState = {
  recipientName: "", patientImage: "", recipientDistrict: "", recipientUpazila: "",
  hospitalName: "", fullAddress: "", bloodGroup: "", donationDate: "", donationTime: "", requestMessage: "",
};

const inputCls = "h-11 rounded-xl border-[#EBDDD9] bg-white text-[13px] placeholder:text-[#A9A3A3] focus:border-[#9C163D] focus:ring-[#9C163D]/10 dark:border-line dark:bg-surface dark:text-ink dark:placeholder:text-muted";

function Step({ number, title, subtitle, children, className }: {
  number: number; title: string; subtitle: string; children: ReactNode; className?: string;
}) {
  return (
    <section className={cn("relative rounded-2xl border border-[#F0E3E0] bg-white p-5 shadow-[0_6px_22px_rgba(70,30,30,0.04)] dark:border-line dark:bg-surface sm:p-6", className)}>
      <div className="flex items-start gap-4">
        <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#8E1237] text-sm font-bold text-white">{number}</span>
        <div>
          <h2 className="text-[17px] font-bold tracking-tight text-[#2F2F2F] dark:text-ink">{title}</h2>
          <p className="mt-0.5 text-[12px] leading-relaxed text-muted">{subtitle}</p>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function SummaryRow({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 border-b border-line py-3 last:border-0">
      <span className="mt-0.5 text-[#9C163D] dark:text-[#F4A7AF]">{icon}</span>
      <div className="min-w-0">
        <p className="text-[12px] font-semibold text-[#3D3D3D] dark:text-muted">{label}</p>
        <p className={cn("mt-0.5 truncate text-[12px]", value === "Not filled yet" || value === "Not picked yet" ? "text-[#A6A0A0] dark:text-muted" : "font-semibold text-[#2F2F2F] dark:text-ink")}>{value}</p>
      </div>
    </div>
  );
}

export function DonationRequestForm({ initial, requestId }: { initial?: DonationRequest; requestId?: string }) {
  const { currentUser, createRequest, updateRequest } = useApp();
  const { notify } = useToast();
  const router = useRouter();
  const [form, setForm] = useState<FormState>(initial ? {
    recipientName: initial.recipientName, patientImage: initial.patientImage ?? "", recipientDistrict: initial.recipientDistrict, recipientUpazila: initial.recipientUpazila,
    hospitalName: initial.hospitalName, fullAddress: initial.fullAddress, bloodGroup: initial.bloodGroup,
    donationDate: initial.donationDate, donationTime: initial.donationTime, requestMessage: initial.requestMessage,
  } : empty);
  const [error, setError] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const set = (k: keyof FormState, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const editing = !!requestId;
  const requesterName = initial?.requesterName ?? currentUser?.name ?? "";
  const requesterEmail = initial?.requesterEmail ?? currentUser?.email ?? "";

  async function onPatientImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError("");
    try {
      const url = await uploadAvatar(file);
      set("patientImage", url);
    } catch {
      setError("Could not upload the patient photo. Please try again.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (submittingRef.current) return;
    const validationError = validateRequest(form);
    if (validationError) return setError(validationError);

    submittingRef.current = true;
    setIsSubmitting(true);
    setError("");
    // Validation above guarantees a blood group is chosen.
    const payload = { ...form, bloodGroup: form.bloodGroup as BloodGroup };
    try {
      if (editing) {
        updateRequest(requestId!, payload);
        notify("Donation request updated.");
      } else {
        const res = await createRequest(payload);
        if (!res.ok) throw new Error(res.message ?? "Unable to create request.");
        notify("Request created. Status is Pending.");
      }
      router.push("/dashboard/my-donation-requests");
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  if (currentUser?.status === "blocked") return <BlockedRequestState />;

  return (
    <form onSubmit={submit} className="mt-8">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_330px] lg:items-start">
        <div className="relative space-y-5">
          <span className="absolute bottom-8 left-[34px] top-9 hidden w-px bg-[#E9D4D0] dark:bg-line lg:block" aria-hidden="true" />

          <Step number={1} title="Who is asking" subtitle="Filled from your account. Donors will use this to reach you.">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl bg-[#F7F1EE] p-3 dark:bg-canvas">
                <Avatar name={requesterName} size="sm" className="bg-charcoal text-white" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-[#8A7F7F] dark:text-muted">Requester name</p>
                  <p className="truncate text-[13px] font-bold text-[#2F2F2F] dark:text-ink">{requesterName || "—"}</p>
                </div>
                <LockKeyhole size={14} className="text-[#9C163D]" aria-label="Read only" />
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-[#F7F1EE] p-3 dark:bg-canvas">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#9C163D] dark:bg-surface dark:text-[#F4A7AF]"><Mail size={14} /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-[#8A7F7F] dark:text-muted">Requester email</p>
                  <p className="truncate text-[13px] font-bold text-[#2F2F2F] dark:text-ink">{requesterEmail || "—"}</p>
                </div>
                <LockKeyhole size={14} className="text-[#9C163D]" aria-label="Read only" />
              </div>
            </div>
          </Step>

          <Step number={2} title="Who needs blood, and where" subtitle="Patient, blood group and hospital details.">
            <div className="space-y-4">
              <Field label="Recipient name">
                <Input required className={inputCls} value={form.recipientName} onChange={(e) => set("recipientName", e.target.value)} placeholder="Name of the patient" />
              </Field>

              <Field label="Blood group">
                <div className="grid grid-cols-4 gap-2 sm:gap-3">
                  {BLOOD_GROUPS.map((group) => (
                    <button
                      key={group}
                      type="button"
                      onClick={() => set("bloodGroup", group)}
                      aria-pressed={form.bloodGroup === group}
                      className={cn(
                        "h-11 rounded-xl border text-[13px] font-bold transition",
                        form.bloodGroup === group
                          ? "border-[#8E1237] bg-[#8E1237] text-white"
                          : "border-[#EBDDD9] bg-white text-[#3D3D3D] hover:border-[#8E1237] hover:text-[#8E1237] dark:border-line dark:bg-surface dark:text-ink dark:hover:border-[#F4A7AF] dark:hover:text-[#F4A7AF]"
                      )}
                    >
                      {group}
                    </button>
                  ))}
                </div>
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Recipient district">
                  <Select required className={inputCls} value={form.recipientDistrict} onChange={(e) => { set("recipientDistrict", e.target.value); set("recipientUpazila", ""); }}>
                    <option value="">Select district</option>
                    {DISTRICT_NAMES.map((d) => <option key={d}>{d}</option>)}
                  </Select>
                </Field>
                <Field label="Recipient upazila">
                  <Select required className={cn(inputCls, !form.recipientDistrict && "cursor-not-allowed bg-[#F7F1EE] dark:bg-canvas")} disabled={!form.recipientDistrict} value={form.recipientUpazila} onChange={(e) => set("recipientUpazila", e.target.value)}>
                    <option value="">{form.recipientDistrict ? "Select upazila" : "Select district first"}</option>
                    {(DISTRICTS[form.recipientDistrict] ?? []).map((u) => <option key={u}>{u}</option>)}
                  </Select>
                </Field>
                <Field label="Hospital name">
                  <Input required className={inputCls} value={form.hospitalName} onChange={(e) => set("hospitalName", e.target.value)} placeholder="e.g. Dhaka Medical College Hospital" />
                </Field>
                <Field label="Full address">
                  <Input required className={inputCls} value={form.fullAddress} onChange={(e) => set("fullAddress", e.target.value)} placeholder="e.g. Zahir Raihan Rd, Dhaka" />
                </Field>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#EBDDD9] bg-white px-3 py-2 text-[11px] font-bold text-[#8E1237] transition hover:bg-[#FDF4F3] dark:border-line dark:bg-surface dark:text-[#F4A7AF] dark:hover:bg-accent-soft">
                  <UploadCloud size={14} /> {uploadingImage ? "Uploading…" : "Add patient photo (optional)"}
                  <input type="file" accept="image/*" className="hidden" onChange={onPatientImage} />
                </label>
                {form.patientImage && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={form.patientImage} alt="Patient preview" className="h-9 w-12 rounded-md object-cover" />
                )}
              </div>
            </div>
          </Step>

          <Step number={3} title="When, and why" subtitle="Pick the date and time, then tell donors the situation.">
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Donation date">
                  <Input required type="date" className={inputCls} value={form.donationDate} onChange={(e) => set("donationDate", e.target.value)} />
                </Field>
                <Field label="Donation time">
                  <Input required type="time" className={inputCls} value={form.donationTime} onChange={(e) => set("donationTime", e.target.value)} />
                </Field>
              </div>
              <Field label="Request message">
                <Textarea required className="min-h-[130px] rounded-xl border-[#EBDDD9] bg-white text-[13px] placeholder:text-[#A9A3A3] focus:border-[#9C163D] focus:ring-[#9C163D]/10 dark:border-line dark:bg-surface dark:text-ink dark:placeholder:text-muted" value={form.requestMessage} onChange={(e) => set("requestMessage", e.target.value)} placeholder="Explain why blood is needed, so donors understand the situation." />
              </Field>
            </div>
          </Step>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6">
          <div className="overflow-hidden rounded-2xl border border-[#F0E3E0] bg-white shadow-[0_6px_22px_rgba(70,30,30,0.04)] dark:border-line dark:bg-surface">
            <div className="flex items-start justify-between gap-3 bg-gradient-to-br from-[#9C163D] to-[#6E0E2C] px-5 py-5 text-white">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em]">Request summary</p>
                <p className="mt-1 text-[12px] text-white/80">How donors will see it</p>
              </div>
              <button type="button" onClick={() => notify("This preview updates as you fill in the form.")} title="This preview updates as you fill in the form" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-lg font-bold transition hover:bg-white/25">?</button>
            </div>
            <div className="px-5 py-1">
              <SummaryRow icon={<UserRound size={15} />} label="Recipient" value={form.recipientName || "Not filled yet"} />
              <SummaryRow icon={<MapPin size={15} />} label="Hospital" value={form.hospitalName || "Not filled yet"} />
              <SummaryRow icon={<CalendarDays size={15} />} label="Date" value={form.donationDate ? formatDate(form.donationDate) : "Not picked yet"} />
              <SummaryRow icon={<Clock size={15} />} label="Time" value={form.donationTime || "Not picked yet"} />
              <div className="flex items-center justify-between py-3">
                <span className="text-[12px] font-semibold text-[#3D3D3D] dark:text-muted">Status</span>
                <span className="chip bg-[#FBEBC8] text-[#8A6A12] dark:bg-amber-500/15 dark:text-amber-200">Pending</span>
              </div>
            </div>
          </div>

          {error && <p role="alert" className="rounded-lg bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-charcoal text-[14px] font-bold text-white shadow-lg transition hover:bg-charcoal-soft disabled:opacity-60"
          >
            {isSubmitting ? "Submitting…" : editing ? "Update request" : "Request"} <ArrowRight size={16} />
          </button>
          <p className="text-center text-[11px] leading-relaxed text-muted">
            Status is set to <b className="text-[#9C163D] dark:text-[#F4A7AF]">Pending</b> automatically. You can follow it from My Requests.
          </p>
        </aside>
      </div>
    </form>
  );
}
