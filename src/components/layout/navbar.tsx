"use client";

import { ArrowUpRight, ChevronDown, LogOut, Menu, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/components/providers";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Logo } from "./logo";
import { cn } from "@/lib/utils";

const links = [
  { href: "/donation-requests", label: "Donation requests" },
  { href: "/search", label: "Find a donor" },
];

export function Navbar() {
  const { currentUser, logout } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [dropdown, setDropdown] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-[#FDFBFA]/95 backdrop-blur">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Logo />

        <nav className="hidden items-center gap-9 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={cn("text-[13px] font-semibold transition hover:text-brand-600", pathname === l.href ? "text-brand-600" : "text-ink")}>
              {l.label}
            </Link>
          ))}
          {currentUser && (
            <Link href="/dashboard/funding" className={cn("text-[13px] font-semibold transition hover:text-brand-600", pathname === "/dashboard/funding" ? "text-brand-600" : "text-ink")}>
              Funding
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          {currentUser ? (
            <>
              <Link href="/dashboard" className="flex items-center gap-1 text-[13px] font-bold text-ink hover:text-brand-600">
                Dashboard <ArrowUpRight size={14} />
              </Link>
              <div className="relative">
                <button onClick={() => setDropdown((v) => !v)} className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition hover:bg-brand-50">
                  <Avatar name={currentUser.name} src={currentUser.avatar} size="sm" />
                  <span className="text-[13px] font-semibold">{currentUser.name.split(" ")[0]}</span>
                  <ChevronDown size={14} className="text-muted" />
                </button>
                {dropdown && (
                  <div className="animate-pop absolute right-0 top-12 w-56 rounded-xl border border-line bg-surface p-2 shadow-pop">
                    <div className="border-b border-line px-3 py-2">
                      <p className="truncate text-sm font-semibold">{currentUser.name}</p>
                      <p className="truncate text-[11px] text-muted">{currentUser.email}</p>
                    </div>
                    <Link href="/dashboard" onClick={() => setDropdown(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-brand-50"><UserRound size={15} /> Dashboard</Link>
                    <Link href="/dashboard/profile" onClick={() => setDropdown(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-brand-50">My profile</Link>
                    <button onClick={() => { logout(); setDropdown(false); router.push("/"); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-brand-600 hover:bg-brand-50"><LogOut size={15} /> Sign out</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="px-2 text-[13px] font-semibold text-ink hover:text-brand-600">Sign in</Link>
              <Link href="/register"><Button size="sm" className="h-10 px-5">Join as a donor <ArrowUpRight size={14} /></Button></Link>
            </>
          )}
        </div>

        <button className="flex h-10 w-10 items-center justify-center rounded-lg border border-line md:hidden" onClick={() => setMenu((v) => !v)} aria-label="Toggle menu">
          {menu ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {menu && (
        <div className="animate-fade-up border-t border-line bg-surface px-5 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((l) => <Link key={l.href} href={l.href} onClick={() => setMenu(false)} className="rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-brand-50">{l.label}</Link>)}
            {currentUser ? (
              <>
                <Link href="/dashboard" onClick={() => setMenu(false)} className="rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-brand-50">Dashboard</Link>
                <Link href="/dashboard/funding" onClick={() => setMenu(false)} className="rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-brand-50">Funding</Link>
                <button onClick={() => { logout(); setMenu(false); router.push("/"); }} className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-brand-600">Sign out</button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMenu(false)} className="rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-brand-50">Sign in</Link>
                <Link href="/register" onClick={() => setMenu(false)} className="mt-1 block"><Button className="w-full">Join as a donor</Button></Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
