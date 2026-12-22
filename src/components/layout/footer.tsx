import Link from "next/link";
import { Logo } from "./logo";
import { SocialLinks } from "./social-links";

const explore = [
  { label: "Donation Requests", href: "/donation-requests" },
  { label: "Search Donors", href: "/search" },
  { label: "Funding", href: "/funding" },
];

const account = [
  { label: "Login", href: "/login" },
  { label: "Register", href: "/register" },
  { label: "Dashboard", href: "/dashboard" },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-charcoal text-slate-300">
      {/* Top diagonal crimson accent wedge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-r from-[#B81D4D] via-[#8E1230] to-[#5B0B24] sm:h-10"
        style={{ clipPath: "polygon(0 0, 100% 0, 100% 18%, 0 100%)" }}
      />

      <div className="relative mx-auto max-w-[1440px] px-5 pb-28 pt-16 sm:px-8 sm:pb-16 sm:pt-20 lg:px-12">
        <div className="grid gap-10 md:grid-cols-[1.7fr_1fr_1fr_1.2fr]">
          <div>
            <Logo inverted />
            <p className="mt-5 max-w-[280px] text-xs leading-relaxed text-slate-300/75">
              Connecting blood donors with the people who need them, across every district of Bangladesh.
            </p>
            <SocialLinks className="mt-6" />
          </div>

          <div>
            <p className="mb-4 text-xs font-bold text-white">Explore</p>
            <ul className="space-y-3">
              {explore.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-xs text-slate-300/75 transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-4 text-xs font-bold text-white">Account</p>
            <ul className="space-y-3">
              {account.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-xs text-slate-300/75 transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-4 text-xs font-bold text-white">Reach us</p>
            <a
              href="tel:+8801719482605"
              className="block text-xs font-bold text-white transition hover:text-coral"
            >
              +880 1719-482605
            </a>
            <a
              href="mailto:hello@bloodbridge.com"
              className="mt-2.5 block text-xs text-slate-300/75 transition hover:text-white"
            >
              hello@bloodbridge.com
            </a>
            <p className="mt-2.5 text-xs text-slate-300/75">Dhaka, Bangladesh</p>
          </div>
        </div>

        <div className="mt-14 border-t border-white/10 pt-6">
          <div className="flex flex-col gap-2 rounded-xl bg-gradient-to-r from-[#5B0B24] via-[#8E1230] to-[#B81D4D] px-6 py-4 text-[11px] text-white/90 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} BloodBridge. A community built on kindness.</p>
            <p className="text-white/85">Made with care, for a good cause.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
