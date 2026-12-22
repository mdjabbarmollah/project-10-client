"use client";

import { Droplet, Lock, MapPin, Pencil, UserRound } from "lucide-react";
import { ChangeEvent, ReactNode, useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useApp } from "@/components/providers";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { DISTRICTS, DISTRICT_NAMES } from "@/lib/constants";
import { BLOOD_GROUPS, BloodGroup, User } from "@/lib/types";
import { uploadAvatar } from "@/lib/upload";

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5 border-b border-[#F0E6E4] py-4 last:border-0 dark:border-line sm:grid-cols-[150px_1fr] sm:items-center">
      <span className="text-[13px] text-muted">{label}</span>
      <div className="min-w-0 break-words text-[14px] font-semibold text-ink">{children}</div>
    </div>
  );
}

export default function ProfilePage() {
  const { currentUser, updateUser } = useApp();
  const { notify } = useToast();
  const [editing, setEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    bloodGroup: "O+" as BloodGroup,
    district: "Dhaka",
    upazila: "Dhanmondi",
    avatar: "" as string | undefined,
  });

  useEffect(() => {
    if (currentUser) {
      setForm({
        name: currentUser.name,
        bloodGroup: currentUser.bloodGroup,
        district: currentUser.district,
        upazila: currentUser.upazila,
        avatar: currentUser.avatar,
      });
    }
  }, [currentUser]);

  if (!currentUser) return null;
  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));
  const reset = () => {
    if (!currentUser) return;
    setForm({
      name: currentUser.name,
      bloodGroup: currentUser.bloodGroup,
      district: currentUser.district,
      upazila: currentUser.upazila,
      avatar: currentUser.avatar,
    });
  };
  const cancel = () => {
    setEditing(false);
    reset();
  };
  const save = () => {
    const patch: Partial<User> = {
      name: form.name,
      bloodGroup: form.bloodGroup,
      district: form.district,
      upazila: form.upazila,
    };
    if (form.avatar) patch.avatar = form.avatar;
    updateUser(currentUser.id, patch);
    setEditing(false);
    notify("Profile updated successfully.");
  };

  async function onAvatar(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadAvatar(file);
      set("avatar", url);
      notify("Photo ready. Press Save changes to update your avatar.");
    } catch {
      notify("That photo could not be uploaded. Please try another image.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <DashboardShell breadcrumb="My profile" title="YOUR ACCOUNT">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-bold tracking-[-0.03em] text-ink sm:text-[34px]">My profile</h1>
          <p className="mt-1 text-[13px] text-muted">Your public donor details. Press Update profile to change them.</p>
        </div>
        {editing ? (
          <div className="flex gap-2">
            <Button variant="outline" onClick={cancel}>Cancel</Button>
            <Button onClick={save} disabled={uploading}>Save changes</Button>
          </div>
        ) : (
          <Button className="h-10 rounded-full bg-charcoal px-5 text-white shadow-md hover:bg-charcoal-soft" onClick={() => setEditing(true)}>
            <Pencil size={14} /> Update profile
          </Button>
        )}
      </div>

      {/* Profile banner */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-[#F0E6E4] bg-white dark:border-line dark:bg-surface">
        <div className="relative z-0 h-[150px] overflow-hidden bg-gradient-to-r from-[#B0101E] via-[#A0102F] to-[#7A0E3A] sm:h-[170px]">
          <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/5" />
          <div className="absolute right-24 top-4 h-40 w-40 rounded-full bg-white/5" />
          <Droplet size={52} strokeWidth={1} className="absolute right-10 top-8 text-white/25" />
          <div className="absolute left-6 top-1/2 z-10 max-w-[440px] -translate-y-1/2 sm:left-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/60">Every drop matters</p>
            <p className="mt-2 text-[15px] font-semibold leading-snug text-white sm:text-[17px]">
              Your blood can be someone&apos;s second chance.
            </p>
            <p className="mt-1 hidden text-[11px] text-white/60 sm:block">Thank you for showing up for your community.</p>
          </div>
        </div>
        <div className="relative z-10 px-6 pb-6 sm:px-8">
          <div className="flex flex-wrap items-end gap-4">
            <div className="relative">
              <Avatar
                name={currentUser.name}
                src={editing ? form.avatar : currentUser.avatar}
                className="relative z-20 -mt-12 h-24 w-24 border-4 border-white bg-charcoal text-2xl text-white shadow-md dark:border-surface"
              />
              {editing && (
                <label className="absolute -bottom-1 right-0 z-30 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#B0101E] text-white shadow-md transition hover:bg-[#8C0B17] dark:border-surface">
                  <Pencil size={13} />
                  <input type="file" accept="image/*" className="hidden" onChange={onAvatar} disabled={uploading} />
                  <span className="sr-only">Change profile photo</span>
                </label>
              )}
            </div>
            <div className="pb-1">
              <h2 className="text-[24px] font-bold tracking-tight text-ink sm:text-[26px]">{editing ? form.name || currentUser.name : currentUser.name}</h2>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="chip bg-[#FDECEC] text-[#B0101E] capitalize dark:bg-rose-500/15 dark:text-rose-300">{currentUser.role}</span>
                <span className="chip bg-[#E6F3EA] text-[#1B7A43] dark:bg-emerald-500/15 dark:text-emerald-300">
                  <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#1B7A43]" /> {currentUser.status === "blocked" ? "Blocked" : "Active"}
                </span>
                <span className="flex items-center gap-1 text-[12px] text-muted">
                  <MapPin size={13} className="text-brand-500" /> {form.upazila}, {form.district}
                </span>
              </div>
            </div>
            {editing && (
              <label className="mb-1 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#EBDDD9] bg-white px-3 py-2 text-[11px] font-bold text-[#8E1237] transition hover:bg-[#FDF4F3] dark:border-line dark:bg-canvas dark:text-rose-300 dark:hover:bg-accent-soft">
                <UserRound size={13} /> {uploading ? "Uploading…" : "Change photo"}
                <input type="file" accept="image/*" className="hidden" onChange={onAvatar} disabled={uploading} />
              </label>
            )}
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-[#F0E6E4] bg-white p-6 dark:border-line dark:bg-surface sm:p-8">
        <h3 className="text-[20px] font-bold tracking-tight text-ink">Personal details</h3>
        <div className="mt-4">
          <DetailRow label="Full name">
            {editing ? <Input value={form.name} onChange={(e) => set("name", e.target.value)} className="h-10 max-w-sm" /> : currentUser.name}
          </DetailRow>
          <DetailRow label="Email">
            <span className="inline-flex min-w-0 items-center gap-2 break-all">{currentUser.email} <Lock size={13} className="shrink-0 text-muted" /></span>
          </DetailRow>
          <DetailRow label="Avatar">
            {editing ? (
              <span className="text-[12px] font-normal text-muted">
                Use the photo button on your avatar to upload a new image (ImageBB). {uploading ? "Uploading…" : ""}
              </span>
            ) : currentUser.avatar ? "Photo uploaded" : "Initials avatar"}
          </DetailRow>
          <DetailRow label="Blood group">
            {editing ? (
              <Select value={form.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)} className="h-10 max-w-xs">
                {BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}
              </Select>
            ) : form.bloodGroup}
          </DetailRow>
          <DetailRow label="District">
            {editing ? (
              <Select value={form.district} onChange={(e) => { set("district", e.target.value); set("upazila", (DISTRICTS[e.target.value] ?? [])[0] ?? ""); }} className="h-10 max-w-xs">
                {DISTRICT_NAMES.map((d) => <option key={d}>{d}</option>)}
              </Select>
            ) : form.district}
          </DetailRow>
          <DetailRow label="Upazila">
            {editing ? (
              <Select value={form.upazila} onChange={(e) => set("upazila", e.target.value)} className="h-10 max-w-xs">
                {(DISTRICTS[form.district] ?? []).map((u) => <option key={u}>{u}</option>)}
              </Select>
            ) : form.upazila}
          </DetailRow>
        </div>
      </div>
    </DashboardShell>
  );
}
