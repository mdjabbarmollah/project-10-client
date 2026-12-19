"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";

/** Icons switch via CSS `dark:` variants, so markup is identical on server and client. */
export function ThemeToggle({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle color theme"
      title="Toggle light / dark theme"
      className={cn(
        "inline-flex items-center justify-center rounded-full text-brand-500 transition hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100",
        compact ? "h-8 w-8" : "h-8 w-8",
        className
      )}
    >
      <Sun size={16} className="hidden dark:block" />
      <Moon size={16} className="block dark:hidden" />
    </button>
  );
}
