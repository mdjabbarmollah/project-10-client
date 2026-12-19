"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useRef, useState } from "react";
import { useApp } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { DISTRICTS, DISTRICT_NAMES } from "@/lib/constants";
import { BLOOD_GROUPS, BloodGroup, DonationRequest } from "@/lib/types";
import { validateRequest } from "@/lib/validation";
import { uploadAvatar } from "@/lib/upload";

type FormState = {
  recipientName: string; patientImage: string; recipientDistrict: string; recipientUpazila: string;
  hospitalName: string; fullAddress: string; bloodGroup: BloodGroup;
  donationDate: string; donationTime: string; requestMessage: string;
};

const empty: FormState = {
  recipientName: "", patientImage: "", recipientDistrict: "Dhaka", recipientUpazila: "Dhanmondi",
  hospitalName: "", fullAddress: "", bloodGroup: "O+", donationDate: "", donationTime: "", requestMessage: "",
};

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
    try {
      if (editing) {
        updateRequest(requestId!, form);
        notify("Donation request updated.");
      } else {
        const res = await createRequest(form);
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

  if (currentUser?.status === "blocked") {
    return (
      <div className="card mt-8 flex flex-col items-center px-6 py-14 text-center">
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">!</span>
        <h2 className="text-lg font-semibold">Your account is blocked</h2>
        <p className="mt-2 max-w-sm text-[13px] text-muted">Blocked users cannot create or edit donation requests. Please contact the community team.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card mt-8 p-6 sm:p-8">
      <div className="border-b border-line pb-6">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-600">01</span>
          <div><p className="text-[13px] font-bold">Requester information</p><p className="text-[11px] text-muted">Your account details are added automatically.</p></div>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Requester name"><Input readOnly value={initial?.requesterName ?? currentUser?.name ?? ""} className="bg-canvas text-muted" /></Field>
          <Field label="Requester email"><Input readOnly value={initial?.requesterEmail ?? currentUser?.email ?? ""} className="bg-canvas text-muted" /></Field>
        </div>
      </div>

      <div className="pt-6">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-600">02</span>
          <div><p className="text-[13px] font-bold">Patient and donation details</p><p className="text-[11px] text-muted">Help potential donors understand where and when to come.</p></div>
        </div>
        <div className="mt-5">
          <Field label="Patient photo (optional)" hint="Attach a recent photo of the patient if available — it helps donors identify the request.">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex h-24 w-32 items-center justify-center overflow-hidden rounded-lg border border-line bg-canvas">
                {form.patientImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={form.patientImage} alt="Patient preview" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-[10px] text-muted">No photo</span>
                )}
              </div>
              <label className="cursor-pointer rounded-lg border border-line bg-surface px-4 py-2.5 text-xs font-semibold text-ink transition hover:border-brand-300 hover:bg-brand-50">
                {uploadingImage ? "Uploading…" : "Choose photo"}
                <input type="file" accept="image/*" className="hidden" onChange={onPatientImage} />
              </label>
            </div>
          </Field>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Recipient name"><Input required value={form.recipientName} onChange={(e) => set("recipientName", e.target.value)} placeholder="Patient's full name" /></Field>
          <Field label="Blood group"><Select value={form.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)}>{BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}</Select></Field>
          <Field label="Recipient district"><Select value={form.recipientDistrict} onChange={(e) => { set("recipientDistrict", e.target.value); set("recipientUpazila", (DISTRICTS[e.target.value] ?? [])[0] ?? ""); }}>{DISTRICT_NAMES.map((d) => <option key={d}>{d}</option>)}</Select></Field>
          <Field label="Recipient upazila"><Select value={form.recipientUpazila} onChange={(e) => set("recipientUpazila", e.target.value)}>{(DISTRICTS[form.recipientDistrict] ?? []).map((u) => <option key={u}>{u}</option>)}</Select></Field>
          <Field label="Hospital name"><Input required value={form.hospitalName} onChange={(e) => set("hospitalName", e.target.value)} placeholder="e.g. Dhaka Medical College Hospital" /></Field>
          <Field label="Full address"><Input required value={form.fullAddress} onChange={(e) => set("fullAddress", e.target.value)} placeholder="e.g. Zahir Raihan Rd, Dhaka" /></Field>
          <Field label="Donation date"><Input required type="date" value={form.donationDate} onChange={(e) => set("donationDate", e.target.value)} /></Field>
          <Field label="Donation time"><Input required type="time" value={form.donationTime} onChange={(e) => set("donationTime", e.target.value)} /></Field>
        </div>
        <div className="mt-5"><Field label="Why is blood needed?"><Textarea required value={form.requestMessage} onChange={(e) => set("requestMessage", e.target.value)} placeholder="Describe the situation in detail" /></Field></div>
      </div>

      {error && <p className="mt-5 rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-600">{error}</p>}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
        <p className="text-[11px] text-muted">Request status will start as <b className="text-[#9A7326]">Pending</b>.</p>
        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Submitting…" : editing ? "Update donation request" : "Submit request"} <ArrowRight size={15} /></Button>
      </div>
    </form>
  );
}
