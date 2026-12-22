"use client";

import {
  ArrowLeft,
  ArrowRight,
  Droplet,
  Home,
  LayoutGrid,
  LockKeyhole,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  ReceiptText,
  UserRound,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { useApp } from "@/components/providers";
import { Avatar } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Logo } from "./logo";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: typeof Home; filled?: boolean };

const common: NavItem[] = [
  { href: "/", label: "Home", icon: Home, filled: true },
  { href: "/dashboard", label: "Overview", icon: LayoutGrid, filled: true },
];

const myRequests: NavItem = { href: "/dashboard/my-donation-requests", label: "My requests", icon: Droplet, filled: true };
const createRequest: NavItem = { href: "/dashboard/create-donation-request", label: "Create request", icon: LockKeyhole, filled: true };
const profile: NavItem = { href: "/dashboard/profile", label: "My profile", icon: UserRound, filled: true };
const funding: NavItem = { href: "/dashboard/funding", label: "Funding", icon: ReceiptText };

const byRole: Record<string, NavItem[]> = {
  donor: [
    myRequests,
    createRequest,
    profile,
    funding,
  ],
  volunteer: [
    myRequests,
    createRequest,
    { href: "/dashboard/all-blood-donation-request", label: "All blood requests", icon: LayoutGrid, filled: true },
    profile,
    funding,
  ],
  admin: [
    myRequests,
    createRequest,
    { href: "/dashboard/all-users", label: "All users", icon: Users, filled: true },
    { href: "/dashboard/all-blood-donation-request", label: "All blood requests", icon: LayoutGrid, filled: true },
    profile,
    funding,
  ],
};

const workspaceLabel: Record<string, string> = {
  donor: "Donor workspace",
  volunteer: "Volunteer workspace",
  admin: "Admin workspace",
};

