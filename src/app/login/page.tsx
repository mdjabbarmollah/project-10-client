"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AuthShell } from "@/components/layout/auth-shell";
import { useApp } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

export default function LoginPage() {
  const { login } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    const res = await login(email, password);
    if (!res.ok) return setError(res.message ?? "Unable to sign in.");
    router.push("/dashboard");
  }

  return (
    <AuthShell label="Your community is waiting">
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo/preview.jpg" alt="" className="h-11 w-11 rounded-xl object-cover shadow-soft" />
        <h1 className="mt-6 text-[36px] font-semibold tracking-[-0.04em]">Welcome back.</h1>
        <p className="mt-2 text-sm text-muted">Sign in to pick up where you left off.</p>

        <form onSubmit={submit} className="mt-8 space-y-5">
          <Field label="Email address"><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></Field>
          <Field label="Password"><Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" /></Field>
          {error && <p className="rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-600">{error}</p>}
          <Button type="submit" className="w-full">Sign in <ArrowRight size={15} /></Button>
        </form>

        <p className="mt-7 text-center text-xs text-muted">New to Blood Donation? <Link href="/register" className="font-bold text-brand-600 hover:underline">Create an account</Link></p>
        <p className="mt-3 text-center text-[10px] text-muted">Roles are assigned in the database by an administrator.</p>
      </div>
    </AuthShell>
  );
}
