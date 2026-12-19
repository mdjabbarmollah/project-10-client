"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { RequestDetailsBody } from "@/components/features/request-details";
import { PublicLayout } from "@/components/layout/public-layout";
import { useApp } from "@/components/providers";
import { EmptyState } from "@/components/ui/empty-state";
import { api } from "@/lib/api";
import { DonationRequest } from "@/lib/types";

const USE_DEMO = process.env.NEXT_PUBLIC_USE_DEMO !== "false";

export default function RequestDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { currentUser, requests, hydrated } = useApp();
  const [remote, setRemote] = useState<DonationRequest | null>(null);
  const request = USE_DEMO
    ? requests.find((r) => r.id === params.id) ?? null
    : remote;

  useEffect(() => {
    if (hydrated && !currentUser) router.push(`/login?next=/donation-requests/${params.id}`);
  }, [hydrated, currentUser, router, params.id]);

  useEffect(() => {
    if (USE_DEMO || !hydrated || !currentUser) return;
    const token = localStorage.getItem("bb_token") ?? undefined;
    api<any>(`/donations/${params.id}`, { token })
      .then((d) => setRemote({ ...d.request, id: d.request.id ?? String(d.request._id), requesterId: String(d.request.requesterId ?? "") }))
      .catch(() => setRemote(null));
  }, [hydrated, currentUser, params.id]);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 lg:py-16">
        <Link href="/donation-requests" className="mb-7 inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-brand-600"><ArrowLeft size={14} /> Back to requests</Link>
        <div className="card p-7 sm:p-10">
          {request ? <RequestDetailsBody request={request} showDonate /> : <EmptyState title="Request not found" description="This request may have been removed." />}
        </div>
      </div>
    </PublicLayout>
  );
}
