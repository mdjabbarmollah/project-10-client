"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** /funding is an alias for the single dashboard Funding page. */
export default function FundingRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/dashboard/funding");
  }, [router]);
  return <div className="min-h-screen bg-canvas" />;
}
