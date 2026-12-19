"use client";

import { ArrowRight, Download, Heart, MapPin, Search } from "lucide-react";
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
import { api } from "@/lib/api";

const USE_DEMO = process.env.NEXT_PUBLIC_USE_DEMO !== "false";

export default function SearchPage() {
  const { users } = useApp();
  const [blood, setBlood] = useState<BloodGroup>("B+");
  const [district, setDistrict] = useState("Chattogram");
  const [upazila, setUpazila] = useState("Panchlaish");
  const [results, setResults] = useState<User[] | null>(null);

  async function search(e: FormEvent) {
    e.preventDefault();
    if (USE_DEMO) {
      setResults(users.filter((u) => u.role === "donor" && u.status === "active" && u.bloodGroup === blood && u.district === district && u.upazila === upazila));
      return;
    }
    try {
      const token = typeof window !== "undefined" ? window.localStorage.getItem("bb_token") : null;
      const data = await api<any>(`/users/search?bloodGroup=${encodeURIComponent(blood)}&district=${encodeURIComponent(district)}&upazila=${encodeURIComponent(upazila)}`, { token: token ?? undefined });
      setResults((data.donors ?? []).map((u: any) => ({
        id: u.id ?? String(u._id), name: u.name ?? "", email: u.email ?? "", avatar: u.avatar,
        bloodGroup: u.bloodGroup ?? "O+", district: u.district ?? "Dhaka", upazila: u.upazila ?? "Dhanmondi",
        role: "donor" as const, status: "active" as const,
      })));
    } catch { setResults([]); }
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

        <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-brand-50/60 px-5 py-4 text-[12px] text-muted">
          <Heart size={15} className="mt-0.5 shrink-0 text-brand-500" />
          <p>Donor details are shared with care. Please reach out respectfully, and always confirm arrangements directly with the donor.</p>
        </div>

        {results && (
          <div className="mt-12">
            <div className="flex items-end justify-between">
              <div><p className="section-label">Your community</p><h2 className="mt-2 text-[22px] font-semibold tracking-tight">Available donors</h2></div>
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-muted">{results.length} matches</span>
                <button onClick={() => window.print()} className="no-print inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[11px] font-bold text-brand-600 hover:bg-brand-50"><Download size={13} /> Download PDF</button>
              </div>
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
            {results.length > 0 && (
              <div id="donor-print">
                <h1 style={{ fontSize: 20, fontWeight: 700 }}>Blood Donation — Donor search results</h1>
                <p style={{ fontSize: 11, marginTop: 4 }}>{blood} · {district} · {upazila} — {results.length} matches</p>
                <table><thead><tr><th>Name</th><th>Blood group</th><th>District</th><th>Upazila</th></tr></thead>
                  <tbody>{results.map((u) => <tr key={u.id}><td>{u.name}</td><td>{u.bloodGroup}</td><td>{u.district}</td><td>{u.upazila}</td></tr>)}</tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
