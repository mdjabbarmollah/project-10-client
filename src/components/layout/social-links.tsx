import { Facebook, Github, Linkedin } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/tom.hanter.77/",
    icon: <Facebook size={14} />,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/mdjabbarmollah/",
    icon: <Linkedin size={14} />,
  },
  {
    // New X logo (not the old Twitter bird)
    label: "X",
    href: "https://x.com/mdjabbarmollah",
    icon: <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>,
  },
  {
    label: "GitHub",
    href: "https://github.com/mdjabbarmollah",
    icon: <Github size={14} />,
  },
];

export function SocialLinks({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noreferrer"
          aria-label={link.label}
          title={link.label}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-slate-200 ring-1 ring-white/15 transition duration-200 hover:-translate-y-0.5 hover:bg-coral hover:text-charcoal hover:ring-coral focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-coral/40"
        >
          {link.icon}
        </a>
      ))}
    </div>
  );
}
