"use client";

import { ArrowRight, Clock, MapPin, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PublicLayout } from "@/components/layout/public-layout";
import { RequestDetailsModal } from "@/components/features/request-details";
import { useApp } from "@/components/providers";
import { BloodBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { DonationRequest } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { api } from "@/lib/api";

const USE_DEMO = process.env.NEXT_PUBLIC_USE_DEMO !== "false";

export default function DonationRequestsPage() {
  const { requests, currentUser } = useApp();
  const [selected, setSelected] = useState<DonationRequest | null>(null);
  const [publicRequests, setPublicRequests] = useState<DonationRequest[] | null>(null);

  useEffect(() => {
    if (USE_DEMO) return;
    api<any>("/donations/public")
      .then((data) => setPublicRequests((data.requests ?? []).map((r: any) => ({ ...r, id: r.id ?? String(r._id), requesterId: String(r.requesterId ?? "") }))))
      .catch(() => setPublicRequests([]));
  }, []);

  const source = USE_DEMO ? requests : publicRequests ?? [];
  const pending = source.filter((r) => r.status === "pending");

  return (
    <PublicLayout>
      <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="section-label">Community requests</p>
            <h1 className="page-title mt-4">Every drop counts.</h1>
            <p className="page-subtitle">Find someone nearby who needs a helping hand.</p>
          </div>
          <Link href={currentUser ? "/dashboard/create-donation-request" : "/register"}>
            <Button><Plus size={15} /> Create a request</Button>
          </Link>
        </div>

        {pending.length === 0 ? (
          <div className="card mt-10"><EmptyState title="No requests right now" description="When someone needs blood, their request will appear here." /></div>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pending.map((r) => (
              <div key={r.id} className="card flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-pop">
                <div className="h-36 w-full overflow-hidden bg-canvas">
                  {r.patientImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.patientImage} alt={`Patient ${r.recipientName}`} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center px-6 text-center text-[11px] text-muted">Photo or location is unavailable</div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between">
                    <BloodBadge group={r.bloodGroup} />
                    <span className="chip bg-brand-50 text-brand-600"><span className="mr-1 h-1.5 w-1.5 rounded-full bg-brand-500" /> Donor needed</span>
                  </div>
                  <h2 className="mt-5 text-[19px] font-semibold tracking-tight">{r.recipientName}</h2>
                  <p className="mt-1 text-[12px] text-muted">{r.hospitalName}</p>
                  <div className="mt-5 space-y-2 border-t border-line pt-4 text-[12px] text-muted">
                    <p className="flex items-center gap-2"><MapPin size={13} className="text-brand-400" /> {[r.recipientUpazila, r.recipientDistrict].filter(Boolean).join(", ") || "Photo or location is unavailable"}</p>
                    <p className="flex items-center gap-2"><Clock size={13} className="text-brand-400" /> {formatDate(r.donationDate)} · {r.donationTime}</p>
                  </div>
                  <button onClick={() => setSelected(r)} className="mt-5 flex w-full items-center justify-between rounded-lg border border-line px-4 py-3 text-[12px] font-bold text-ink transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600">
                    View request <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <RequestDetailsModal
        request={selected}
        open={!!selected}
        onClose={() => setSelected(null)}
        onDonated={(id) => setPublicRequests((prev) => prev ? prev.filter((r) => r.id !== id) : prev)}
      />
    </PublicLayout>
  );
}
