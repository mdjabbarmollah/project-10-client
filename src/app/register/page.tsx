"use client";

import { ArrowRight, Camera } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useState } from "react";
import { AuthShell } from "@/components/layout/auth-shell";
import { useApp } from "@/components/providers";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { DISTRICTS, DISTRICT_NAMES } from "@/lib/constants";
import { BLOOD_GROUPS, BloodGroup } from "@/lib/types";
import { uploadAvatar } from "@/lib/upload";
import { validateRegistration } from "@/lib/validation";

export default function RegisterPage() {
  const { register } = useApp();
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", bloodGroup: "O+" as BloodGroup, district: "Dhaka", upazila: "Dhanmondi", password: "", confirm: "" });
  const [avatar, setAvatar] = useState<string | undefined>();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));
  const upazilas = DISTRICTS[form.district] ?? [];

  async function onAvatar(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setAvatar(await uploadAvatar(file));
    setUploading(false);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const validationError = validateRegistration({ name: form.name, email: form.email, password: form.password, confirm: form.confirm });
    if (validationError) return setError(validationError);
    const res = await register({ name: form.name, email: form.email, avatar, bloodGroup: form.bloodGroup, district: form.district, upazila: form.upazila, password: form.password });
    if (!res.ok) return setError(res.message ?? "Unable to register.");
    router.push("/dashboard");
  }

  return (
    <AuthShell label="Your community is waiting">
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo/preview.jpg" alt="" className="h-11 w-11 rounded-xl object-cover shadow-soft" />
        <h1 className="mt-6 text-[36px] font-semibold tracking-[-0.04em]">Join the good.</h1>
        <p className="mt-2 text-sm text-muted">Create your donor profile and be there for someone.</p>

        <form onSubmit={submit} className="mt-7 space-y-4">
          <Field label="Your name"><Input required value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Your full name" /></Field>
          <Field label="Email address"><Input required type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" /></Field>
          <Field label="Avatar">
            <div className="flex items-center gap-4">
              <Avatar name={form.name || "You"} src={avatar} size="lg" />
              <label className="cursor-pointer rounded-lg border border-line bg-surface px-4 py-2.5 text-xs font-semibold text-ink transition hover:border-brand-300 hover:bg-brand-50">
                <Camera size={14} className="mr-2 inline" /> {uploading ? "Uploading…" : "Upload photo"}
                <input type="file" accept="image/*" className="hidden" onChange={onAvatar} />
              </label>
            </div>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Blood group"><Select value={form.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)}>{BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}</Select></Field>
            <Field label="District"><Select value={form.district} onChange={(e) => { set("district", e.target.value); set("upazila", (DISTRICTS[e.target.value] ?? [])[0] ?? ""); }}>{DISTRICT_NAMES.map((d) => <option key={d}>{d}</option>)}</Select></Field>
          </div>
          <Field label="Upazila"><Select value={form.upazila} onChange={(e) => set("upazila", e.target.value)}>{upazilas.map((u) => <option key={u}>{u}</option>)}</Select></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Password"><Input required type="password" value={form.password} onChange={(e) => set("password", e.target.value)} placeholder="At least 6 characters" /></Field>
            <Field label="Confirm password"><Input required type="password" value={form.confirm} onChange={(e) => set("confirm", e.target.value)} placeholder="Re-enter your password" /></Field>
          </div>
          {error && <p className="rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-600">{error}</p>}
          <Button type="submit" className="w-full">Create donor account <ArrowRight size={15} /></Button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">Already part of the community? <Link href="/login" className="font-bold text-brand-600 hover:underline">Sign in</Link></p>
      </div>
    </AuthShell>
  );
}
