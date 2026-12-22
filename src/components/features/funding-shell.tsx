"use client";

import { ArrowRight, HandCoins, Heart, LayoutGrid, LogOut, Menu, Search, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { useApp } from "@/components/providers";
import { Avatar } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Logo } from "@/components/layout/logo";
import { cn } from "@/lib/utils";

/** Private app shell used only by the /funding route (sidebar + top bar). */
export function FundingShell({ children }: { children: ReactNode }) {
  const { currentUser, logout } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => { setMobileOpen(false); }, [pathname]);
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMobileOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  if (!currentUser) {
    if (typeof window !== "undefined") router.replace("/login");
    return <div className="min-h-screen bg-canvas" />;
  }

  const items = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
    { href: "/donation-requests", label: "Donation Requests", icon: Heart },
    { href: "/search", label: "Search Donors", icon: Search },
    { href: "/funding", label: "Funding", icon: HandCoins },
    { href: "/dashboard/profile", label: "My Profile", icon: UserRound },
  ];

  const sidebar = (
    <div className="flex h-full flex-col border-r border-line bg-surface">
      <div className="flex h-[76px] items-center border-b border-line px-6"><Logo /></div>
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">Workspace</p>
        <nav className="space-y-1">
          {items.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-semibold transition",
                  active ? "bg-brand-50 text-brand-600" : "text-ink hover:bg-brand-50 hover:text-ink"
                )}
              >
                <Icon size={16} strokeWidth={1.8} />
                <span className="flex-1">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="px-4 pb-5">
        <div className="rounded-xl bg-gradient-to-br from-brand-50 to-accent-soft p-4">
          <p className="text-[13px] font-bold text-ink">Every gift matters</p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">Your support keeps life-saving work moving.</p>
        </div>
        <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
          <Avatar name={currentUser.name} src={currentUser.avatar} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-bold">{currentUser.name}</p>
            <p className="truncate text-[10px] capitalize text-muted">{currentUser.role} account</p>
          </div>
          <button
            title="Sign out"
            aria-label="Sign out"
            onClick={() => { logout(); router.push("/"); }}
            className="text-muted hover:text-brand-600"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[238px] md:block">{sidebar}</aside>
      {mobileOpen && <div className="fixed inset-0 z-40 bg-overlay md:hidden" onClick={() => setMobileOpen(false)} />}
      <aside
        aria-hidden={!mobileOpen}
        role="dialog"
        aria-modal={mobileOpen}
        aria-label="Funding navigation"
        className={cn("fixed inset-y-0 left-0 z-50 w-[250px] transition-transform md:hidden", mobileOpen ? "translate-x-0" : "-translate-x-full")}
      >
        {sidebar}
      </aside>

      <div className="md:pl-[238px]">
        <header className="sticky top-0 z-30 flex h-[62px] items-center justify-between border-b border-line bg-surface px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-line transition hover:bg-brand-50 md:hidden"
            >
              {mobileOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
            <p className="text-[12px] text-muted">Workspace <span className="mx-1.5 text-muted">/</span> <span className="font-semibold text-ink">Funding</span></p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle className="bg-brand-50" />
            <Link href="/dashboard" className="hidden items-center gap-1 text-[11px] font-bold text-brand-600 hover:underline sm:flex">
              Dashboard <ArrowRight size={12} />
            </Link>
            <Avatar name={currentUser.name} src={currentUser.avatar} size="sm" />
          </div>
        </header>
        <main className="animate-fade-up px-4 pb-28 pt-8 sm:px-7 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
