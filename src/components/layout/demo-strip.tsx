"use client";

import { RotateCcw } from "lucide-react";
import { useApp } from "@/components/providers";

export function DemoStrip() {
  const { resetDemo } = useApp();
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-[#2B2726] px-4 py-2.5 text-center text-[11px] text-white/75">
      <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#69B87A]" /> <b className="font-bold tracking-[0.12em] text-white">INTERACTIVE CLASSROOM DEMO</b></span>
      <span className="hidden text-white/30 sm:inline">·</span>
      <span>Role-based sample accounts · Changes saved in this browser</span>
      <span className="hidden text-white/30 sm:inline">·</span>
      <button onClick={resetDemo} className="inline-flex items-center gap-1.5 text-white/80 underline-offset-2 hover:text-white hover:underline"><RotateCcw size={11} /> Reset demo data</button>
    </div>
  );
}
