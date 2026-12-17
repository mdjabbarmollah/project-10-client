"use client";

import { Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useApp } from "@/components/providers";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { RoleBadge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { DISTRICTS, DISTRICT_NAMES } from "@/lib/constants";
import { BLOOD_GROUPS, BloodGroup } from "@/lib/types";

export default function ProfilePage() {
  const { currentUser, updateUser, hydrated } = useApp();
  const { notify } = useToast();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", bloodGroup: "O+" as BloodGroup, district: "Dhaka", upazila: "Dhanmondi" });

  useEffect(() => { if (hydrated && !currentUser) router.replace("/login"); }, [hydrated, currentUser, router]);
  useEffect(() => {
    if (currentUser) setForm({ name: currentUser.name, bloodGroup: currentUser.bloodGroup, district: currentUser.district, upazila: currentUser.upazila });
  }, [currentUser]);

  if (!currentUser) return <div className="min-h-screen bg-canvas" />;
  const readOnly = !editing;
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  function save() {
    updateUser(currentUser!.id, form);
    setEditing(false);
    notify("Profile updated successfully.");
  }

  return (
    <DashboardShell breadcrumb="My profile" title="YOUR ACCOUNT">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div><h1 className="text-[34px] font-semibold tracking-[-0.035em]">My profile</h1><p className="mt-2 text-[13px] text-muted">Manage how your information appears to the community.</p></div>
        {!editing && <Button variant="outline" onClick={() => setEditing(true)}><Pencil size={14} /> Edit profile</Button>}
      </div>

      <div className="card mt-8 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-5 border-b border-line pb-7">
          <Avatar name={currentUser.name} src={currentUser.avatar} size="lg" className="h-16 w-16 text-xl" />
          <div>
            <p className="text-[19px] font-semibold tracking-tight">{currentUser.name}</p>
            <p className="text-[12px] text-muted">{currentUser.email}</p>
            <div className="mt-2"><RoleBadge role={currentUser.role} /></div>
          </div>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <Field label="Full name"><Input readOnly={readOnly} value={form.name} onChange={(e) => set("name", e.target.value)} className={readOnly ? "bg-[#FBF8F7] text-muted" : ""} /></Field>
          <Field label="Email address" hint="Email cannot be changed."><Input readOnly value={currentUser.email} className="bg-brand-50/60 text-muted" /></Field>
          <Field label="Blood group">
            <Select value={form.bloodGroup} disabled={readOnly} onChange={(e) => set("bloodGroup", e.target.value)} className={readOnly ? "bg-[#FBF8F7] text-muted" : ""}>
              {BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}
            </Select>
          </Field>
          <Field label="District">
            <Select value={form.district} disabled={readOnly} onChange={(e) => { set("district", e.target.value); set("upazila", (DISTRICTS[e.target.value] ?? [])[0] ?? ""); }} className={readOnly ? "bg-[#FBF8F7] text-muted" : ""}>
              {DISTRICT_NAMES.map((d) => <option key={d}>{d}</option>)}
            </Select>
          </Field>
          <Field label="Upazila">
            <Select value={form.upazila} disabled={readOnly} onChange={(e) => set("upazila", e.target.value)} className={readOnly ? "bg-[#FBF8F7] text-muted" : ""}>
              {(DISTRICTS[form.district] ?? []).map((u) => <option key={u}>{u}</option>)}
            </Select>
          </Field>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-line pt-6">
          <p className="text-[11px] text-muted">Email cannot be changed.</p>
          {editing && <div className="flex gap-2"><Button variant="outline" onClick={() => { setEditing(false); setForm({ name: currentUser.name, bloodGroup: currentUser.bloodGroup, district: currentUser.district, upazila: currentUser.upazila }); }}>Cancel</Button><Button onClick={save}>Save changes</Button></div>}
        </div>
      </div>
    </DashboardShell>
  );
}
