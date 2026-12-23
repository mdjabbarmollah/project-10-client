"use client";

import { ArrowRight, Heart, HeartPulse, Mail, MessageCircle, Phone, Plus, Send } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { HomeFeatures } from "@/components/features/home-features";
import { PublicLayout } from "@/components/layout/public-layout";
import { useApp } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const DONOR_AVATARS = [
  { initials: "AR", className: "bg-[#1E3A37] text-white" },
  { initials: "AH", className: "bg-[#9C163D] text-white" },
  { initials: "NJ", className: "bg-[#E8CBA3] text-[#3D3D3D]" },
];

function HeroCurve({ mobile = false }: { mobile?: boolean }) {
  return (
    <svg
      viewBox={mobile ? "0 0 400 300" : "0 0 1000 620"}
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_18px_28px_rgba(90,10,40,0.18)]"
    >
      <defs>
        <linearGradient id={mobile ? "heroCurveMobile" : "heroCurveDesktop"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#C2185B" />
          <stop offset="52%" stopColor="#981646" />
          <stop offset="100%" stopColor="#6C0C2C" />
        </linearGradient>
      </defs>
      {mobile ? (
        <path
          d="M0 0 H108 C214 78 292 220 302 286 C305 297 294 302 281 294 C220 264 170 268 128 280 C68 295 30 298 0 300 Z"
          fill={`url(#heroCurveMobile)`}
        />
      ) : (
        <path
          d="M0 0 H200 C300 130 420 330 520 560 C526 578 514 588 494 578 C400 536 330 540 260 566 C170 598 80 612 0 616 Z"
          fill={`url(#heroCurveDesktop)`}
        />
      )}
    </svg>
  );
}

const HERO_DROPS = [
  { className: "hero-motion-drop--1", size: [26, 30], opacity: 0.55 },
  { className: "hero-motion-drop--2", size: [18, 22], opacity: 0.5 },
  { className: "hero-motion-drop--3", size: [22, 26], opacity: 0.45 },
];

function HeroContent() {
  return (
    <div>
      <div className="hero-motion-pill inline-flex items-center gap-2 rounded-full bg-mint px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal dark:text-white sm:text-[11px]">
        <span className="hero-motion-pill-dot h-1.5 w-1.5 rounded-full bg-coral" /> Blood donation, made simple
      </div>
      <h1 className="mt-7 text-[38px] font-bold leading-[1.06] tracking-[-0.04em] text-[#38383B] dark:text-ink sm:text-[52px] lg:text-[62px]">
        <span className="hero-motion-line hero-motion-line--1"><span className="hero-motion-line-inner">Save Life</span></span>
        <span className="hero-motion-line hero-motion-line--2"><span className="hero-motion-line-inner text-dark-red dark:text-[#F4A7AF]">Donate Blood</span></span>
      </h1>
      <p className="hero-motion-lead mt-6 max-w-[520px] text-[14px] leading-[1.7] text-[#5E6175] dark:text-muted sm:text-[15px]">
        Every drop you give is a chance at another tomorrow. Find a donor near you or post a request and let the community step up.
      </p>
      <div className="hero-motion-cta mt-8 flex flex-wrap items-center gap-3">
        <Link href="/register">
          <Button size="lg" className="hero-motion-primary h-12 rounded-full bg-charcoal px-7 text-white shadow-lg hover:bg-charcoal-soft">Join as a donor <ArrowRight size={16} className="hero-motion-arrow" /></Button>
        </Link>
        <Link href="/search">
          <Button size="lg" variant="outline" className="hero-motion-secondary h-12 rounded-full border-charcoal px-7 text-charcoal hover:border-dark-red hover:text-dark-red dark:border-white/35 dark:text-white dark:hover:text-coral">Search donors</Button>
        </Link>
      </div>
      <div className="mt-10 flex items-center gap-4">
        <div className="flex -space-x-2">
          {DONOR_AVATARS.map((a) => (
            <span key={a.initials} className={cn("hero-motion-avatar flex h-9 w-9 items-center justify-center rounded-full text-[10px] font-bold ring-2 ring-white dark:ring-surface", a.className)}>{a.initials}</span>
          ))}
        </div>
        <div>
          <p className="text-[12px] font-bold text-charcoal dark:text-ink" aria-label="4,000+ Active Donors">
            <span className="hero-motion-roll-window" aria-hidden="true">
              <span className="hero-motion-roll-digits">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <span key={n}>{n}</span>)}
              </span>
            </span>
            <span aria-hidden="true">,000+ Active Donors</span>
          </p>
          <p className="text-[11px] text-[#5E6175] dark:text-muted">Ready to help when it matters most.</p>
        </div>
      </div>
    </div>
  );
}

const STEPS = [
  {
    icon: <Plus size={16} strokeWidth={2} />,
    title: "Create a request",
    text: "Add the patient, hospital, blood group and date. It goes live to matching donors straight away.",
  },
  {
    icon: <MessageCircle size={16} strokeWidth={2} />,
    title: "A donor responds",
    text: "A donor nearby confirms with one tap. The request moves to in progress and shows who is coming.",
  },
  {
    icon: <Heart size={16} strokeWidth={2} />,
    title: "Donate and close the loop",
    text: "After the donation, mark it done. The record stays on your dashboard for next time.",
  },
];

