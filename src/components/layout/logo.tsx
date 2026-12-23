import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ compact = false, inverted = false, onLight = false, className, badgeClassName }: {
  compact?: boolean;
  inverted?: boolean;
  onLight?: boolean;
  className?: string;
  badgeClassName?: string;
}) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-3", className)} aria-label="BloodBridge home">
      <span className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-soft",
        inverted ? "bg-coral" : "bg-brand-500",
        badgeClassName
      )}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill={inverted ? "#0E2E33" : "#FFFFFF"} aria-hidden="true">
          <path d="M12 2.5S5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.5 12 2.5Z" />
        </svg>
      </span>
      {!compact && (
        <span className={cn("text-[20px] font-bold tracking-[-0.04em]", inverted ? "text-white" : onLight ? "text-[#1B1F3B]" : "text-ink")}>
          Blood<span className={inverted ? "text-coral" : onLight ? "text-[#B0101E]" : "text-brand-500"}>Bridge</span>
        </span>
      )}
    </Link>
  );
}
