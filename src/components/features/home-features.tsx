"use client";

import {
  CheckCircle2,
  ClipboardCheck,
  HandHeart,
  MapPin,
  Users,
} from "lucide-react";

function DropletSignalIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9.5 4.2C7.8 6.8 5 10.1 5 13.3a4.5 4.5 0 0 0 9 0c0-3.2-2.8-6.5-4.5-9.1Z" />
      <path d="M16.5 9.2a4.8 4.8 0 0 1 0 6.2" />
      <path d="M19.2 6.8a8.2 8.2 0 0 1 0 11" />
    </svg>
  );
}

function MiniMapPreview() {
  return (
    <div className="relative overflow-hidden rounded-xl border border-[#E6E3E6] bg-[#EFF2F5] dark:border-line dark:bg-slate-800">
      {/* Subtle stylized street-map background */}
      <svg
        viewBox="0 0 260 118"
        className="block h-[116px] w-full"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <rect width="260" height="118" fill="#EFF1F4" className="dark:fill-slate-800" />
        {/* Soft park & water shapes */}
        <path d="M0 0 H82 L64 46 H0 Z" fill="#DDEEDC" className="dark:fill-emerald-950/60" />
        <path d="M188 0 H260 V54 L205 42 Z" fill="#E3EDF7" className="dark:fill-sky-950/50" />
        <path d="M182 72 H260 V118 H165 Z" fill="#E1EFE0" className="dark:fill-emerald-950/50" />
        {/* Roads */}
        <g stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" className="dark:stroke-slate-700">
          <path d="M-10 38 L270 28" />
          <path d="M-10 82 L270 66" />
          <path d="M46 -10 L74 128" />
          <path d="M136 -10 L118 128" />
          <path d="M204 -10 L218 128" />
        </g>
        <g stroke="#F8E2BC" strokeWidth="2.5" strokeLinecap="round" className="dark:stroke-amber-900/60">
          <path d="M-10 56 L270 46" />
          <path d="M92 -10 L102 128" />
        </g>
        {/* Map pin */}
        <g transform="translate(130, 12)">
          <ellipse cx="0" cy="30" rx="8" ry="3" fill="rgba(122,15,46,0.22)" />
          <path
            d="M0 0C-6.6 0-12 5.2-12 11.6C-12 20.1 0 30 0 30C0 30 12 20.1 12 11.6C12 5.2 6.6 0 0 0Z"
            fill="#C81E2B"
          />
          <circle cx="0" cy="11.2" r="4.2" fill="#FFFFFF" />
        </g>
      </svg>

      {/* Floating match status card */}
      <div className="absolute inset-x-2.5 bottom-2.5 rounded-lg border border-[#ECE8E9] bg-surface px-2.5 py-2 shadow-[0_6px_16px_rgba(27,31,59,0.08)] backdrop-blur-[2px] dark:border-line dark:bg-surface">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[10.5px] font-bold text-[#1A1517] dark:text-ink">
            Match found: B+ Donor
          </p>
          <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-[#C6EDD7] bg-[#E7F8EE] px-1.5 py-0.5 text-[9px] font-semibold text-[#15803D] dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
            <CheckCircle2 size={9} strokeWidth={2.4} />
            Active
          </span>
        </div>
        <div className="mt-1 space-y-0.5 text-[9.5px] text-[#5E6175] dark:text-muted">
          <p className="flex items-center gap-1 truncate">
            <MapPin size={9} className="shrink-0 text-[#8E1237] dark:text-rose-300" />
            2.4 km away
          </p>
          <p className="flex items-center gap-1 truncate">
            <MapPin size={9} className="shrink-0 text-[#868A98]" />
            Dhaka Medical College
          </p>
        </div>
      </div>
    </div>
  );
}

const featureCards = [
  {
    key: "matching",
    icon: <DropletSignalIcon />,
    title: "Real-Time Blood Matching",
    tag: "REAL-TIME SYNC",
    description:
      "Instantly broadcast requests to eligible donors matching specific blood groups and regional locations with live notifications.",
    preview: <MiniMapPreview />,
  },
  {
    key: "verified",
    icon: <ClipboardCheck size={20} strokeWidth={1.9} />,
    title: "Verified Emergency Requests",
    tag: "SECURED & TRANSPARENT",
    description:
      "Every donation request is verified by on-duty volunteers and medical coordinators to ensure fast, authentic patient outreach.",
    preview: (
      <div className="flex h-[116px] flex-col justify-center space-y-2 rounded-xl border border-[#ECE7E8] bg-[#FAFAFC] px-3.5 py-3 text-[11.5px] dark:border-line dark:bg-canvas">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#5E6175] dark:text-muted">Patient Photo:</span>
          <span className="font-semibold text-[#1A1517] dark:text-ink">Optional</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#5E6175] dark:text-muted">Blood Group:</span>
          <span className="font-bold text-[#8E1237] dark:text-rose-300">O-</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#5E6175] dark:text-muted">Verification:</span>
          <span className="font-semibold text-[#15803D] dark:text-emerald-300">
            Verified by Volunteer
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#5E6175] dark:text-muted">Status:</span>
          <span className="font-semibold text-[#B45309] dark:text-amber-300">
            In Progress
          </span>
        </div>
      </div>
    ),
  },
  {
    key: "funding",
    icon: <HandHeart size={20} strokeWidth={1.9} />,
    title: "Community Funding & Support",
    tag: "STRIPE INTEGRATED",
    description:
      "Contribute securely via Stripe to support patient medical costs, emergency logistics, and volunteer community efforts.",
    preview: (
      <div className="flex h-[116px] flex-col justify-between rounded-xl border border-[#ECE7E8] bg-[#FAFAFC] px-3.5 py-3 dark:border-line dark:bg-canvas">
        <div>
          <p className="text-[10.5px] text-[#5E6175] dark:text-muted">
            Total Contributions:
          </p>
          <p className="mt-0.5 text-[18px] font-bold leading-tight tracking-tight text-[#1A1517] dark:text-ink">
            10,800 tk
          </p>
        </div>
        <div className="flex items-end justify-between gap-2 border-t border-[#EAE5E6] pt-2 dark:border-line">
          <div>
            <p className="text-[10px] text-[#5E6175] dark:text-muted">Latest: Rafi A.</p>
            <p className="text-[12px] font-bold text-[#1A1517] dark:text-ink">100 tk</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#C6EDD7] bg-[#E7F8EE] px-2 py-0.5 text-[9.5px] font-semibold text-[#15803D] dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
            <CheckCircle2 size={10} strokeWidth={2.3} />
            Verified
          </span>
        </div>
      </div>
    ),
  },
  {
    key: "network",
    icon: <Users size={20} strokeWidth={1.9} />,
    title: "Volunteer & Admin Network",
    tag: "24/7 COORDINATION",
    description:
      "A centralized hub of dedicated volunteers and admins who manage, approve, and facilitate urgent blood requests round the clock.",
    preview: (
      <div className="flex h-[116px] flex-col justify-center space-y-2.5 rounded-xl border border-[#ECE7E8] bg-[#FAFAFC] px-3.5 py-3 text-[11.5px] dark:border-line dark:bg-canvas">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#5E6175] dark:text-muted">Active Volunteers:</span>
          <span className="font-bold text-[#1A1517] dark:text-ink">4</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#5E6175] dark:text-muted">Roles:</span>
          <span className="font-semibold text-[#1A1517] dark:text-ink">
            Volunteer / Admin
          </span>
        </div>
        <p className="border-t border-[#EAE5E6] pt-2 text-[11px] font-medium text-[#5E6175] dark:border-line dark:text-muted">
          Rapid Response Network
        </p>
      </div>
    ),
  },
];

export function HomeFeatures() {
  return (
    <section
      id="features"
      className="border-t border-line bg-[#F8F8FA] py-16 dark:bg-canvas sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
        {/* Centered Header */}
        <div className="mx-auto max-w-[660px] text-center">
          <span className="inline-flex items-center rounded-full bg-[#FBECEF] px-3.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#7A0F2E] dark:bg-rose-500/15 dark:text-rose-300">
            Features
          </span>
          <h2 className="mt-4 text-[30px] font-bold leading-[1.15] tracking-[-0.03em] text-[#1A1517] dark:text-ink sm:text-[36px] lg:text-[40px]">
            Features built for fast, verified rescue
          </h2>
          <p className="mx-auto mt-3.5 max-w-[580px] text-[14px] leading-[1.65] text-[#5E6175] dark:text-muted sm:text-[15px]">
            BloodBridge empowers donors, patients, and healthcare networks with
            seamless coordination and transparent support.
          </p>
        </div>

        {/* Equal height & width 4-column grid */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featureCards.map((card) => (
            <article
              key={card.key}
              className="flex h-full flex-col rounded-2xl border border-[#ECE7E8] bg-surface p-6 shadow-[0_8px_28px_rgba(27,31,59,0.04)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_38px_rgba(88,24,42,0.08)] dark:border-line"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#7A0F2E] text-white shadow-[0_6px_16px_rgba(122,15,46,0.22)]">
                {card.icon}
              </span>

              <h3 className="mt-5 text-[18px] font-bold leading-[1.28] tracking-[-0.02em] text-[#1A1517] dark:text-ink">
                {card.title}
              </h3>

              <span className="mt-2.5 inline-flex w-fit items-center rounded-full bg-[#FBECEF] px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.1em] text-[#8E1237] dark:bg-rose-500/15 dark:text-rose-300">
                {card.tag}
              </span>

              <p className="mt-3 flex-1 text-[13px] leading-[1.62] text-[#5E6175] dark:text-muted">
                {card.description}
              </p>

              <div className="mt-5">{card.preview}</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
