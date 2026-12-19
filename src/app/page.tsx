"use client";

import { ArrowRight, Heart, Plus, Search, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PublicLayout } from "@/components/layout/public-layout";
import { SocialLinks } from "@/components/layout/social-links";
import { useApp } from "@/components/providers";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Reveal } from "@/components/ui/reveal";
import { useToast } from "@/components/ui/toast";

export default function HomePage() {
  const { currentUser } = useApp();
  const { notify } = useToast();
  const [sent, setSent] = useState(false);

  return (
    <PublicLayout>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 pb-14 pt-16 sm:px-8 lg:grid-cols-2 lg:gap-4 lg:px-12 lg:pb-20 lg:pt-20">
          <div className="animate-fade-up">
            <div className="section-label mb-7">A community that shows up</div>
            <h1 className="max-w-[620px] text-[46px] font-bold leading-[1.04] tracking-[-0.045em] sm:text-[62px] lg:text-[68px]">
              Be someone&apos;s reason to <span className="accent-serif">hope.</span>
            </h1>
            <p className="mt-7 max-w-[470px] text-[15px] leading-relaxed text-muted">
              When someone needs blood, time matters. Connect with caring donors and make a difference—one generous act at a time.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href={currentUser ? "/dashboard/create-donation-request" : "/register"}>
                <Button size="lg" className="h-12 px-6">Become a donor <ArrowRight size={16} /></Button>
              </Link>
              <Link href="/search">
                <Button size="lg" variant="outline" className="h-12 px-6"><Search size={15} /> Find a donor</Button>
              </Link>
            </div>
            <div className="mt-12 flex items-center gap-4">
              <div className="flex -space-x-2">
                {["Ayesha Rahman", "Arif Hossain", "Nusrat Jahan"].map((n) => <Avatar key={n} name={n} size="sm" className="ring-2 ring-canvas" />)}
              </div>
              <div>
                <p className="text-[12px] font-bold">Good people. Real impact.</p>
                <p className="text-[11px] text-muted">Join a community that cares.</p>
              </div>
            </div>
            <div className="mt-8 flex items-center gap-3 text-[11px] text-muted">
              <span className="font-bold text-brand-500">01 / 03</span>
              <span className="h-px w-16 bg-line" />
              <span>Give blood. Give hope.</span>
            </div>
          </div>

          <div className="relative flex min-h-[420px] items-center justify-center lg:min-h-[540px]">
            <div className="absolute h-[280px] w-[280px] rounded-full bg-brand-50/70 sm:h-[380px] sm:w-[380px] lg:h-[470px] lg:w-[470px]" />
            <div className="absolute h-[220px] w-[220px] rounded-full bg-brand-100/50 sm:h-[300px] sm:w-[300px] lg:h-[370px] lg:w-[370px]" />
            <div className="absolute h-[170px] w-[170px] rounded-full bg-brand-100/60 sm:h-[240px] sm:w-[240px] lg:h-[290px] lg:w-[290px]" />
            <div className="relative flex h-[190px] w-[190px] items-center justify-center rounded-full bg-brand-500 shadow-[0_20px_60px_rgba(193,68,62,0.28)] sm:h-[250px] sm:w-[250px] lg:h-[300px] lg:w-[300px]">
              <Heart size={92} strokeWidth={1.2} className="text-white sm:h-[110px] sm:w-[110px]" />
            </div>
            <div className="absolute right-2 top-[22%] flex items-center gap-2.5 rounded-xl border border-line bg-surface px-3.5 py-2.5 shadow-soft sm:right-8">
              <Avatar name="Salma Ahmed" size="sm" />
              <div><p className="text-[11px] font-bold">A donor nearby</p><p className="text-[10px] text-muted">Dhaka · 2 min ago</p></div>
              <span className="h-1.5 w-1.5 rounded-full bg-[#5FA76C]" />
            </div>
            <div className="absolute bottom-[22%] left-0 flex items-center gap-2.5 rounded-xl border border-line bg-surface px-3.5 py-2.5 shadow-soft sm:left-6">
              <Sparkles size={17} className="text-brand-500" />
              <div><p className="text-[11px] font-bold">A little kindness</p><p className="text-[10px] text-muted">can go a long way.</p></div>
            </div>
            <Sparkles size={18} className="absolute left-[38%] top-[18%] text-brand-400" />
            <Sparkles size={13} className="absolute bottom-[16%] right-[12%] text-[#C9A24C]" />
          </div>
        </div>

        {/* STATS */}
        <div className="border-y border-line bg-canvas">
          <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12">
            <div className="mb-7 flex items-center gap-3 text-[10px] text-muted"><span className="font-bold text-brand-500">01 / 03</span><span className="h-px w-14 bg-line" /><span>Give blood. Give hope.</span></div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { n: "01", t: "One community" }, { n: "08", t: "Blood groups supported" },
                { n: "∞", t: "Reasons to care" }, { n: "", t: "Every connection brings hope a little closer." },
              ].map((s) => (
                <div key={s.t} className="flex items-center gap-3">
                  {s.n && <span className="accent-serif text-[26px] not-italic">{s.n}</span>}
                  <span className="text-[13px] font-semibold text-ink">{s.t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="mb-12 grid gap-8 lg:grid-cols-2 lg:items-end">
          <div>
            <p className="section-label">How it works</p>
            <h2 className="mt-5 text-[38px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-[48px]">
              Simple to join.<br /><span className="accent-serif">Powerful together.</span>
            </h2>
          </div>
          <p className="max-w-[400px] text-sm leading-relaxed text-muted lg:justify-self-end">
            Whether you&apos;re looking for help or ready to give it, we make it easier to show up for each other.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { n: "01", icon: Heart, tone: "bg-brand-50 text-brand-500", title: "Find your people", text: "Search active donors by blood group and location to find the right match.", link: "Explore donors", href: "/search" },
            { n: "02", icon: Plus, tone: "bg-[#EEEAF7] text-[#7361A3]", title: "Ask for help", text: "Post the details of a blood request and let your community rally around you.", link: "Create a request", href: "/register" },
            { n: "03", icon: Sparkles, tone: "bg-[#E7F1E9] text-[#4B7E58]", title: "Make it matter", text: "Connect with donors, follow the journey, and celebrate the difference you make.", link: "See requests", href: "/donation-requests" },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <Reveal key={c.n} delay={Number(c.n) * 90}>
            <div className="card flex min-h-[280px] flex-col p-6 transition hover:-translate-y-1 hover:shadow-pop">
                <div className="flex items-start justify-between">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${c.tone}`}><Icon size={20} /></span>
                  <span className="text-xs font-bold text-muted">{c.n}</span>
                </div>
                <h3 className="mt-8 text-[19px] font-semibold tracking-tight">{c.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-muted">{c.text}</p>
                <Link href={c.href} className="mt-auto inline-flex items-center gap-1.5 pt-6 text-[12px] font-bold text-brand-600 hover:gap-2.5">{c.link} <ArrowRight size={13} /></Link>
              </div>
            </Reveal>
            );
          })}
        </div>
      </section>

      {/* CTA BAND */}
      <section className="mx-auto max-w-[1440px] px-5 pb-20 sm:px-8 lg:px-12 lg:pb-28">
        <div className="relative overflow-hidden rounded-2xl bg-brand-500 px-7 py-14 sm:px-14 lg:py-20">
          <Heart size={280} strokeWidth={0.6} className="pointer-events-none absolute -right-10 -top-10 text-white/10 lg:right-24 lg:top-1/2 lg:-translate-y-1/2" />
          <div className="relative">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/65">Good things happen when we show up</p>
            <h2 className="mt-5 max-w-[620px] text-[34px] font-semibold leading-[1.1] tracking-[-0.035em] text-white sm:text-[46px]">
              Someone out there could use <span className="font-serif italic font-normal">your help.</span>
            </h2>
            <Link href={currentUser ? "/dashboard/create-donation-request" : "/register"} className="mt-8 inline-block">
              <Button className="h-11 bg-white px-6 text-brand-600 hover:bg-brand-50">Join the community <ArrowRight size={15} /></Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CONTACT US (custom-designed to match the system) */}
      <section id="contact" className="mx-auto max-w-[1440px] px-5 pb-20 sm:px-8 lg:px-12 lg:pb-28">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <p className="section-label">Contact us</p>
            <h2 className="mt-5 text-[34px] font-semibold leading-tight tracking-[-0.035em] sm:text-[42px]">We&apos;re here to <span className="accent-serif">help.</span></h2>
            <p className="mt-4 max-w-[420px] text-sm leading-relaxed text-muted">Have a question about donating, need help with a request, or just want to say hello? Drop us a note.</p>
            <div className="mt-8 space-y-4">
              <div><p className="text-[11px] font-bold uppercase tracking-wider text-muted">Call us</p><a href="tel:+8801712345678" className="mt-1 block text-lg font-semibold text-brand-600">+880 1712-345678</a></div>
              <div><p className="text-[11px] font-bold uppercase tracking-wider text-muted">Email</p><a href="mailto:hello@bloodbondhu.demo" className="mt-1 block text-sm font-semibold">hello@bloodbondhu.demo</a></div>
              <div><p className="text-[11px] font-bold uppercase tracking-wider text-muted">Visit</p><p className="mt-1 text-sm text-ink">Dhanmondi, Dhaka, Bangladesh</p></div>
              <div className="pt-2"><p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted">Follow</p><SocialLinks /></div>
            </div>
          </div>
          <form className="card p-7 sm:p-9" onSubmit={(e) => { e.preventDefault(); setSent(true); notify("Message sent! We'll get back to you soon."); }}>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Your name"><Input required placeholder="Your full name" /></Field>
              <Field label="Email address"><Input required type="email" placeholder="you@example.com" /></Field>
            </div>
            <div className="mt-5"><Field label="Message"><Textarea required placeholder="How can we help?" className="min-h-[150px]" /></Field></div>
            <div className="mt-6 flex items-center gap-4">
              <Button type="submit">Send message <ArrowRight size={15} /></Button>
              {sent && <span className="text-xs font-semibold text-[#4B7E58]">Thanks for reaching out!</span>}
            </div>
          </form>
        </div>
      </section>
    </PublicLayout>
  );
}
