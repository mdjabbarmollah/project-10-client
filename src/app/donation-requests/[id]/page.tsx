"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { RequestDetailsBody } from "@/components/features/request-details";
import { PublicLayout } from "@/components/layout/public-layout";
import { useApp } from "@/components/providers";
import { EmptyState } from "@/components/ui/empty-state";

export default function RequestDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { currentUser, requests, hydrated } = useApp();
  const request = requests.find((r) => r.id === params.id);

  useEffect(() => {
    if (hydrated && !currentUser) router.push(`/login?next=/donation-requests/${params.id}`);
  }, [hydrated, currentUser, router, params.id]);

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
