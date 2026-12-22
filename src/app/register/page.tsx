"use client";

import { UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useState } from "react";
import { Navbar } from "@/components/layout/navbar";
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
  const [form, setForm] = useState({
    name: "",
    email: "",
    bloodGroup: "" as BloodGroup | "",
    district: "",
    upazila: "",
    password: "",
    confirm: "",
  });
  const [avatar, setAvatar] = useState<string | undefined>();
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));
  const upazilas = DISTRICTS[form.district] ?? [];

  async function onAvatar(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      setAvatar(await uploadAvatar(file));
    } catch {
      setError("That photo could not be uploaded. Please try another image.");
    } finally {
      setUploading(false);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const validationError = validateRegistration({
      name: form.name,
      email: form.email,
      password: form.password,
      confirm: form.confirm,
    });
    if (validationError) return setError(validationError);

    setBusy(true);
    setError("");
    const res = await register({
      name: form.name.trim(),
      email: form.email.trim(),
      avatar,
      bloodGroup: (form.bloodGroup || "O+") as BloodGroup,
      district: form.district || "Dhaka",
      upazila: form.upazila || upazilas[0] || "Dhanmondi",
      password: form.password,
    });
    if (!res.ok) {
      setBusy(false);
      return setError(res.message ?? "Unable to create your account.");
    }
    router.push("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FDF5F3] [--color-border:#E9E4E4] [--color-page-bg:#FDF5F3] [--color-surface:#FFFFFF] [--color-text:#2F2F2F] [--color-text-muted:#6E6E6E] dark:bg-canvas dark:[--color-border:#2C3043] dark:[--color-page-bg:#10131F] dark:[--color-surface:#1A1E2D] dark:[--color-text:#F4F5FA] dark:[--color-text-muted:#B9BCCC]">
      <Navbar />

      <main className="flex flex-1 flex-col items-center px-5 py-10 sm:py-14">
        <div className="w-full max-w-[460px]">
          <h1 className="text-center text-[26px] font-bold tracking-[-0.03em] text-[#2F2F2F] dark:text-ink">Become a donor</h1>
          <p className="mt-2 text-center text-[12px] text-[#6E6E6E] dark:text-muted">
            Create your account so people nearby can reach you when it matters.
          </p>

          <form
            onSubmit={submit}
            className="mt-6 rounded-2xl border border-[#F0E6E4] bg-white p-6 shadow-[0_10px_36px_rgba(60,25,25,0.06)] dark:border-line dark:bg-surface"
          >
            {/* Profile photo */}
            <div className="flex items-center gap-4">
              {avatar ? (
                <Avatar name={form.name || "You"} src={avatar} className="h-14 w-14" />
              ) : (
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-dashed border-[#E9B7B7] bg-[#FDF5F5] text-[#B0101E] dark:border-rose-400/40 dark:bg-accent-soft dark:text-rose-300">
                  <UserRound size={20} />
                </span>
              )}
              <div>
                <p className="text-[12px] font-bold text-[#2F2F2F] dark:text-ink">Profile photo</p>
                <label className="mt-2 inline-flex cursor-pointer items-center justify-center rounded-md border border-[#B0101E] px-3 py-1.5 text-[11px] font-bold text-[#B0101E] transition hover:bg-[#FDF2F2] dark:border-[#F4A7AF] dark:text-[#F4A7AF] dark:hover:bg-accent-soft">
                  {uploading ? "Uploading…" : "Upload photo"}
                  <input type="file" accept="image/*" className="hidden" onChange={onAvatar} disabled={uploading} />
                </label>
                <p className="mt-1.5 text-[10px] text-[#9B9B9B] dark:text-muted">JPG or PNG, up to 2 MB.</p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field label="Full name">
                <Input required value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Your full name" autoComplete="name" />
              </Field>
              <Field label="Email">
                <Input required type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" autoComplete="email" />
              </Field>
            </div>

            <div className="mt-4">
              <Field label="Blood group">
                <Select required value={form.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)}>
                  <option value="" disabled>Select blood group</option>
                  {BLOOD_GROUPS.map((b) => <option key={b} value={b}>{b}</option>)}
                </Select>
              </Field>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="District">
                <Select
                  required
                  value={form.district}
                  onChange={(e) => { set("district", e.target.value); set("upazila", ""); }}
                >
                  <option value="" disabled>Select district</option>
                  {DISTRICT_NAMES.map((d) => <option key={d} value={d}>{d}</option>)}
                </Select>
              </Field>
              <Field label="Upazila">
                <Select required value={form.upazila} onChange={(e) => set("upazila", e.target.value)} disabled={!form.district}>
                  <option value="" disabled>{form.district ? "Select upazila" : "Select district first"}</option>
                  {upazilas.map((u) => <option key={u} value={u}>{u}</option>)}
                </Select>
              </Field>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Password">
                <Input required type="password" value={form.password} onChange={(e) => set("password", e.target.value)} placeholder="At least 6 characters" autoComplete="new-password" />
              </Field>
              <Field label="Confirm password">
                <Input required type="password" value={form.confirm} onChange={(e) => set("confirm", e.target.value)} placeholder="Repeat your password" autoComplete="new-password" />
              </Field>
            </div>

            {error && <p role="alert" className="mt-4 rounded-lg bg-[#FDF2F2] px-3 py-2 text-[11px] font-semibold text-[#B0101E] dark:bg-accent-soft dark:text-rose-200">{error}</p>}

            <Button type="submit" className="mt-6 h-11 w-full bg-[#B0101E]" disabled={busy || uploading}>
              {busy ? "Creating account…" : "Create account"}
            </Button>

            <p className="mt-4 text-center text-[11px] text-[#6E6E6E] dark:text-muted">
              Already have an account? <Link href="/login" className="font-bold text-[#B0101E] hover:underline dark:text-[#F4A7AF]">Log in</Link>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}