// Who can receive blood from each donor group (ABO + Rh compatibility).
const MATCHES = [
  { group: "O-", recipients: "Everyone. The universal donor.", universal: true },
  { group: "O+", recipients: "O+, A+, B+, AB+", universal: false },
  { group: "A-", recipients: "A-, A+, AB-, AB+", universal: false },
  { group: "A+", recipients: "A+, AB+", universal: false },
  { group: "B-", recipients: "B-, B+, AB-, AB+", universal: false },
  { group: "B+", recipients: "B+, AB+", universal: false },
  { group: "AB-", recipients: "AB-, AB+", universal: false },
  { group: "AB+", recipients: "AB+ only. The universal receiver.", universal: true },
];

// Blood drop for the "Join BloodBridge" CTA artwork (origin = centre of the disc behind it).
const CTA_DROP_PATH =
  "M0 -79 C8.5 -61.5 38.5 -33.5 43.5 10.5 A43.5 43.5 0 1 1 -43.5 10.5 C-38.5 -33.5 -8.5 -61.5 0 -79 Z";

// Small falling drip used by the CTA motion layer (scaled from the main drop).
const CTA_MOTION_DRIP_PATH =
  "M0 -10.27 C1.11 -8 5.01 -4.36 5.66 1.37 A5.66 5.66 0 1 1 -5.66 1.37 C-5.01 -4.36 -1.11 -8 0 -10.27 Z";
const CTA_MOTION_DRIP_PATH_COMPACT =
  "M0 -4.35 C0.47 -3.38 2.12 -1.84 2.39 0.58 A2.39 2.39 0 1 1 -2.39 0.58 C-2.12 -1.84 -0.47 -3.38 0 -4.35 Z";

