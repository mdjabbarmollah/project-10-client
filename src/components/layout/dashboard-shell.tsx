"use client";

import { ArrowRight, LayoutGrid, Heart, Plus, UserRound, Users, HandCoins, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { useApp } from "@/components/providers";
import { Avatar } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Logo } from "./logo";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: typeof LayoutGrid; badge?: number };

export function DashboardShell({ children, breadcrumb, title }: { children: ReactNode; breadcrumb: string; title: string }) {
  const { currentUser, requests, users, loginAs, logout, resetDemo } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close the mobile drawer whenever the route changes.
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  // Allow closing the drawer with the Escape key.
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

  const items: NavItem[] = currentUser.role === "donor"
    ? [
        { href: "/dashboard", label: "Overview", icon: LayoutGrid },
        { href: "/dashboard/my-donation-requests", label: "My requests", icon: Heart },
        { href: "/dashboard/create-donation-request", label: "Create request", icon: Plus },
        { href: "/dashboard/profile", label: "My profile", icon: UserRound },
        { href: "/dashboard/funding", label: "Funding", icon: HandCoins },
      ]
    : [
        { href: "/dashboard", label: "Overview", icon: LayoutGrid },
        { href: "/dashboard/all-blood-donation-request", label: "All requests", icon: Heart, badge: requests.filter((r) => r.status === "pending").length },
        { href: "/dashboard/create-donation-request", label: "Create request", icon: Plus },
        { href: "/dashboard/profile", label: "My profile", icon: UserRound },
        ...(currentUser.role === "admin" ? [{ href: "/dashboard/all-users", label: "All users", icon: Users }] : []),
        { href: "/dashboard/funding", label: "Funding", icon: HandCoins },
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
              <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}
                className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-semibold transition", active ? "bg-brand-50 text-brand-600" : "text-ink hover:bg-brand-50 hover:text-ink")}>
                <Icon size={16} strokeWidth={1.8} />
                <span className="flex-1">{item.label}</span>
                {item.badge ? <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-100 px-1 text-[10px] font-bold text-brand-600">{item.badge}</span> : null}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="px-4 pb-5">
        <div className="rounded-xl bg-gradient-to-br from-brand-50 to-[#FDF6F4] p-4">
          <p className="text-[13px] font-bold text-ink">Need a hand?</p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">Our team is here to help you make a difference.</p>
          <Link href="/#contact" className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-brand-600">Ask our assistant <ArrowRight size={12} /></Link>
        </div>
        <div className="mt-4 border-t border-line pt-4">
          <p className="mb-2 text-[9px] font-bold uppercase tracking-wider text-muted">Switch test role</p>
          <div className="flex gap-1.5">
            {(["donor", "volunteer", "admin"] as const).map((role) => {
              const demo = users.find((u) => u.role === role && u.email.includes("bloodbondhu.demo"));
              if (!demo) return null;
              return (
                <button key={role} onClick={() => { loginAs(demo.id); router.push("/dashboard"); }} title={`Switch to ${role}`}
                  className={`flex h-7 w-7 items-center justify-center rounded-full ring-2 transition ${currentUser.role === role ? "ring-brand-500" : "ring-transparent hover:ring-brand-200"}`}>
                  <Avatar name={demo.name} size="sm" className="h-6 w-6 text-[9px]" />
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
          <Avatar name={currentUser.name} src={currentUser.avatar} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-bold">{currentUser.name}</p>
            <p className="truncate text-[10px] capitalize text-muted">{currentUser.role} account</p>
          </div>
          <button title="Sign out" onClick={() => { logout(); router.push("/"); }} className="text-muted hover:text-brand-600"><ArrowRight size={15} /></button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[238px] md:block">{sidebar}</aside>
      {mobileOpen && <div className="fixed inset-0 z-40 bg-ink/40 md:hidden" onClick={() => setMobileOpen(false)} />}
      <aside aria-hidden={!mobileOpen} role="dialog" aria-modal={mobileOpen} aria-label="Dashboard navigation" className={cn("fixed inset-y-0 left-0 z-50 w-[250px] transition-transform md:hidden", mobileOpen ? "translate-x-0" : "-translate-x-full")}>{sidebar}</aside>

      <div className="md:pl-[238px]">
        <header className="sticky top-0 z-30 flex h-[62px] items-center justify-between border-b border-line bg-surface/95 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen((v) => !v)} aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={mobileOpen} className="flex h-9 w-9 items-center justify-center rounded-lg border border-line transition hover:bg-brand-50 md:hidden"><Menu size={17} /></button>
            <p className="text-[12px] text-muted">Workspace <span className="mx-1.5 text-muted">/</span> <span className="font-semibold text-ink">{breadcrumb}</span></p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[11px] font-semibold text-muted sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-[#5FA76C]" /> Sandbox Mode</span>
            <button onClick={() => { if (window.confirm("Reset all test data to its original state?")) { resetDemo(); router.push("/"); } }} className="hidden rounded-lg border border-line px-3 py-1.5 text-[11px] font-semibold text-muted transition hover:border-brand-300 hover:text-brand-600 lg:block">Reset test data</button>
            <ThemeToggle className="bg-brand-50" />
            <Avatar name={currentUser.name} src={currentUser.avatar} size="sm" />
          </div>
        </header>
        <main key={pathname} className="animate-fade-up px-4 pb-28 pt-8 sm:px-7 lg:px-10">
          <p className="section-label mb-3">{title}</p>
          {children}
        </main>
      </div>
    </div>
  );
}
