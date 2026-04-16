"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase";
import { setDemoUser, useSupabaseSession } from "@/components/providers/supabase-provider";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const { isDemoMode } = useSupabaseSession();
  const [form, setForm] = useState({ email: "", password: "", fullName: "" });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const isSignup = mode === "signup";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setSuccess(null);

    if (isDemoMode) {
      setDemoUser(form.email || "demo@quickmind.ai");
      router.push("/dashboard/study");
      router.refresh();
      setPending(false);
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase is not configured.");
      setPending(false);
      return;
    }

    if (isSignup) {
      const { error: signUpError, data } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: { data: { full_name: form.fullName } },
      });

      if (signUpError) {
        setError(signUpError.message);
        setPending(false);
        return;
      }

      const userId = data.user?.id;
      if (userId) {
        await supabase.from("profiles").upsert({ id: userId, email: form.email, full_name: form.fullName, onboarding_complete: false });
      }

      setSuccess("Account created. If email confirmation is enabled in Supabase, check your inbox before logging in.");
    } else {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password });
      if (signInError) {
        setError(signInError.message);
        setPending(false);
        return;
      }

      router.push("/dashboard/study");
      router.refresh();
    }

    setPending(false);
  }

  return (
    <div className="glass w-full max-w-md rounded-3xl p-8">
      <div className="mb-8 space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">QuickMind AI</p>
        <h1 className="text-3xl font-semibold text-white">{isSignup ? "Create your account" : "Welcome back"}</h1>
        <p className="text-sm text-slate-300">{isSignup ? "Start your AI-powered study, fitness, and earnings hub." : "Log in to your student command center."}</p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {isSignup ? <input className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none transition focus:border-violet-400" placeholder="Full name" value={form.fullName} onChange={(event) => setForm((current) => ({ ...current, fullName: event.target.value }))} /> : null}
        <input className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none transition focus:border-violet-400" type="email" placeholder="Email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} required />
        <input className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none transition focus:border-violet-400" type="password" placeholder="Password" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} required />
        {error ? <p className="text-sm text-rose-300">{error}</p> : null}
        {success ? <p className="text-sm text-emerald-300">{success}</p> : null}
        {isDemoMode ? <p className="text-xs text-amber-200">Demo mode is active because Supabase keys are not configured yet.</p> : null}
        <button type="submit" disabled={pending} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-500 to-cyan-400 px-5 py-3 font-semibold text-slate-950 transition hover:opacity-90 disabled:opacity-60">{pending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}{isSignup ? "Create account" : "Log in"}</button>
      </form>

      <p className="mt-6 text-sm text-slate-300">{isSignup ? "Already have an account?" : "New to QuickMind AI?"} <Link className="text-cyan-300" href={isSignup ? "/login" : "/signup"}>{isSignup ? "Log in" : "Create an account"}</Link></p>
    </div>
  );
}

