import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Logo } from "./logo";
import { SocialLinks } from "./social-links";

const columns = [
  {
    title: "Explore",
    links: [
      { label: "Donation requests", href: "/donation-requests" },
      { label: "Find a donor", href: "/search" },
      { label: "Community funding", href: "/dashboard/funding" },
    ],
  },
  {
    title: "Your account",
    links: [
      { label: "Dashboard", href: "/dashboard" },
      { label: "Become a donor", href: "/register" },
      { label: "Ask our assistant", href: "/#contact" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-[1440px] px-5 pb-8 pt-16 sm:px-8 lg:px-12">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-[230px] text-xs leading-relaxed text-muted">Good people, showing up for each other.</p>
            <SocialLinks className="mt-5" />
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <p className="mb-4 text-xs font-bold text-ink">{col.title}</p>
              <ul className="space-y-3">
                {col.links.map((l) => <li key={l.label}><Link href={l.href} className="text-xs text-muted transition hover:text-brand-600">{l.label}</Link></li>)}
              </ul>
            </div>
          ))}
          <div>
            <p className="mb-4 text-xs font-bold text-ink">Let&apos;s talk</p>
            <p className="text-xs leading-relaxed text-muted">Here for you, whenever you need.</p>
            <a href="mailto:hello@bloodbondhu.demo" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-600">hello@bloodbondhu.demo <ArrowUpRight size={12} /></a>
            <p className="mt-4 text-[11px] text-muted">Sandbox experience · Bangladesh</p>
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t border-line pt-6 text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Blood Donation. A community built on kindness.</p>
          <p>Made with care, for a good cause.</p>
        </div>
      </div>
    </footer>
  );
}
