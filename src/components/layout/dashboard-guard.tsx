"use client";

import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";
import { useApp } from "@/components/providers";

/**
 * Central guard for every /dashboard route.
 *
 * The AppProvider hydrates the session (token -> /auth/me) before any child is
 * mounted, so a page reload with a valid session keeps the user signed in.
 * Guests are only redirected once hydration has finished — never on the first
 * render — which prevents the "reload sends me to /login" flash.
 */
export function DashboardGuard({ children }: { children: ReactNode }) {
  const { hydrated, currentUser } = useApp();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (hydrated && !currentUser) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [hydrated, currentUser, router, pathname]);

  if (!hydrated || !currentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <div className="flex flex-col items-center gap-3">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-line-strong border-t-brand-500" />
          <p className="text-xs text-muted">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
