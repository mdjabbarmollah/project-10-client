import { Heart, Sparkles } from "lucide-react";
import { ReactNode } from "react";
import { Logo } from "./logo";

export function AuthShell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-2">
      <div className="flex flex-col px-5 py-7 sm:px-10 lg:px-16">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[440px]">{children}</div>
        </div>
        <p className="text-center text-[11px] text-muted">© {new Date().getFullYear()} Blood Donation · A community built on kindness.</p>
      </div>
      <div className="relative hidden overflow-hidden bg-brand-500 lg:flex lg:items-center lg:justify-center">
        <div className="absolute h-[420px] w-[420px] rounded-full bg-white/5" />
        <div className="absolute h-[300px] w-[300px] rounded-full bg-white/10" />
        <div className="relative max-w-md px-12 text-center text-white">
          <Heart size={56} strokeWidth={1} className="mx-auto mb-8 text-white/80" />
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/60">{label}</p>
          <h2 className="mt-5 font-serif text-[42px] italic leading-tight">Good things happen when we show up.</h2>
          <p className="mt-5 text-sm leading-relaxed text-white/75">One generous act can give someone a reason to hope. Join a community that cares.</p>
          <div className="mt-10 flex items-center justify-center gap-2 text-[11px] text-white/70"><Sparkles size={13} /> Give blood. Give hope.</div>
        </div>
      </div>
    </div>
  );
}