// Everything is scoped under .bb-cta so the section is a self-contained, pixel-exact clone.
// From 900px of container width the whole banner scales as one unit with the reference's 1472:550 ratio.
const CTA_BANNER_CSS = `
.bb-cta { background: #ffffff; padding: 16px 12px; }
.dark .bb-cta { background: #10131F; }
.bb-cta__frame { container-type: inline-size; max-width: 1472px; margin: 0 auto; }
.bb-cta__banner { position: relative; isolation: isolate; overflow: hidden; border-radius: 24px; background: #4A0A1E; padding-bottom: 30px; }
.bb-cta__content { position: relative; z-index: 2; padding: 32px 24px 0; }
.bb-cta__eyebrow { display: flex; align-items: center; gap: 10px; margin: 0; color: #FFB8C6; font-size: clamp(13px, 3.2cqw, 18px); font-weight: 600; line-height: 1.1; letter-spacing: 0.14em; text-transform: uppercase; }
.bb-cta__heart { flex: none; width: clamp(20px, 5.2cqw, 30px); height: clamp(20px, 5.2cqw, 30px); color: #F4735A; }
.bb-cta__heading { margin: 14px 0 0; color: #FFFFFF; font-size: clamp(28px, 7.4cqw, 48px); font-weight: 600; line-height: 1.08; letter-spacing: -0.035em; text-wrap: balance; }
.bb-cta__accent { color: #F4735A; }
.bb-cta__subtitle { margin: 12px 0 0; color: #D7C9CE; font-size: clamp(15px, 3.4cqw, 20px); font-weight: 400; line-height: 1.55; letter-spacing: 0; }
.bb-cta__button { position: relative; overflow: hidden; display: inline-flex; align-items: center; gap: 8px; height: clamp(54px, 12.5cqw, 84px); max-width: 100%; margin-top: 24px; padding: 0 8px 0 18px; border-radius: 999px; background: #F4735A; color: #12272B; font-size: clamp(14px, 3.9cqw, 25px); font-weight: 600; line-height: 1.1; letter-spacing: -0.005em; text-decoration: none; -webkit-tap-highlight-color: transparent; transition: transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.28s ease, background-color 0.2s ease; }
.bb-cta__button:hover { background: #F67E66; transform: translateY(-2px); box-shadow: 0 18px 38px -14px rgba(244, 115, 90, 0.55); }
.bb-cta__button:active { transform: translateY(0) scale(0.985); }
.bb-cta__button:focus-visible { outline: 3px solid #FFD9CE; outline-offset: 4px; }
.bb-cta__button-label { display: block; transform: translateY(0.058em); }
.bb-cta__button-icon { display: flex; flex: none; align-items: center; justify-content: center; width: 2.6154em; height: 2.6154em; border-radius: 999px; background: #12272B; color: #F4735A; transition: transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1); }
.bb-cta__button-arrow { display: block; width: 0.92308em; height: 0.84615em; }
.bb-cta__button:hover .bb-cta__button-icon { transform: translateX(3px); }
.bb-cta__art--desktop, .bb-cta__ecg--desktop { display: none; }
.bb-cta__art--compact { display: block; width: min(100%, 360px); height: auto; margin: 18px auto 0; }
.bb-cta__ecg--compact { display: block; position: absolute; left: 0; bottom: 13px; z-index: 1; width: 100%; height: 16px; pointer-events: none; }
@media (min-width: 640px) {
  .bb-cta { padding: 20px 24px; }
  .bb-cta__banner { border-radius: 34px; padding-bottom: 36px; }
  .bb-cta__content { padding: 44px 44px 0; }
  .bb-cta__button { gap: 12px; height: clamp(62px, 12.5cqw, 84px); padding: 0 10px 0 26px; font-size: clamp(17px, 3.9cqw, 25px); line-height: 1; white-space: nowrap; }
}
@media (min-width: 1024px) {
  .bb-cta { padding: 32px; }
}
@container (min-width: 900px) {
  .bb-cta__banner { aspect-ratio: 1472 / 550; padding-bottom: 0; border-radius: 3.80435cqw; }
  .bb-cta__art--desktop, .bb-cta__ecg--desktop { display: block; position: absolute; inset: 0; z-index: 0; width: 100%; height: 100%; pointer-events: none; }
  .bb-cta__ecg--desktop { z-index: 1; }
  .bb-cta__art--compact, .bb-cta__ecg--compact { display: none; }
  .bb-cta__content { position: absolute; inset: 0; padding: 0; }
  .bb-cta__eyebrow { position: absolute; left: 6.7822cqw; top: 5.1631cqw; display: flex; align-items: flex-start; gap: 0; height: 1.90217cqw; font-size: 1.39266cqw; line-height: 1; letter-spacing: 0.15em; white-space: nowrap; }
  .bb-cta__heart { width: 1.90217cqw; height: 1.90217cqw; }
  .bb-cta__eyebrow-text { position: relative; top: 0.2774cqw; margin-left: 1.3021cqw; }
  .bb-cta__heading { position: absolute; left: 6.65761cqw; top: 9.1033cqw; margin: 0; font-size: 4.34783cqw; line-height: 1; letter-spacing: -0.035em; white-space: nowrap; text-wrap: nowrap; }
  .bb-cta__subtitle { position: absolute; left: 6.59076cqw; top: 15.3544cqw; margin: 0; max-width: none; font-size: 1.7663cqw; line-height: 1; letter-spacing: 0.002em; white-space: nowrap; }
  .bb-cta__button { position: absolute; left: 6.52174cqw; top: 19.83696cqw; height: 6.25cqw; margin: 0; gap: 1.3784cqw; padding: 0 2.58152cqw 0 3.80435cqw; font-size: 1.7663cqw; line-height: 1; letter-spacing: -0.005em; }
  .bb-cta__button-label { transform: translateY(0.058em); }
  .bb-cta__button-icon { width: 2.6154em; height: 2.6154em; }
  .bb-cta__button-arrow { width: 0.92308em; height: 0.84615em; }
}
@media (prefers-reduced-motion: reduce) {
  .bb-cta__button, .bb-cta__button-icon { transition: none; }
  .bb-cta__button:hover, .bb-cta__button:active, .bb-cta__button:hover .bb-cta__button-icon { transform: none; }
}
`;

// Desktop artwork for the CTA banner: concentric rings, filled disc and coral drop on the right.
// Motion-only layers (halo, extra rings, drip, ripple) have opacity 0 at rest so the static design is unchanged.
function CtaArtwork() {
  return (
    <svg className="bb-cta__art--desktop" viewBox="0 0 1472 550" aria-hidden="true">
      <defs>
        <radialGradient id="cta-motion-halo-grad">
          <stop offset="0%" stopColor="#F4735A" stopOpacity="0.38" />
          <stop offset="55%" stopColor="#9C1230" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#4A0A1E" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="cta-motion-ring-outer" cx="1232" cy="274" r="396" fill="none" stroke="#7A1233" strokeWidth="2" />
      <circle className="cta-motion-ring" cx="1232" cy="274" r="340" fill="none" stroke="#7A1233" strokeWidth="3" />
      <circle className="cta-motion-ring cta-motion-ring--delay" cx="1232" cy="274" r="250" fill="none" stroke="#7A1233" strokeWidth="3" />
      <circle className="cta-motion-ring-dashed" cx="1232" cy="274" r="288" fill="none" stroke="#A8324F" strokeWidth="2" strokeDasharray="7 13" />
      <circle className="cta-motion-halo" cx="1232" cy="274" r="225" fill="url(#cta-motion-halo-grad)" />
      <circle className="cta-motion-disc" cx="1232" cy="274" r="160" fill="#7A1233" />
      <circle className="cta-motion-ripple" cx="1232" cy="274" r="160" fill="none" stroke="#F4735A" strokeWidth="2.5" />
      <g transform="translate(1232 274)">
        <path className="cta-motion-drop" d={CTA_DROP_PATH} fill="#F4735A" />
      </g>
      <g transform="translate(1232 96)">
        <path className="cta-motion-drip" d={CTA_MOTION_DRIP_PATH} fill="#F4735A" />
      </g>
    </svg>
  );
}

