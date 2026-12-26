"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

const button = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        primary: "bg-brand-500 text-white shadow-sm hover:bg-brand-600",
        outline: "border border-line-strong bg-surface text-ink hover:border-brand-500 hover:bg-accent-soft",
        ghost: "text-muted hover:bg-accent-soft hover:text-brand-600",
        danger: "text-brand-600 hover:bg-accent-soft",
        soft: "bg-accent-soft text-brand-600 hover:bg-accent-soft",
      },
      size: {
        sm: "h-8 px-2.5 text-[11px] sm:h-9 sm:px-3 sm:text-xs",
        md: "h-10 px-4 text-[13px] sm:h-11 sm:px-5 sm:text-sm",
        lg: "h-11 px-5 text-[13px] sm:h-12 sm:px-6 sm:text-sm",
        icon: "h-8 w-8 sm:h-9 sm:w-9",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof button> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(button({ variant, size }), className)} {...props} />
  )
);
Button.displayName = "Button";
