"use client";

import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useApp } from "@/components/providers";
import { Button } from "@/components/ui/button";
import type { Role } from "@/lib/types";

/** Client-side role guard used by admin / volunteer only pages. */
export function RoleGuard({ allow, children }: { allow: Role[]; children: React.ReactNode }) {
  const { currentUser } = useApp();
  if (!currentUser || !allow.includes(currentUser.role)) {
    return (
      <div className="card mx-auto mt-16 flex max-w-md flex-col items-center px-8 py-14 text-center">
        <ShieldAlert size={30} strokeWidth={1.4} className="mb-4 text-brand-400" />
        <h2 className="text-lg font-semibold">You don&apos;t have access to this page</h2>
        <p className="mt-2 text-xs text-muted">This area is reserved for {allow.join(" and ")} accounts.</p>
        <Link href="/dashboard" className="mt-6"><Button variant="outline">Back to dashboard</Button></Link>
      </div>
    );
  }
  return <>{children}</>;
}
