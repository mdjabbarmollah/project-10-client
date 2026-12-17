"use client";

import { RotateCcw } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-5 text-center">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">Something went wrong</p>
      <h1 className="mt-4 text-[32px] font-semibold tracking-tight">We hit a small bump.</h1>
      <p className="mt-3 max-w-sm text-sm text-muted">Please try again — your session and data are safe.</p>
      <Button className="mt-8" onClick={reset}><RotateCcw size={15} /> Try again</Button>
    </div>
  );
}
