"use client";

import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { useApp } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

export default function LoginPage() {
  const { login } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const res = await login(email.trim(), password);
    if (!res.ok) {
      setBusy(false);
      return setError(res.message ?? "Unable to sign in.");
    }
    const next = new URLSearchParams(window.location.search).get("next");
    router.push(next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F8FB] dark:bg-canvas [--color-border:#E2E6E8] [--color-surface:#FFFFFF] [--color-text:#111819] [--color-text-muted:#647073] dark:[--color-border:#2C3043] dark:[--color-surface:#1A1E2D] dark:[--color-text:#F4F5FA] dark:[--color-text-muted:#B9BCCC]">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid w-full max-w-[960px] overflow-hidden rounded-[20px] bg-white shadow-[0_20px_56px_rgba(15,43,46,0.09)] dark:border dark:border-line dark:bg-surface md:grid-cols-[1.15fr_1fr]">
          {/* Deep teal story panel */}
          <div className="relative flex flex-col justify-between overflow-hidden bg-[#0F2B2E] p-8 text-white sm:p-11 md:min-h-[490px] md:p-12">
            {/* Bottom-right diagonal magenta-maroon accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[#6D0B35]"
              style={{ clipPath: "polygon(100% 56%, 100% 100%, 62% 100%)" }}
            />

            <div className="relative z-10">
              <span className="inline-flex items-center rounded-full bg-[#E4F3EE] px-3.5 py-1.5 text-[11px] font-semibold leading-none tracking-[0.01em] text-[#0F2B2E]">
                Welcome back
              </span>

              <h1 className="mt-7 max-w-[390px] text-[31px] font-bold leading-[1.12] tracking-[-0.03em] text-white sm:text-[38px]">
                Someone is waiting for a donor like you.
              </h1>

              <p className="mt-5 max-w-[360px] text-[13.5px] leading-[1.6] text-white/80">
                Log in to see requests near you, manage your own, and keep your donation history in one place.
              </p>
            </div>

            <svg
              viewBox="0 0 280 56"
              className="relative z-10 mt-12 h-12 w-full max-w-[290px]"
              role="img"
              aria-label="Heartbeat line"
            >
              <path
                d="M0 32 H68 L78 44 L92 12 L106 32 H260"
                fill="none"
                stroke="#FF7A6B"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Login form panel */}
          <div className="flex flex-col justify-center bg-white px-7 py-10 dark:bg-surface sm:px-11 sm:py-12 md:px-12">
            <h2 className="text-[28px] font-bold leading-tight tracking-[-0.03em] text-[#111819] dark:text-ink">
              Log in
            </h2>
            <p className="mt-1.5 text-[13px] text-[#647073] dark:text-muted">
              Use the email and password you registered with.
            </p>

            <form onSubmit={submit} className="mt-7 space-y-5">
              <Field label="Email" className="[&_.field-label]:mb-2 [&_.field-label]:text-[12.5px] [&_.field-label]:font-semibold [&_.field-label]:text-[#1B2426] dark:[&_.field-label]:text-ink">
                <div className="relative">
                  <Mail
                    size={16}
                    strokeWidth={1.8}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C9699]"
                  />
                  <Input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="h-[46px] rounded-[10px] border-[#E2E6E8] bg-white pl-10 pr-4 text-[13.5px] text-[#111819] placeholder:text-[#98A1A4] focus:border-[#4E6B6E] focus:ring-[3px] focus:ring-[#0F2B2E]/10 dark:border-line dark:bg-canvas dark:text-ink dark:focus:border-[#6EA0A5] dark:focus:ring-[#6EA0A5]/20"
                  />
                </div>
              </Field>

              <Field label="Password" className="[&_.field-label]:mb-2 [&_.field-label]:text-[12.5px] [&_.field-label]:font-semibold [&_.field-label]:text-[#1B2426] dark:[&_.field-label]:text-ink">
                <div className="relative">
                  <Lock
                    size={16}
                    strokeWidth={1.8}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C9699]"
                  />
                  <Input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="h-[46px] rounded-[10px] border-[#E2E6E8] bg-white pl-10 pr-10 text-[13.5px] text-[#111819] placeholder:text-[#98A1A4] focus:border-[#4E6B6E] focus:ring-[3px] focus:ring-[#0F2B2E]/10 dark:border-line dark:bg-canvas dark:text-ink dark:focus:border-[#6EA0A5] dark:focus:ring-[#6EA0A5]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8C9699] transition hover:text-[#0F2B2E] dark:hover:text-ink"
                  >
                    {showPassword ? <EyeOff size={16} strokeWidth={1.8} /> : <Eye size={16} strokeWidth={1.8} />}
                  </button>
                </div>
              </Field>

              {error && (
                <p
                  role="alert"
                  className="rounded-[10px] border border-[#F5D0D6] bg-[#FDF2F4] px-3.5 py-2.5 text-[12px] font-semibold text-[#AC1433] dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                >
                  {error}
                </p>
              )}

              <Button
                type="submit"
                className="!mt-6 h-[48px] w-full rounded-[10px] bg-[#0F2B2E] text-[14px] font-semibold text-white shadow-none transition hover:bg-[#173D41] focus-visible:ring-[3px] focus-visible:ring-[#0F2B2E]/25 dark:bg-[#17464B] dark:hover:bg-[#1E585E]"
                disabled={busy}
              >
                {busy ? "Logging in…" : "Log In"}
              </Button>
            </form>

            <p className="mt-5 text-center text-[13px] text-[#647073] dark:text-muted">
              New to BloodBridge?{" "}
              <Link
                href="/register"
                className="font-bold text-[#AC1433] transition hover:text-[#7D0E25] hover:underline dark:text-[#F07A90]"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
