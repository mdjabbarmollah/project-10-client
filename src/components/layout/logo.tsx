import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5", className)} aria-label="BloodBondhu home">
      <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-brand-500 text-[15px] font-extrabold tracking-tight text-white shadow-sm">b+</span>
      {!compact && <span className="text-[17px] font-bold tracking-[-0.04em] text-ink">blood<span className="font-medium text-muted">bondhu</span></span>}
    </Link>
  );
}