// ECG / pulse trace that runs along the bottom of the desktop banner, dipping behind the CTA pill.
function CtaEcgDesktop() {
  return (
    <svg className="bb-cta__ecg--desktop" viewBox="0 0 1472 550" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0 462 H600 L632 420 L666 496 L698 436 L722 462 H1472"
        fill="none"
        stroke="#7A1233"
        strokeWidth="4"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <path className="cta-motion-ecg-cap" d="M0 462 H196" fill="none" stroke="#F4735A" strokeWidth="4" />
      <path className="cta-motion-ecg-cap cta-motion-ecg-cap--end" d="M1400 462 H1472" fill="none" stroke="#F4735A" strokeWidth="4" />
      <path
        className="cta-motion-ecg-pulse"
        d="M0 462 H600 L632 420 L666 496 L698 436 L722 462 H1472"
        pathLength="1000"
        strokeDasharray="110 1000"
        fill="none"
        stroke="#F4735A"
        strokeWidth="4"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

// Compact artwork shown under the copy on phones and small tablets.
function CtaArtworkCompact() {
  return (
    <svg className="bb-cta__art--compact" viewBox="0 0 360 260" aria-hidden="true">
      <defs>
        <radialGradient id="cta-motion-halo-grad-compact">
          <stop offset="0%" stopColor="#F4735A" stopOpacity="0.38" />
          <stop offset="55%" stopColor="#9C1230" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#4A0A1E" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="cta-motion-ring-outer" cx="180" cy="130" r="148" fill="none" stroke="#7A1233" strokeWidth="1.6" />
      <circle className="cta-motion-ring" cx="180" cy="130" r="120" fill="none" stroke="#7A1233" strokeWidth="2.4" />
      <circle className="cta-motion-ring cta-motion-ring--delay" cx="180" cy="130" r="88" fill="none" stroke="#7A1233" strokeWidth="2.4" />
      <circle className="cta-motion-ring-dashed" cx="180" cy="130" r="104" fill="none" stroke="#A8324F" strokeWidth="1.6" strokeDasharray="4 8" />
      <circle className="cta-motion-halo" cx="180" cy="130" r="78" fill="url(#cta-motion-halo-grad-compact)" />
      <circle className="cta-motion-disc" cx="180" cy="130" r="56" fill="#7A1233" />
      <circle className="cta-motion-ripple" cx="180" cy="130" r="56" fill="none" stroke="#F4735A" strokeWidth="1.8" />
      <g transform="translate(180 130) scale(0.38)">
        <path className="cta-motion-drop" d={CTA_DROP_PATH} fill="#F4735A" />
      </g>
      <g transform="translate(180 46)">
        <path className="cta-motion-drip cta-motion-drip--compact" d={CTA_MOTION_DRIP_PATH_COMPACT} fill="#F4735A" />
      </g>
    </svg>
  );
}

// Compact ECG line pinned to the bottom of the banner.
function CtaEcgCompact() {
  return (
    <svg className="bb-cta__ecg--compact" viewBox="0 0 800 20" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0 10 H430 L448 3 L470 17 L488 6 L504 10 H800"
        fill="none"
        stroke="#7A1233"
        strokeWidth="2.5"
        strokeLinejoin="miter"
        vectorEffect="non-scaling-stroke"
      />
      <path className="cta-motion-ecg-cap" d="M0 10 H70" fill="none" stroke="#F4735A" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      <path className="cta-motion-ecg-cap cta-motion-ecg-cap--end" d="M740 10 H800" fill="none" stroke="#F4735A" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      <path
        className="cta-motion-ecg-pulse"
        d="M0 10 H430 L448 3 L470 17 L488 6 L504 10 H800"
        pathLength="1000"
        strokeDasharray="110 1000"
        fill="none"
        stroke="#F4735A"
        strokeWidth="2.5"
        strokeLinejoin="miter"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

// Pure-CSS motion layer for the Join BloodBridge CTA.
// Every new class and keyframe is prefixed cta-motion-; all animations return to the
// exact static resting state, and prefers-reduced-motion turns them all off.
const CTA_MOTION_CSS = `
.cta-motion-reveal { animation: cta-motion-fade-in 0.65s ease-out both; }
.cta-motion-reveal--2 { animation-delay: 0.1s; }
.cta-motion-reveal--3 { animation-delay: 0.2s; }
.cta-motion-reveal--4 { animation-delay: 0.3s; }
.cta-motion-heart { transform-box: fill-box; transform-origin: center; animation: cta-motion-heartbeat 2.4s ease-in-out infinite; }
.cta-motion-ring { transform-box: fill-box; transform-origin: center; animation: cta-motion-ring-breathe 6s ease-in-out infinite; }
.cta-motion-ring--delay { animation-delay: -3s; }
.cta-motion-ring-outer { opacity: 0; transform-box: fill-box; transform-origin: center; animation: cta-motion-ring-appear 6s ease-in-out infinite; }
.cta-motion-ring-dashed { opacity: 0; transform-box: fill-box; transform-origin: center; animation: cta-motion-dashed-spin 12s linear infinite; }
.cta-motion-halo { opacity: 0; transform-box: fill-box; transform-origin: center; animation: cta-motion-halo-breathe 3.6s ease-in-out infinite; }
.cta-motion-disc { transform-box: fill-box; transform-origin: center; animation: cta-motion-disc-breathe 3.6s ease-in-out infinite; }
.cta-motion-drop { transform-box: fill-box; transform-origin: center; animation: cta-motion-drop-beat 3.6s ease-in-out infinite; }
.cta-motion-ripple { opacity: 0; transform-box: fill-box; transform-origin: center; animation: cta-motion-ripple-out 3.6s ease-out infinite; }
.cta-motion-drip { opacity: 0; animation: cta-motion-drip-fall 3.6s ease-in infinite; }
.cta-motion-drip--compact { animation-name: cta-motion-drip-fall-compact; }
.cta-motion-ecg-pulse { opacity: 0; filter: drop-shadow(0 0 6px rgba(244, 115, 90, 0.55)); animation: cta-motion-ecg-sweep 3.2s linear infinite; }
.cta-motion-ecg-cap { opacity: 0; animation: cta-motion-ecg-cap-in 3.2s ease-in-out infinite; }
.cta-motion-ecg-cap--end { animation-delay: 1.6s; }
.cta-motion-button-sheen { position: absolute; top: -25%; bottom: -25%; left: 0; width: 44%; border-radius: inherit; background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.32), transparent); pointer-events: none; opacity: 0; transform: translateX(-160%) skewX(-18deg); animation: cta-motion-sheen 4.8s ease-in-out infinite; }
@keyframes cta-motion-fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes cta-motion-heartbeat { 0%, 100% { transform: scale(1); } 14% { transform: scale(1.14); } 28% { transform: scale(1); } 42% { transform: scale(1.09); } 56% { transform: scale(1); } }
@keyframes cta-motion-ring-breathe { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.018); opacity: 0.85; } }
@keyframes cta-motion-ring-appear { 0%, 100% { opacity: 0; transform: scale(1); } 20%, 80% { opacity: 0.5; transform: scale(1.015); } }
@keyframes cta-motion-dashed-spin { 0% { opacity: 0; transform: rotate(0deg); } 15%, 85% { opacity: 0.38; } 100% { opacity: 0; transform: rotate(360deg); } }
@keyframes cta-motion-halo-breathe { 0%, 100% { opacity: 0; transform: scale(0.95); } 25%, 75% { opacity: 0.8; transform: scale(1.05); } }
@keyframes cta-motion-disc-breathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.025); } }
@keyframes cta-motion-drop-beat { 0%, 64%, 100% { transform: scale(1); } 72% { transform: scale(1.07, 0.93); } 84% { transform: scale(1); } }
@keyframes cta-motion-ripple-out { 0%, 68% { opacity: 0; transform: scale(1); } 71% { opacity: 0.55; transform: scale(1); } 100% { opacity: 0; transform: scale(1.55); } }
@keyframes cta-motion-drip-fall { 0% { opacity: 0; transform: translateY(0); } 10% { opacity: 1; transform: translateY(0); } 68% { opacity: 1; transform: translateY(86px); } 72%, 100% { opacity: 0; transform: translateY(0); } }
@keyframes cta-motion-drip-fall-compact { 0% { opacity: 0; transform: translateY(0); } 10% { opacity: 1; transform: translateY(0); } 68% { opacity: 1; transform: translateY(46px); } 72%, 100% { opacity: 0; transform: translateY(0); } }
@keyframes cta-motion-ecg-sweep { 0% { opacity: 1; stroke-dashoffset: 110; } 100% { opacity: 1; stroke-dashoffset: -1000; } }
@keyframes cta-motion-ecg-cap-in { 0%, 62%, 100% { opacity: 0; } 70%, 92% { opacity: 0.9; } }
@keyframes cta-motion-sheen { 0%, 62% { opacity: 0; transform: translateX(-160%) skewX(-18deg); } 66% { opacity: 1; } 82% { opacity: 1; transform: translateX(320%) skewX(-18deg); } 86%, 100% { opacity: 0; transform: translateX(-160%) skewX(-18deg); } }
@media (prefers-reduced-motion: reduce) {
  .cta-motion-reveal, .cta-motion-heart, .cta-motion-ring, .cta-motion-ring-outer, .cta-motion-ring-dashed, .cta-motion-halo, .cta-motion-disc, .cta-motion-drop, .cta-motion-ripple, .cta-motion-drip, .cta-motion-ecg-pulse, .cta-motion-ecg-cap, .cta-motion-button-sheen { animation: none; }
  .cta-motion-ring-outer, .cta-motion-ring-dashed, .cta-motion-halo, .cta-motion-ripple, .cta-motion-drip, .cta-motion-ecg-pulse, .cta-motion-ecg-cap, .cta-motion-button-sheen { opacity: 0; }
}
`;

export default function HomePage() {
  const { currentUser } = useApp();
  const { notify } = useToast();
  const [sent, setSent] = useState(false);

  return (
    <PublicLayout>
      {/* HERO — maroon curve artwork with responsive content panel */}
      <section className="bg-white px-3 py-4 dark:bg-canvas sm:px-6 sm:py-6 lg:px-10 lg:py-8">
        <div className="hero-motion-card relative mx-auto max-w-[1460px] overflow-hidden rounded-[22px] border border-[#F1E4E3] bg-white dark:border-line dark:bg-surface sm:rounded-[26px]">
          {/* Mobile artwork */}
          <div className="relative h-[228px] overflow-hidden sm:hidden"><HeroCurve mobile /></div>
          <div className="px-6 pb-10 pt-2 sm:hidden"><HeroContent /></div>

          {/* Tablet / desktop artwork */}
          <div className="relative hidden min-h-[560px] overflow-hidden sm:block lg:min-h-[640px]">
            <div className="hero-motion-shape absolute inset-0">
              <div className="hero-motion-svg absolute inset-0"><HeroCurve /></div>
              {HERO_DROPS.map((d) => (
                <span key={d.className} className={cn("hero-motion-drop", d.className)} aria-hidden="true">
                  <svg width={d.size[0]} height={d.size[1]} viewBox="0 0 24 28">
                    <path d="M12 1 C18 10 23 16 23 20 A11 11 0 1 1 1 20 C1 16 6 10 12 1 Z" fill={`rgba(255,255,255,${d.opacity})`} />
                  </svg>
                </span>
              ))}
            </div>
            <div className="relative flex min-h-[560px] items-center justify-end px-8 py-14 lg:min-h-[640px] lg:pl-8 lg:pr-16">
              <div className="w-full max-w-[420px] lg:max-w-[450px]"><HeroContent /></div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES — highlighted platform capabilities */}
      <HomeFeatures />

      {/* OUR MISSION — mission statement and impact graph */}
      {/* live-edit marker: mission section refresh */}
      <section className="border-y border-line bg-canvas">
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20 lg:px-12 lg:py-24">
          <div>
            <div className="section-label"><span className="h-1.5 w-1.5 rounded-full bg-brand-500" /> Our Mission</div>
            <h2 className="mt-6 max-w-[560px] text-[36px] font-semibold leading-[1.1] tracking-[-0.035em] text-ink sm:text-[46px]">
              One donation can rewrite <span className="text-brand-500">someone&apos;s tomorrow.</span>
            </h2>
            <p className="mt-6 max-w-[540px] text-[15px] leading-[1.75] text-muted">
              Blood cannot be manufactured. It can only be given. Our mission is to make that gift effortless — connecting willing donors
              with people in need, replacing uncertainty with clarity, and turning ordinary kindness into a dependable lifeline
              for every patient in our community.
            </p>
            <div className="mt-9 grid gap-4 sm:grid-cols-3">
              {[
                { n: "1→3", t: "One donation, up to three lives touched" },
                { n: "08", t: "Blood groups, one shared promise" },
                { n: "24/7", t: "A community ready when it matters" },
              ].map((item) => (
                <div key={item.n} className="rounded-xl border border-line bg-surface p-4 shadow-soft">
                  <p className="accent-serif text-[26px] not-italic text-brand-500">{item.n}</p>
                  <p className="mt-2 text-[12px] font-semibold leading-snug text-ink">{item.t}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Mission impact graph — lives touched over the years */}
          <div className="card p-6 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">The impact we are building</p>
                <h3 className="mt-2 text-[22px] font-semibold tracking-tight text-ink">Lives touched, year by year</h3>
              </div>
              <span className="chip bg-accent-soft text-brand-500 dark:text-[#F4A7AF]">Growing every year</span>
            </div>
            <div className="mt-8">
              <svg viewBox="0 0 520 220" className="h-[220px] w-full" role="img" aria-label="Growing number of lives touched from 2021 to 2026">
                <defs>
                  <linearGradient id="missionFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[40, 90, 140, 190].map((y) => (
                  <line key={y} x1="0" y1={y} x2="520" y2={y} stroke="var(--color-border)" strokeDasharray="4 6" />
                ))}
                <path d="M10 178 L108 160 L206 132 L304 100 L402 62 L510 26 L510 210 L10 210 Z" fill="url(#missionFill)" />
                <path d="M10 178 L108 160 L206 132 L304 100 L402 62 L510 26" fill="none" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                {[
                  { x: 10, y: 178, v: "120" }, { x: 108, y: 160, v: "480" }, { x: 206, y: 132, v: "1.2k" },
                  { x: 304, y: 100, v: "2.4k" }, { x: 402, y: 62, v: "3.8k" }, { x: 510, y: 26, v: "5.6k" },
                ].map((p) => (
                  <g key={p.x}>
                    <circle cx={p.x} cy={p.y} r="5" fill="var(--color-surface)" stroke="var(--color-primary)" strokeWidth="3" />
                    <text x={p.x} y={p.y - 14} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--color-primary)">{p.v}</text>
                  </g>
                ))}
              </svg>
              <div className="mt-2 flex justify-between px-1 text-[11px] text-muted">
                {["2021", "2022", "2023", "2024", "2025", "2026"].map((y) => <span key={y}>{y}</span>)}
              </div>
            </div>
            <p className="mt-6 border-t border-line pt-4 text-[12px] leading-relaxed text-muted">
              Every point on this curve is a real person who received help because someone chose to show up.
            </p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS — three steps (reference clone) */}
      <section id="how-it-works" className="bg-white dark:bg-canvas">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B0101E] dark:text-[#F4A7AF]">How it works</p>
          <h2 className="mt-4 max-w-[640px] text-[30px] font-bold leading-[1.12] tracking-[-0.03em] text-[#2F2F2F] dark:text-ink sm:text-[36px]">
            Three steps from request to rescue
          </h2>
          <p className="mt-4 max-w-[640px] text-[13px] leading-relaxed text-[#6E6E6E] dark:text-muted">
            No phone tag, no scrolling through group chats. One clear flow for the people who need blood and the people who can give it.
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {STEPS.map((step) => (
              <article key={step.title} className="rounded-xl border border-[#EFE9E9] bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-soft dark:border-line dark:bg-surface">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FDECEC] text-[#B0101E] dark:bg-rose-500/15 dark:text-rose-300">{step.icon}</span>
                <h3 className="mt-5 text-[14px] font-bold text-[#2F2F2F] dark:text-ink">{step.title}</h3>
                <p className="mt-2 text-[12px] leading-relaxed text-[#6E6E6E] dark:text-muted">{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* KNOW YOUR MATCH — blood compatibility */}
      <section className="bg-white dark:bg-canvas">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
          <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-[#6C0A27] via-[#8C1030] to-[#780C2B] px-6 py-9 sm:px-10 sm:py-12 lg:px-12">
            <div className="absolute inset-y-0 right-0 w-[34%] bg-[#A3123A]/80" style={{ clipPath: "polygon(30% 0, 100% 0, 100% 100%, 0 100%)" }} aria-hidden="true" />
            <div className="relative flex flex-wrap items-start justify-between gap-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F4A7AF]">Know your match</p>
                <h2 className="mt-3 text-[30px] font-bold leading-tight tracking-[-0.035em] text-white sm:text-[38px]">
                  Who can your blood help?
                </h2>
              </div>
              <p className="max-w-[300px] text-[13px] leading-relaxed text-white/70">
                Each tile shows the groups that can receive blood from that donor.
              </p>
            </div>

            <div className="relative mt-9 grid grid-cols-2 gap-4 md:grid-cols-4">
              {MATCHES.map((match) => (
                <div key={match.group}
                  className={`flex min-h-[190px] flex-col rounded-2xl border p-5 transition sm:p-6 ${match.universal ? "border-white/10 bg-[#13262B]" : "border-white/15 bg-white/[0.06]"}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[26px] font-bold leading-none text-[#F4A7AF]">{match.group}</span>
                    {match.universal && <span className="rounded-full bg-[#F9DDE2] px-2 py-0.5 text-[9px] font-bold tracking-wide text-[#8A1030]">UNIVERSAL</span>}
                  </div>
                  <p className="mt-auto pt-6 text-[12px] leading-relaxed text-white/75">{match.recipients}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="bb-cta">
        <style>{CTA_BANNER_CSS}</style>
        <style>{CTA_MOTION_CSS}</style>
        <div className="bb-cta__frame">
          <div className="bb-cta__banner">
            <CtaArtwork />
            <CtaEcgDesktop />
            <div className="bb-cta__content">
              <p className="bb-cta__eyebrow cta-motion-reveal">
                <HeartPulse className="bb-cta__heart cta-motion-heart" strokeWidth={1.8} aria-hidden="true" />
                <span className="bb-cta__eyebrow-text">Join BloodBridge</span>
              </p>
              <h2 className="bb-cta__heading cta-motion-reveal cta-motion-reveal--2">
                Ready to be someone&apos;s <span className="bb-cta__accent">hero?</span>
              </h2>
              <p className="bb-cta__subtitle cta-motion-reveal cta-motion-reveal--3">Registration takes less than two minutes.</p>
              <Link href={currentUser ? "/dashboard" : "/register"} className="bb-cta__button cta-motion-reveal cta-motion-reveal--4">
                <span className="cta-motion-button-sheen" aria-hidden="true" />
                <span className="bb-cta__button-label">Create your account</span>
                <span className="bb-cta__button-icon" aria-hidden="true">
                  <svg className="bb-cta__button-arrow" viewBox="0 0 24 22" fill="none">
                    <path d="M1 11h20M13 2l9 9-9 9" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </Link>
            </div>
            <CtaArtworkCompact />
            <CtaEcgCompact />
          </div>
        </div>
      </section>

      {/* CONTACT US */}
      <section id="contact" className="bg-white [--color-border:#E9E4E4] [--color-page-bg:#FFFFFF] [--color-surface:#FFFFFF] [--color-text:#2F2F2F] [--color-text-muted:#6E6E6E] dark:bg-canvas dark:[--color-border:#2C3043] dark:[--color-page-bg:#10131F] dark:[--color-surface:#1A1E2D] dark:[--color-text:#F4F5FA] dark:[--color-text-muted:#B9BCCC]">
        <div className="mx-auto max-w-[1240px] px-5 pb-20 pt-12 sm:px-8 lg:px-10 lg:pb-28">
          <div className="grid overflow-hidden rounded-[28px] border border-[#F0DDE0] dark:border-line md:grid-cols-2">
            {/* Left — pink contact panel */}
            <div className="relative overflow-hidden bg-[#FCE8ED] p-8 sm:p-10 lg:p-12">
              <div className="absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-[#F6C6D0]/70" />
              <div className="relative">
                <span className="inline-flex rounded-full bg-[#9C1230] px-4 py-2 text-[11px] font-bold tracking-[0.14em] text-white">CONTACT US</span>
                <h2 className="mt-8 text-[34px] font-bold leading-[1.1] tracking-[-0.035em] text-[#2F2F2F] sm:text-[42px]">
                  Questions? We <span className="text-[#9C1230]">answer fast.</span>
                </h2>
                <p className="mt-5 max-w-[420px] text-[14px] leading-relaxed text-[#5E5E5E]">
                  Send us a message about donating, requesting blood, or partnering with us.
                </p>

                <div className="mt-10 flex flex-wrap items-center gap-5 rounded-2xl bg-[#13262B] p-5">
                  <span className="relative flex h-16 w-16 shrink-0 items-center justify-center">
                    <span className="bb-ring absolute inset-0 rounded-full border border-[#E8505B]" />
                    <span className="bb-ring bb-ring-delay absolute inset-0 rounded-full border border-[#E8505B]" />
                    <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[#B0101E] text-white"><Phone size={20} /></span>
                  </span>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-white/60">Hotline</p>
                    <a href="tel:+8801719482605" className="mt-1 block text-[20px] font-bold text-white">+880 1719-482605</a>
                  </div>
                </div>

                <a href="mailto:hello@bloodbridge.com" className="mt-6 inline-flex items-center gap-2 border-b border-[#B0101E] pb-1 text-[14px] text-[#2F2F2F] hover:text-[#B0101E]">
                  <Mail size={16} className="text-[#B0101E]" /> hello@bloodbridge.com
                </a>
              </div>
            </div>

            {/* Right — message form */}
            <div className="bg-white p-8 dark:bg-surface sm:p-10 lg:p-12">
              <div className="flex items-center gap-3">
                <MessageCircle size={20} className="text-[#B0101E] dark:text-[#F4A7AF]" />
                <h3 className="text-[20px] font-semibold text-[#2F2F2F] dark:text-ink">Send us a message</h3>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); setSent(true); notify("Message sent! We'll get back to you soon."); }} className="mt-8">
                <div className="grid gap-8 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] font-bold tracking-[0.14em] text-[#B0101E] dark:text-[#F4A7AF]">YOUR NAME</label>
                    <Input required placeholder="Full name" className="mt-2 rounded-none border-0 border-b border-[#EBD9DC] bg-transparent px-0 pb-2 pt-1 text-[16px] placeholder:text-[#8E8E8E] focus:border-[#B0101E] focus:ring-0 dark:border-line dark:bg-transparent dark:text-ink dark:placeholder:text-muted" />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold tracking-[0.14em] text-[#B0101E] dark:text-[#F4A7AF]">EMAIL</label>
                    <Input required type="email" placeholder="you@example.com" className="mt-2 rounded-none border-0 border-b border-[#EBD9DC] bg-transparent px-0 pb-2 pt-1 text-[16px] placeholder:text-[#8E8E8E] focus:border-[#B0101E] focus:ring-0 dark:border-line dark:bg-transparent dark:text-ink dark:placeholder:text-muted" />
                  </div>
                </div>

                <div className="mt-8">
                  <label className="text-[11px] font-bold tracking-[0.14em] text-[#B0101E] dark:text-[#F4A7AF]">MESSAGE</label>
                  <Textarea required placeholder="How can we help?" className="mt-2 h-24 min-h-0 resize-none rounded-none border-0 border-b border-[#EBD9DC] bg-transparent px-0 py-1 text-[16px] placeholder:text-[#8E8E8E] focus:border-[#B0101E] focus:ring-0 dark:border-line dark:bg-transparent dark:text-ink dark:placeholder:text-muted" />
                  <div className="mt-4 h-px w-full bg-[#EBD9DC]" />
                  <div className="mt-4 h-px w-full bg-[#EBD9DC]" />
                </div>

                <button type="submit" className="mt-10 flex w-full items-center justify-between rounded-full bg-[#8E1230] px-6 py-3 text-[15px] font-bold text-white transition hover:bg-[#7A0E28]">
                  Send message
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-coral text-[#3D3D3D]"><Send size={17} /></span>
                </button>
                {sent && <p className="mt-3 text-center text-[12px] font-semibold text-[#B0101E]">Thanks — we&apos;ll get back to you soon.</p>}
              </form>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
