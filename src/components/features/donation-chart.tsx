"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useState } from "react";
import { DonationRequest } from "@/lib/types";
import { cn } from "@/lib/utils";

type Range = "daily" | "weekly" | "monthly";

function buildData(requests: DonationRequest[], range: Range) {
  const buckets: Record<string, number> = {};
  const now = new Date();
  if (range === "daily") {
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now); d.setDate(d.getDate() - i);
      buckets[d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })] = 0;
    }
    requests.forEach((r) => { const k = new Date(r.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }); if (k in buckets) buckets[k]++; });
  } else if (range === "weekly") {
    for (let i = 3; i >= 0; i--) {
      const d = new Date(now); d.setDate(d.getDate() - i * 7);
      buckets[`Week ${4 - i}`] = 0;
    }
    requests.forEach((r) => {
      const diff = Math.floor((now.getTime() - new Date(r.createdAt).getTime()) / (7 * 86400000));
      const key = `Week ${4 - Math.min(3, Math.max(0, diff))}`;
      if (key in buckets) buckets[key]++;
    });
  } else {
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now); d.setMonth(d.getMonth() - i);
      buckets[d.toLocaleDateString("en-GB", { month: "short" })] = 0;
    }
    requests.forEach((r) => { const k = new Date(r.createdAt).toLocaleDateString("en-GB", { month: "short" }); if (k in buckets) buckets[k]++; });
  }
  return Object.entries(buckets).map(([label, count]) => ({ label, requests: count }));
}

export function DonationChart({ requests }: { requests: DonationRequest[] }) {
  const [range, setRange] = useState<Range>("daily");
  const data = buildData(requests, range);

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-[10px] font-bold uppercase tracking-wider text-muted">Data visualization</p><h3 className="mt-1 text-[17px] font-semibold tracking-tight">Donation requests</h3></div>
        <div className="flex rounded-lg border border-line p-1">
          {(["daily", "weekly", "monthly"] as Range[]).map((r) => (
            <button key={r} onClick={() => setRange(r)} className={cn("rounded-md px-3 py-1.5 text-[11px] font-semibold capitalize transition", range === r ? "bg-brand-50 text-brand-600" : "text-muted hover:text-ink")}>{r}</button>
          ))}
        </div>
      </div>
      <div className="mt-6 h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--color-border)" />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: "var(--color-text-muted)" }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "var(--color-text-muted)" }} axisLine={false} tickLine={false} />
            <Tooltip cursor={{ fill: "var(--color-accent-soft)" }} contentStyle={{ borderRadius: 10, border: "1px solid var(--color-border)", fontSize: 12 }} />
            <Bar dataKey="requests" fill="var(--color-primary)" radius={[6, 6, 0, 0]} maxBarSize={34} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
