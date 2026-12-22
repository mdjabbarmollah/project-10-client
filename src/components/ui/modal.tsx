"use client";

import { X } from "lucide-react";
import { ReactNode, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/** Only the topmost open modal reacts to Escape, so nested dialogs close one at a time. */
const openStack: symbol[] = [];

export function Modal({ open, onClose, children, className, labelledBy, hideClose = false }: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  labelledBy?: string;
  hideClose?: boolean;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const id = Symbol("modal");
    openStack.push(id);
    if (openStack.length === 1) document.body.style.overflow = "hidden";
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => {
      const target = dialogRef.current?.querySelector<HTMLElement>(
        "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"
      ) ?? dialogRef.current;
      target?.focus();
    }, 0);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && openStack[openStack.length - 1] === id) {
        e.preventDefault();
        onCloseRef.current();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKey);
      const index = openStack.indexOf(id);
      if (index !== -1) openStack.splice(index, 1);
      if (openStack.length === 0) document.body.style.overflow = "";
      previouslyFocused?.focus?.();
    };
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-overlay p-4 backdrop-blur-[2px]" onMouseDown={() => onCloseRef.current()}>
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={cn("animate-pop relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-surface p-7 shadow-pop outline-none", className)}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {!hideClose && (
          <button onClick={() => onCloseRef.current()} aria-label="Close" className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-muted transition hover:bg-brand-50 hover:text-brand-600">
            <X size={15} />
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
