"use client";

import { ArrowRight, Heart, MapPin, Search } from "lucide-react";
import { FormEvent, useState } from "react";
import { PublicLayout } from "@/components/layout/public-layout";
import { useApp } from "@/components/providers";
import { Avatar } from "@/components/ui/avatar";
import { BloodBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Select } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/empty-state";
import { DISTRICTS, DISTRICT_NAMES } from "@/lib/constants";
import { BLOOD_GROUPS, BloodGroup, User } from "@/lib/types";

export default function SearchPage() {
  const { users } = useApp();
  const [blood, setBlood] = useState<BloodGroup>("B+");
  const [district, setDistrict] = useState("Chattogram");
  const [upazila, setUpazila] = useState("Panchlaish");
  const [results, setResults] = useState<User[] | null>(null);

  function search(e: FormEvent) {
    e.preventDefault();
    setResults(users.filter((u) => u.role === "donor" && u.status === "active" && u.bloodGroup === blood && u.district === district && u.upazila === upazila));
  }

  return (
    <PublicLayout>
      <div className="mx-auto min-h-[80vh] max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        <p className="section-label">The right person, right near you</p>
        <h1 className="page-title mt-4">Find a blood donor.</h1>
        <p className="page-subtitle">Tell us who you&apos;re looking for and we&apos;ll find nearby matches.</p>

        <form onSubmit={search} className="card mt-9 grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end lg:p-6">
          <Field label="Blood group"><Select value={blood} onChange={(e) => setBlood(e.target.value as BloodGroup)}>{BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}</Select></Field>
          <Field label="District"><Select value={district} onChange={(e) => { setDistrict(e.target.value); setUpazila((DISTRICTS[e.target.value] ?? [])[0] ?? ""); }}>{DISTRICT_NAMES.map((d) => <option key={d}>{d}</option>)}</Select></Field>
          <Field label="Upazila"><Select value={upazila} onChange={(e) => setUpazila(e.target.value)}>{(DISTRICTS[district] ?? []).map((u) => <option key={u}>{u}</option>)}</Select></Field>
          <Button type="submit" className="h-11"><Search size={15} /> Search donors</Button>
        </form>

        <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-[#F8F3F1] px-5 py-4 text-[12px] text-muted">
          <Heart size={15} className="mt-0.5 shrink-0 text-brand-500" />
          <p>Donor details are shared with care. Please reach out respectfully, and always confirm arrangements directly with the donor.</p>
        </div>

        {results && (
          <div className="mt-12">
            <div className="flex items-end justify-between">
              <div><p className="section-label">Your community</p><h2 className="mt-2 text-[22px] font-semibold tracking-tight">Available donors</h2></div>
              <span className="text-[11px] text-muted">{results.length} matches</span>
            </div>
            {results.length === 0 ? (
              <div className="card mt-6"><EmptyState title="No donors match those details" description="Try a different blood group or nearby location." /></div>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((u) => (
                  <div key={u.id} className="card flex items-center gap-4 p-5">
                    <Avatar name={u.name} src={u.avatar} size="lg" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{u.name}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted"><MapPin size={11} /> {u.upazila}, {u.district}</p>
                      <div className="mt-2"><BloodBadge group={u.bloodGroup} /></div>
                    </div>
                    <ArrowRight size={15} className="text-brand-400" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
