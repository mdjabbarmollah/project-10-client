"use client";

import { ChevronRight, HandCoins, Heart, Home, LayoutGrid, LogOut, Menu, Search, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/providers";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Logo } from "./logo";
import { cn } from "@/lib/utils";

export function Navbar() {
  const { currentUser, logout } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const profileButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);

  // Close overlays on route change.
  useEffect(() => { setMenu(false); setDropdown(false); }, [pathname]);

  useEffect(() => {
    if (!menu && !dropdown) return;

    // Outside pointerdown covers mouse and touch without blocking the clicked target.
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (dropdown && !profileRef.current?.contains(target)) setDropdown(false);
      if (menu && !mobileMenuButtonRef.current?.contains(target) && !mobileDrawerRef.current?.contains(target)) setMenu(false);
    };

    // Escape closes the menu and returns focus to the button that opened it.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (dropdown) profileButtonRef.current?.focus();
      if (menu) mobileMenuButtonRef.current?.focus();
      setMenu(false);
      setDropdown(false);
    };

    // Crossing the md breakpoint must not leave an overlay stuck open.
    const mq = window.matchMedia("(min-width: 768px)");
    const onBreakpointChange = () => { setMenu(false); setDropdown(false); };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onBreakpointChange);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onBreakpointChange);
    };
  }, [menu, dropdown]);

  function signOut() {
    logout();
    setDropdown(false);
    setMenu(false);
    router.push("/");
  }

  const navLink = (href: string, label: string) => {
    const active = pathname === href;
    return (
      <Link key={href} href={href} onClick={() => setMenu(false)}
        aria-current={active ? "page" : undefined}
        className={cn(
          "rounded-lg px-2.5 py-1.5 text-[12px] font-semibold transition-all duration-200",
          currentUser ? "nav-motion-link" : active ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/10 hover:text-white hover:shadow-[0_0_14px_rgba(255,255,255,0.12)]"
        )}>
        {label}
      </Link>
    );
  };

  const roleChip = currentUser && (
    <span className="inline-flex items-center rounded-full bg-mint px-2.5 py-1 text-[11px] font-bold capitalize text-charcoal dark:text-white">
      {currentUser.role} · {currentUser.bloodGroup}
    </span>
  );

  return (
    <header className={cn("sticky top-0 z-50 bg-[#102724] text-white shadow-[0_4px_20px_rgba(0,0,0,0.18)]", currentUser && "nav-motion-bar")}>
      <div
        aria-hidden="true"
        className={cn("pointer-events-none absolute inset-y-0 left-0 w-[46%] bg-gradient-to-r from-[#A6103B] to-[#7A0E32]", currentUser && "nav-motion-slant")}
        style={{ clipPath: "polygon(0 0, 78% 0, 100% 100%, 0 100%)" }}
      />
      <div className="relative mx-auto flex h-[64px] max-w-[1440px] items-center justify-between px-3 sm:h-[70px] sm:px-5 md:h-[74px] md:px-8 lg:px-12">
        <div className="rounded-lg bg-white px-2.5 py-1 shadow-sm sm:rounded-xl sm:px-3 sm:py-1.5"><Logo onLight badgeClassName={currentUser ? "nav-motion-logo" : undefined} /></div>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-5 md:flex lg:gap-7">
          {currentUser ? (
            <>
              {navLink("/donation-requests", "Donation Requests")}
              {navLink("/search", "Find Donor")}
              {navLink("/dashboard/funding", "Funding")}
            </>
          ) : (
            <>
              {navLink("/", "Home")}
              {navLink("/donation-requests", "Donation Requests")}
            </>
          )}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle className={cn("text-white/80 hover:bg-white/10 hover:text-white", currentUser && "nav-motion-theme")} />

          {currentUser ? (
            <div className="relative" ref={profileRef}>
              <button
                ref={profileButtonRef}
                onClick={() => { setDropdown((v) => !v); setMenu(false); }}
                aria-expanded={dropdown}
                aria-haspopup="menu"
                aria-label="Open account menu"
                className="nav-motion-account flex items-center gap-1.5 rounded-full bg-white/5 p-1 pr-2 ring-1 ring-white/25 transition hover:ring-white/60"
              >
                <span className="relative inline-flex">
                  <Avatar name={currentUser.name} src={currentUser.avatar} size="sm" className="bg-[#9C163D] text-white ring-1 ring-white/25" />
                  <span className="nav-motion-online" aria-hidden="true" />
                </span>
                <ChevronRight size={14} className={cn("text-white/80 transition-transform", dropdown && "rotate-90")} />
              </button>

              {dropdown && (
                <div role="menu" className="animate-pop absolute right-0 top-14 w-[320px] rounded-2xl border border-line bg-surface p-3 text-ink shadow-pop">
                  <div className="flex items-center gap-3 border-b border-line px-2 pb-4">
                    <Avatar name={currentUser.name} src={currentUser.avatar} size="lg" className="bg-[#9C163D] text-white" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink">{currentUser.name}</p>
                      <p className="truncate text-[11px] text-muted">{currentUser.email}</p>
                      <div className="mt-1.5">{roleChip}</div>
                    </div>
                  </div>
                  <Link href="/dashboard" onClick={() => setDropdown(false)} role="menuitem"
                    className="mt-2 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-charcoal transition hover:bg-mint dark:text-white">
                    <LayoutGrid size={17} /> Dashboard
                  </Link>
                  <Link href="/dashboard/profile" onClick={() => setDropdown(false)} role="menuitem"
                    className="mt-1 flex items-center gap-3 rounded-xl bg-mint px-3 py-3 text-sm font-semibold text-charcoal transition hover:brightness-95 dark:text-white">
                    <UserRound size={17} /> My Profile
                  </Link>
                  <button onClick={signOut} role="menuitem"
                    className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-charcoal transition hover:bg-mint dark:text-white">
                    <LogOut size={17} className="text-coral" /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/register">
                <Button className="h-9 rounded-lg bg-coral px-4 text-charcoal shadow-none hover:bg-coral-hover md:h-10 md:rounded-xl md:px-5">Register Now</Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" className="h-9 rounded-lg border-white/40 bg-transparent px-4 text-white hover:border-coral hover:bg-white/10 hover:text-white md:h-10 md:rounded-xl md:px-5">Login</Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-1 sm:gap-1.5 md:hidden">
          <ThemeToggle className="text-white/80 hover:bg-white/10 hover:text-white" />
          <button
            ref={mobileMenuButtonRef}
            onClick={() => { setMenu((v) => !v); setDropdown(false); }}
            aria-label={menu ? "Close menu" : "Open menu"}
            aria-expanded={menu}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20 sm:h-10 sm:w-10 sm:rounded-xl"
          >
            {menu ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {menu && (
        <div ref={mobileDrawerRef} className="animate-fade-up border-t border-white/10 bg-charcoal px-5 pb-8 pt-5 md:hidden">
          {currentUser ? (
            <>
              <div className="flex flex-wrap items-center gap-3 border-b border-white/10 pb-5">
                <Avatar name={currentUser.name} src={currentUser.avatar} size="lg" className="bg-[#9C163D] text-white" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-bold text-white">{currentUser.name}</p>
                  <p className="truncate text-[12px] text-white/60">{currentUser.email}</p>
                </div>
                {roleChip}
              </div>
              <nav className="mt-4 flex flex-col gap-1.5">
                {[
                  { href: "/donation-requests", label: "Donation Requests", icon: Heart },
                  { href: "/search", label: "Find Donor", icon: Search },
                  { href: "/dashboard/funding", label: "Funding", icon: HandCoins },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link key={item.href} href={item.href} onClick={() => setMenu(false)}
                      className={cn("flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-semibold transition",
                        active ? "bg-charcoal-soft text-white" : "text-white/85 hover:bg-white/10")}>
                      <span className="flex items-center gap-3"><Icon size={17} className="text-coral" /> {item.label}</span>
                      <ChevronRight size={15} className="text-white/50" />
                    </Link>
                  );
                })}
              </nav>
              <div className="my-4 border-t border-white/10" />
              <Link href="/dashboard" onClick={() => setMenu(false)} className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-white/85 hover:bg-white/10">
                <LayoutGrid size={17} className="text-coral" /> Dashboard
              </Link>
              <Link href="/dashboard/profile" onClick={() => setMenu(false)} className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-white/85 hover:bg-white/10">
                <UserRound size={17} className="text-coral" /> My Profile
              </Link>
              <button onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-coral hover:bg-white/10">
                <LogOut size={17} /> Logout
              </button>
            </>
          ) : (
            <>
              <nav className="flex flex-col gap-1.5">
                {[
                  { href: "/", label: "Home", icon: Home },
                  { href: "/donation-requests", label: "Donation Requests", icon: Heart },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link key={item.href} href={item.href} onClick={() => setMenu(false)}
                      className={cn("flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-semibold transition",
                        active ? "bg-charcoal-soft text-white" : "text-white/85 hover:bg-white/10")}>
                      <span className="flex items-center gap-3"><Icon size={17} className="text-coral" /> {item.label}</span>
                      <ChevronRight size={15} className="text-white/50" />
                    </Link>
                  );
                })}
              </nav>
              <div className="mt-5 flex flex-col gap-3">
                <Link href="/register" onClick={() => setMenu(false)}>
                  <Button className="h-11 w-full rounded-xl bg-coral text-charcoal hover:bg-coral-hover sm:h-12">Register Now</Button>
                </Link>
                <Link href="/login" onClick={() => setMenu(false)}>
                  <Button variant="outline" className="h-11 w-full rounded-xl border-white/40 bg-transparent text-white hover:border-coral hover:bg-white/10 hover:text-white sm:h-12">Login</Button>
                </Link>
              </div>
            </>
          )}
        </div>
      )}
    </header>
  );
}
