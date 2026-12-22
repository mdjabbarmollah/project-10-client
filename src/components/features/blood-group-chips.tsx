"use client";

import { BLOOD_GROUPS, BloodGroup } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Full-width, hoverable blood-group selector used on the public pages. */
export function BloodGroupChips({ value, onChange, className }: {
  value: BloodGroup;
  onChange: (group: BloodGroup) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex w-full flex-wrap gap-2.5", className)}>
      {BLOOD_GROUPS.map((group) => (
        <button
          key={group}
          type="button"
          onClick={() => onChange(group)}
          aria-pressed={value === group}
          className={cn(
            "rounded-full border px-5 py-2 text-xs font-bold transition-all duration-200",
            "hover:-translate-y-0.5 hover:border-brand-500 hover:bg-brand-50 hover:text-brand-600",
            "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-50",
            value === group
              ? "border-brand-500 bg-brand-500 text-white shadow-sm"
              : "border-line-strong bg-surface text-ink"
          )}
        >
          {group}
        </button>
      ))}
    </div>
  );
}
