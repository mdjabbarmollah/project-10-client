"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { RequestDetailsBody } from "@/components/features/request-details";
import { PublicLayout } from "@/components/layout/public-layout";
import { useApp } from "@/components/providers";
import { EmptyState } from "@/components/ui/empty-state";
import { DetailsSkeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { DonationRequest } from "@/lib/types";
import { getDemoRequest } from "../demo-data";

export default function RequestDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { currentUser, hydrated } = useApp();
  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (params.id.startsWith("demo-")) {
      setRequest(getDemoRequest(params.id));
      setLoading(false);
      return;
    }
    const token = typeof window !== "undefined" ? localStorage.getItem("bb_token") ?? undefined : undefined;
    try {
      const data = await api<any>(`/donations/${params.id}`, { token });
      const r = data.request;
      setRequest({
        ...r,
        id: r.id ?? String(r._id),
        requesterId: String(r.requesterId ?? ""),
        createdAt: r.createdAt ?? new Date().toISOString(),
      });
    } catch {
      setRequest(null);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    if (!hydrated) return;
    if (!currentUser) {
      router.replace(`/login?next=${encodeURIComponent(`/donation-requests/${params.id}`)}`);
      return;
    }
    load();
  }, [hydrated, currentUser, params.id, router, load]);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 lg:py-16">
        <Link href="/donation-requests" className="mb-7 inline-flex items-center gap-2 text-xs font-semibold text-muted transition hover:text-brand-600">
          <ArrowLeft size={14} /> Back to requests
        </Link>
        <div className="overflow-hidden rounded-[20px] border border-[#ECEFF2] bg-surface shadow-[0_18px_50px_rgba(15,43,46,0.08)] dark:border-line">
          {loading ? (
            <div className="p-6 sm:p-9">
              <DetailsSkeleton />
            </div>
          ) : request ? (
            <RequestDetailsBody
              request={request}
              showDonate
              variant="donor"
              onDonated={load}
            />
          ) : (
            <div className="p-6 sm:p-9">
              <EmptyState title="Request not found" description="This request may have been removed." />
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
