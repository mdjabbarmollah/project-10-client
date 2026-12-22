"use client";

import { Eye, EyeOff, Mail, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useState } from "react";
import { useApp } from "@/components/providers";
import { Avatar } from "@/components/ui/avatar";
import { DISTRICTS, DISTRICT_NAMES } from "@/lib/constants";
import { BLOOD_GROUPS, BloodGroup } from "@/lib/types";
import { uploadAvatar } from "@/lib/upload";
import { validateRegistration } from "@/lib/validation";

const inputCls = "h-10 w-full rounded-lg border border-[#E7E2E2] bg-white px-3 text-[12px] text-[#2F2F2F] outline-none transition placeholder:text-[#A6A0A0] focus:border-[#102724] focus:ring-2 focus:ring-[#102724]/10 dark:border-line dark:bg-canvas dark:text-ink dark:placeholder:text-muted/60 dark:focus:border-brand-500";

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
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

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
    if (!form.bloodGroup || !form.district || !form.upazila) return setError("Please select your blood group, district and upazila.");

    setBusy(true);
    setError("");
    const res = await register({
      name: form.name.trim(),
      email: form.email.trim(),
      avatar,
      bloodGroup: form.bloodGroup as BloodGroup,
      district: form.district,
      upazila: form.upazila,
      password: form.password,
    });
    if (!res.ok) {
      setBusy(false);
      return setError(res.message ?? "Unable to create your account.");
    }
    router.push("/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F0F1F3] px-4 py-10 dark:bg-canvas">
      <div className="grid w-full max-w-[880px] overflow-hidden rounded-[22px] bg-white shadow-[0_20px_60px_rgba(20,30,35,0.12)] dark:border dark:border-line dark:bg-surface md:grid-cols-[42%_58%]">
        {/* Left brand panel */}
        <aside className="relative flex min-h-[260px] flex-col overflow-hidden bg-[#0F2422] p-8 text-white md:min-h-[610px] md:p-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -right-12 h-48 w-48 bg-[#8E1237]"
            style={{ clipPath: "polygon(0 100%, 100% 0, 100% 100%)" }}
          />
          <div className="relative">
            <span className="inline-flex rounded-full bg-white px-3.5 py-1.5 text-[10px] font-bold text-[#0F2422]">Join as a donor</span>
            <h1 className="mt-7 text-[30px] font-extrabold leading-[1.1] tracking-[-0.035em] md:text-[34px]">
              Someone nearby could need you today.
            </h1>
            <p className="mt-4 max-w-[260px] text-[12px] leading-relaxed text-white/70">
              Create your account so people nearby can reach you when it matters.
            </p>
          </div>

          <svg viewBox="0 0 240 40" className="relative mt-auto h-10 w-[210px]" aria-hidden="true">
            <path d="M0 22 H62 L76 10 L88 32 L102 14 L116 22 H240" fill="none" stroke="#E8795F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </aside>

        {/* Right form panel */}
        <main className="p-7 dark:bg-surface sm:p-9">
          <h2 className="text-[22px] font-extrabold tracking-[-0.03em] text-[#1F1F1F] dark:text-ink">Become a donor</h2>
          <p className="mt-1 text-[11px] text-[#777070] dark:text-muted">Fill in your details. You can update them later from your profile.</p>

          <form onSubmit={submit} className="mt-6">
            {/* Profile photo */}
            <div className="flex items-center gap-3.5">
              {avatar ? (
                <Avatar name={form.name || "You"} src={avatar} className="h-12 w-12" />
              ) : (
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-dashed border-[#E9B7B7] bg-[#FFF6F6] text-[#B0101E] dark:border-rose-400/40 dark:bg-accent-soft dark:text-rose-300">
                  <UserRound size={18} />
                </span>
              )}
              <div>
                <p className="text-[11px] font-bold text-[#2F2F2F] dark:text-ink">Profile photo</p>
                <label className="mt-1.5 inline-flex cursor-pointer items-center justify-center rounded-md border border-[#C98A90] px-3 py-1 text-[10px] font-bold text-[#8E1237] transition hover:bg-[#FDF2F2] dark:border-[#F4A7AF] dark:text-[#F4A7AF]">
                  {uploading ? "Uploading…" : "Upload photo"}
                  <input type="file" accept="image/*" className="hidden" onChange={onAvatar} disabled={uploading} />
                </label>
                <p className="mt-1 text-[9px] text-[#9B9B9B] dark:text-muted">JPG or PNG, up to 2 MB.</p>
              </div>
            </div>

            <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="reg-name">Full name</label>
                <input id="reg-name" required className={inputCls} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Your full name" autoComplete="name" />
              </div>
              <div>
                <label className="field-label" htmlFor="reg-email">Email</label>
                <div className="relative">
                  <input id="reg-email" required type="email" className={`${inputCls} pr-9`} value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" autoComplete="email" />
                  <Mail size={13} className="pointer-events-none absolute right-3 top-3 text-[#A6A0A0]" />
                </div>
              </div>
            </div>

            <div className="mt-4">
              <label className="field-label" htmlFor="reg-blood">Blood group</label>
              <select id="reg-blood" required className={inputCls} value={form.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)}>
                <option value="">Select blood group</option>
                {BLOOD_GROUPS.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>

            <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="reg-district">District</label>
                <select id="reg-district" required className={inputCls} value={form.district} onChange={(e) => { set("district", e.target.value); set("upazila", ""); }}>
                  <option value="">Select district</option>
                  {DISTRICT_NAMES.map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="reg-upazila">Upazila</label>
                <select id="reg-upazila" required className={inputCls} disabled={!form.district} value={form.upazila} onChange={(e) => set("upazila", e.target.value)}>
                  <option value="">{form.district ? "Select upazila" : "Select district first"}</option>
                  {upazilas.map((u) => <option key={u}>{u}</option>)}
                </select>
              </div>
            </div>

            <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="reg-pass">Password</label>
                <div className="relative">
                  <input id="reg-pass" required type={showPass ? "text" : "password"} className={`${inputCls} pr-9`} value={form.password} onChange={(e) => set("password", e.target.value)} placeholder="At least 6 characters" autoComplete="new-password" />
                  <button type="button" onClick={() => setShowPass((v) => !v)} aria-label="Toggle password" className="absolute right-2.5 top-2.5 text-[#A6A0A0] hover:text-[#2F2F2F]">{showPass ? <EyeOff size={14} /> : <Eye size={14} />}</button>
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="reg-confirm">Confirm password</label>
                <div className="relative">
                  <input id="reg-confirm" required type={showConfirm ? "text" : "password"} className={`${inputCls} pr-9`} value={form.confirm} onChange={(e) => set("confirm", e.target.value)} placeholder="Repeat your password" autoComplete="new-password" />
                  <button type="button" onClick={() => setShowConfirm((v) => !v)} aria-label="Toggle confirm password" className="absolute right-2.5 top-2.5 text-[#A6A0A0] hover:text-[#2F2F2F]">{showConfirm ? <EyeOff size={14} /> : <Eye size={14} />}</button>
                </div>
              </div>
            </div>

            {error && <p role="alert" className="mt-4 rounded-lg bg-[#FDF2F2] px-3 py-2 text-[11px] font-semibold text-[#B0101E] dark:bg-accent-soft dark:text-rose-200">{error}</p>}

            <button type="submit" disabled={busy || uploading} className="mt-6 h-10 w-full rounded-lg bg-[#102724] text-[12px] font-bold text-white transition hover:bg-[#0A1615] disabled:opacity-60">
              {busy ? "Creating account…" : "Create account"}
            </button>

            <p className="mt-4 text-center text-[11px] text-[#777070] dark:text-muted">
              Already have an account? <Link href="/login" className="font-bold text-[#B0101E] hover:underline dark:text-[#F4A7AF]">Log in</Link>
            </p>
          </form>
        </main>
      </div>
    </div>
  );
}