export function DashboardShell({ children, breadcrumb, title }: { children: ReactNode; breadcrumb: string; title: string }) {
  const { currentUser, logout } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMobileOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  if (!currentUser) return null;
  const user = currentUser;
  const items = [...common, ...(byRole[user.role] ?? byRole.donor)];

  function signOut() {
    logout();
    setMobileOpen(false);
    router.push("/");
  }

  function Sidebar({ mode }: { mode: "desktop" | "mobile" }) {
    const compact = mode === "desktop" && collapsed;
    return (
      <div className="flex h-full flex-col overflow-hidden bg-gradient-to-b from-[#A6103B] via-[#861033] to-[#570926] text-white">
        <div className={cn("flex shrink-0 items-center border-b border-white/10 bg-white py-4", compact ? "justify-center px-2" : "justify-between px-5")}>
          <Logo compact={compact} onLight />
          {!compact && (
            <button
              onClick={() => mode === "mobile" ? setMobileOpen(false) : setCollapsed(true)}
              aria-label={mode === "mobile" ? "Close navigation menu" : "Hide sidebar"}
              title={mode === "mobile" ? "Close menu" : "Hide sidebar"}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#8A1036] transition hover:bg-brand-50"
            >
              <PanelLeftClose size={16} />
            </button>
          )}
        </div>

        <div className={cn("relative flex-1 overflow-y-auto py-6", compact ? "px-2" : "px-3")}>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/10 to-transparent" aria-hidden="true" />
          {!compact && (
            <p className="relative mb-4 px-3 text-[9px] font-bold uppercase tracking-[0.2em] text-white/60">
              {workspaceLabel[user.role] ?? "Donor workspace"}
            </p>
          )}
          <nav className="relative space-y-1" aria-label="Dashboard navigation">
            {items.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={compact ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "group flex items-center rounded-xl text-[12px] font-semibold transition-colors",
                    compact ? "justify-center px-2 py-3" : "gap-3 px-3 py-2.5",
                    active
                      ? "bg-[#0F201E] text-white"
                      : "text-white/85 hover:bg-[#0F201E] hover:text-white"
                  )}
                >
                  <span className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors",
                    active
                      ? "border-white/50 bg-white/10 text-white"
                      : "border-white/30 text-white/80 group-hover:border-white/50 group-hover:bg-white/10 group-hover:text-white"
                  )}>
                    <Icon
                      size={12}
                      strokeWidth={item.filled ? 0 : 1.8}
                      fill={item.filled ? "currentColor" : "none"}
                    />
                  </span>
                  {!compact && <span className="flex-1">{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className={cn("shrink-0 space-y-3 pb-4", compact ? "px-2" : "px-3")}>
          <div className="rounded-xl border border-white/15 bg-white/10 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#B0101E]">
                <Plus size={14} strokeWidth={2.5} />
              </span>
              <span className="inline-flex items-center rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-bold">
                <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-emerald-400" /> Online
              </span>
            </div>
            {!compact && (
              <>
                <p className="mt-2 text-[11px] font-bold">Meet BloodBridge AI</p>
                <p className="mt-0.5 text-[10px] leading-snug text-white/70">Click on any topic: requests, payments and donations.</p>
              </>
            )}
            <button
              type="button"
              title="Start a chat"
              onClick={() => { setMobileOpen(false); window.dispatchEvent(new Event("bloodbridge:open-chat")); }}
              className="mt-2.5 flex h-8 w-full items-center justify-center gap-2 rounded-md bg-white text-[10px] font-bold text-[#8A1036] transition hover:bg-white/90 active:scale-[0.98]"
            >
              {compact ? <Plus size={14} strokeWidth={2.5} /> : <>Start a chat <ArrowRight size={12} /></>}
            </button>
          </div>

          <div className={cn("flex items-center border-t border-white/15 pt-3", compact ? "justify-center" : "gap-2.5")}>
            <Avatar name={user.name} size="sm" className="bg-white/15 text-white ring-1 ring-white/30" />
            {!compact && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-bold">{user.name}</p>
                <p className="truncate text-[10px] capitalize text-white/60">{user.role} Account</p>
              </div>
            )}
            <button onClick={signOut} aria-label="Sign out" title="Sign out" className="flex h-7 w-7 items-center justify-center rounded-full border border-white/30 text-white/70 transition hover:bg-white/10 hover:text-white">
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#FDF9F8] dark:bg-canvas">
      <aside className={cn("fixed inset-y-0 left-0 z-40 hidden transition-[width] duration-200 md:block", collapsed ? "w-[76px]" : "w-[248px]")}>
        <Sidebar mode="desktop" />
      </aside>

      {mobileOpen && <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setMobileOpen(false)} />}
      <aside
        aria-hidden={!mobileOpen}
        role="dialog"
        aria-modal={mobileOpen}
        aria-label="Dashboard navigation"
        className={cn("fixed inset-y-0 left-0 z-50 w-[260px] transition-transform duration-200 md:hidden", mobileOpen ? "translate-x-0" : "-translate-x-full")}
      >
        <Sidebar mode="mobile" />
      </aside>

      <div className={cn("flex min-w-0 flex-1 flex-col transition-[padding] duration-200", collapsed ? "md:pl-[76px]" : "md:pl-[248px]")}>
        <div className="flex items-center gap-3 px-4 pb-1 pt-5 sm:px-7 lg:px-10">
          {collapsed && (
            <button
              onClick={() => setCollapsed(false)}
              aria-label="Show sidebar"
              title="Show sidebar"
              className="hidden h-9 w-9 items-center justify-center rounded-lg border border-line bg-white text-ink transition hover:bg-brand-50 dark:bg-surface dark:hover:bg-accent-soft md:flex"
            >
              <PanelLeftOpen size={17} />
            </button>
          )}
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-white text-ink dark:bg-surface md:hidden"
          >
            <Menu size={17} />
          </button>
          <button onClick={() => router.back()} aria-label="Back" className="hidden h-9 w-9 items-center justify-center rounded-lg border border-line bg-white text-ink transition hover:bg-brand-50 dark:bg-surface dark:hover:bg-accent-soft md:flex">
            <ArrowLeft size={16} />
          </button>
          <p className="min-w-0 truncate text-[12px] text-muted">Workspace <span className="mx-1.5">/</span> <span className="font-semibold text-ink">{breadcrumb}</span></p>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <Link href="/dashboard/profile" aria-label="My profile"><Avatar name={user.name} src={user.avatar} size="sm" /></Link>
          </div>
          {mobileOpen && (
            <button onClick={() => setMobileOpen(false)} aria-label="Close navigation menu" className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-white dark:bg-surface md:hidden">
              <X size={17} />
            </button>
          )}
        </div>

        <main className="animate-fade-up min-w-0 flex-1 px-4 pb-28 pt-4 sm:px-7 sm:pb-20 lg:px-10">
          {title && <p className="section-label mb-3">{title}</p>}
          {children}
        </main>
      </div>
    </div>
  );
}
