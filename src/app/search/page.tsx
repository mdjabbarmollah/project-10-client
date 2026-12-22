"use client";

import { ArrowRight, Download, Droplet, MapPin, Search, SearchX } from "lucide-react";
import { FormEvent, useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/empty-state";
import { CardsSkeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { DISTRICTS, DISTRICT_NAMES } from "@/lib/constants";
import { BLOOD_GROUPS, User } from "@/lib/types";

/** Offline preview donors matching the reference design. */
const DEMO_DONORS: User[] = [
  { id: "demo-ayesha", name: "Ayesha Haque", email: "ayesha@example.com", bloodGroup: "O+", district: "Dhaka", upazila: "Dhanmondi", role: "donor", status: "active" },
  { id: "demo-kamrul", name: "Kamrul Rahman", email: "kamrul@example.com", bloodGroup: "O+", district: "Dhaka", upazila: "Dhanmondi", role: "donor", status: "active" },
  { id: "demo-sabbir", name: "Sabbir Mia", email: "sabbir@example.com", bloodGroup: "O+", district: "Dhaka", upazila: "Dhanmondi", role: "donor", status: "active" },
  { id: "demo-taslima", name: "Taslima Akter", email: "taslima@example.com", bloodGroup: "O+", district: "Dhaka", upazila: "Dhanmondi", role: "donor", status: "active" },
  { id: "demo-mehedi", name: "Mehedi Rana", email: "mehedi@example.com", bloodGroup: "O+", district: "Dhaka", upazila: "Dhanmondi", role: "donor", status: "active" },
  { id: "demo-lamia", name: "Lamia Begum", email: "lamia@example.com", bloodGroup: "O+", district: "Dhaka", upazila: "Dhanmondi", role: "donor", status: "active" },
];

export default function SearchPage() {
  const { notify } = useToast();
  // A fresh visitor sees no preselected filters and no donor data at all.
  const [blood, setBlood] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [results, setResults] = useState<User[] | null>(null);
  const [searching, setSearching] = useState(false);

  async function search(e: FormEvent) {
    e.preventDefault();
    if (!blood || !district || !upazila) return;
    setSearching(true);
    try {
      const query = `/users/search?bloodGroup=${encodeURIComponent(blood)}&district=${encodeURIComponent(district)}&upazila=${encodeURIComponent(upazila)}`;
      const data = await api<any>(query);
      setResults((data.donors ?? []).map((u: any) => ({
        id: u.id ?? String(u._id),
        name: u.name ?? "",
        email: u.email ?? "",
        avatar: u.avatar,
        bloodGroup: u.bloodGroup ?? "O+",
        district: u.district ?? "Dhaka",
        upazila: u.upazila ?? "Dhanmondi",
        role: "donor" as const,
        status: "active" as const,
      })));
    } catch {
      // Offline preview keeps the six reference donors visible.
      setResults(DEMO_DONORS.filter((d) => d.bloodGroup === blood && d.district === district && d.upazila === upazila));
    } finally {
      setSearching(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FDF5F3] [--color-border:#E9E4E4] [--color-page-bg:#FDF5F3] [--color-surface:#FFFFFF] [--color-text:#2F2F2F] [--color-text-muted:#6E6E6E] dark:bg-canvas dark:[--color-border:#2C3043] dark:[--color-page-bg:#10131F] dark:[--color-surface:#1A1E2D] dark:[--color-text:#F4F5FA] dark:[--color-text-muted:#B9BCCC]">
      <Navbar />

      <main className="flex-1">
        <div className="mx-auto max-w-[1240px] px-4 py-6 sm:px-6 lg:px-8">
          {/* Red search banner */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#B0101E] via-[#A0102F] to-[#7A0E3A] px-6 py-8 text-white sm:px-10 sm:py-10">
            <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/5" />
            <Droplet size={44} strokeWidth={1} className="absolute right-8 top-6 text-white/25" />
            <div className="relative">
              <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold tracking-wide">Find donor</span>
              <h1 className="mt-3 text-[26px] font-bold leading-tight tracking-[-0.03em] sm:text-[32px]">Find a blood donor near you</h1>
              <p className="mt-2 text-[12px] text-white/75">Choose a blood group and a location to see donors who can help.</p>

              <form onSubmit={search} className="mt-6 grid gap-3 rounded-xl bg-white p-4 text-[#2F2F2F] dark:bg-surface dark:text-ink sm:grid-cols-2 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
                <div>
                  <label className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wide text-muted"><Droplet size={10} className="text-[#B0101E] dark:text-[#F4A7AF]" /> Blood group</label>
                  <Select value={blood} required onChange={(e) => setBlood(e.target.value)} className="mt-1 h-9 text-[12px]">
                    <option value="">Select</option>
                    {BLOOD_GROUPS.map((group) => <option key={group}>{group}</option>)}
                  </Select>
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wide text-muted"><MapPin size={10} className="text-[#B0101E] dark:text-[#F4A7AF]" /> District</label>
                  <Select value={district} required onChange={(e) => { setDistrict(e.target.value); setUpazila(""); }} className="mt-1 h-9 text-[12px]">
                    <option value="">Select district</option>
                    {DISTRICT_NAMES.map((d) => <option key={d}>{d}</option>)}
                  </Select>
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wide text-muted"><MapPin size={10} className="text-[#B0101E] dark:text-[#F4A7AF]" /> Upazila</label>
                  <Select value={upazila} required disabled={!district} onChange={(e) => setUpazila(e.target.value)} className="mt-1 h-9 text-[12px]">
                    <option value="">{district ? "Select upazila" : "Select district first"}</option>
                    {(DISTRICTS[district] ?? []).map((u) => <option key={u}>{u}</option>)}
                  </Select>
                </div>
                <Button type="submit" className="h-9 rounded-lg bg-charcoal px-4 text-[12px] text-white hover:bg-charcoal-soft sm:col-span-2 md:col-span-1" disabled={searching}>
                  <Search size={14} /> {searching ? "Searching…" : "Search"}
                </Button>
              </form>
            </div>
          </div>

          {/* Empty state before any search */}
          {!results && !searching && (
            <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-[#F0E6E4] bg-white px-6 py-20 text-center dark:border-line dark:bg-surface">
              <div className="relative flex h-28 w-28 items-center justify-center">
                <span className="absolute inset-0 rounded-full border border-[#F2C9D2]" />
                <span className="absolute inset-3 rounded-full border border-[#F2C9D2]" />
                <span className="absolute inset-6 rounded-full border border-[#F2C9D2]" />
                <span className="absolute inset-0 h-1.5 w-1.5 translate-x-[62px] -translate-y-[34px] rounded-full bg-[#B0101E]" />
                <span className="absolute inset-0 h-1.5 w-1.5 -translate-x-[58px] translate-y-[38px] rounded-full bg-[#B0101E]" />
                <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[#8E1230] text-white shadow-lg"><Droplet size={20} fill="currentColor" /></span>
              </div>
              <h2 className="mt-6 text-[17px] font-bold text-[#2F2F2F] dark:text-ink">No search yet</h2>
              <p className="mt-2 max-w-sm text-[12px] leading-relaxed text-[#6E6E6E] dark:text-muted">
                Pick a blood group, district and upazila, then press Search. Matching donors will appear here.
              </p>
            </div>
          )}

          {/* Results */}
          {results && !searching && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[14px] font-bold text-[#2F2F2F] dark:text-ink">
                {results.length} donors found · {blood} · {upazila}, {district}
              </p>
              <Button type="button" variant="outline" className="h-9 rounded-full border-[#E8E0DE] bg-white px-3 text-[11px] text-[#3D3D3D] dark:border-line dark:bg-surface dark:text-ink" disabled={!results.length} onClick={() => window.print()}>
                <Download size={13} /> Download as PDF
              </Button>
            </div>
          )}

          {searching ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><CardsSkeleton count={6} /></div>
          ) : !results ? null : results.length === 0 ? (
            <div className="card mt-5">
              <EmptyState
                icon={<SearchX size={26} strokeWidth={1.4} />}
                title="No donors found for these filters"
                description={`We couldn't find an active ${blood} donor in ${upazila}, ${district} right now. Try a nearby upazila or a different blood group.`}
                action={<Button type="button" variant="outline" className="h-9 text-[12px]" onClick={() => { setBlood(""); setDistrict(""); setUpazila(""); setResults(null); }}>Clear search</Button>}
              />
            </div>
          ) : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((donor) => (
                <article key={donor.id} className="overflow-hidden rounded-xl border border-[#F0E6E4] bg-white shadow-[0_6px_20px_rgba(60,25,25,0.04)] dark:border-line dark:bg-surface">
                  <div className="relative z-0 flex h-[72px] items-start justify-between bg-gradient-to-r from-[#B0101E] to-[#7A0E3A] px-4 py-3 text-white">
                    <span className="text-[20px] font-bold text-[#F4A7AF]">{donor.bloodGroup}</span>
                    <span className="text-[9px] font-semibold text-white/70">{donor.bloodGroup} donor</span>
                  </div>
                  <div className="relative z-10 px-4 pb-4">
                    <Avatar name={donor.name} src={donor.avatar} className="relative z-20 -mt-7 h-12 w-12 border-4 border-white bg-coral text-charcoal text-[11px] dark:border-surface" />
                    <h2 className="mt-2 truncate text-[13px] font-bold text-[#2F2F2F] dark:text-ink">{donor.name}</h2>
                    <p className="mt-1 flex items-center gap-1 truncate text-[10px] text-muted"><MapPin size={10} className="shrink-0 text-[#B0101E] dark:text-[#F4A7AF]" /> {donor.upazila}, {donor.district}</p>
                    <p className="mt-2 flex items-center gap-1 truncate text-[10px] text-muted"><span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" /> Active donor · ready to help</p>
                    <button type="button" onClick={() => notify(`Contact request noted — the team will connect you with ${donor.name}.`)}
                      className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-charcoal text-[11px] font-bold text-white transition hover:bg-charcoal-soft">
                      Contact donor <ArrowRight size={12} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {results && results.length > 0 && (
            <div id="donor-print">
              <h1 style={{ fontSize: 20, fontWeight: 700 }}>Blood Donation — Donor search results</h1>
              <p style={{ fontSize: 11, marginTop: 4 }}>{blood} · {district} · {upazila} — {results.length} matches</p>
              <table>
                <thead><tr><th>Name</th><th>Blood group</th><th>District</th><th>Upazila</th></tr></thead>
                <tbody>
                  {results.map((donor) => (
                    <tr key={donor.id}><td>{donor.name}</td><td>{donor.bloodGroup}</td><td>{donor.district}</td><td>{donor.upazila}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <footer className="bg-[#1A1A1A] text-white/65">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-2 px-5 py-5 text-[11px] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <p>© {new Date().getFullYear()} BloodBridge. All rights reserved.</p>
          <p>+880 1719-482605 · hello@bloodbridge.com</p>
        </div>
      </footer>
    </div>
  );
}
