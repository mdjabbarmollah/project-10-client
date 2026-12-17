import { Heart, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-5 text-center">
      <Heart size={44} strokeWidth={1.2} className="mb-6 text-brand-400" />
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">404 · Page not found</p>
      <h1 className="mt-4 text-[38px] font-semibold tracking-[-0.04em]">This path doesn&apos;t lead to hope.</h1>
      <p className="mt-3 max-w-sm text-sm text-muted">The page you&apos;re looking for may have moved or never existed.</p>
      <Link href="/" className="mt-8"><Button><ArrowLeft size={15} /> Back to home</Button></Link>
    </div>
  );
}
