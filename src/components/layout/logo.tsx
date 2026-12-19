import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5", className)} aria-label="Blood Donation home">
      {/* Brand icon from the project's Logo folder */}
      <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-canvas shadow-soft">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo/preview.jpg" alt="" className="h-full w-full scale-[1.9] object-cover" />
      </span>
      {!compact && <span className="text-[17px] font-bold tracking-[-0.04em] text-ink">Blood <span className="font-medium text-muted">Donation</span></span>}
    </Link>
  );
}
