"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Brain, Dumbbell, LogOut, PiggyBank, Sparkles } from "lucide-react";
import { clearDemoUser, useSupabaseSession } from "@/components/providers/supabase-provider";
import { createSupabaseBrowserClient } from "@/lib/supabase";
import { ProUpgradeModal } from "@/components/pro-upgrade-modal";

const items = [
  { href: "/dashboard/study", label: "Study", icon: Brain },
  { href: "/dashboard/fitness", label: "Fitness", icon: Dumbbell },
  { href: "/dashboard/earn", label: "Earn", icon: PiggyBank },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isDemoMode } = useSupabaseSession();

  async function handleLogout() {
    if (isDemoMode) {
      clearDemoUser();
      router.push("/login");
      router.refresh();
      return;
    }

    const supabase = createSupabaseBrowserClient();
    await supabase?.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="glass flex w-full max-w-xs flex-col rounded-[28px] p-5 lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)]">
      <div className="mb-8">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-cyan-300"><Sparkles className="h-4 w-4" />QuickMind AI</p>
        <h2 className="mt-3 text-2xl font-semibold">Student OS</h2>
        <p className="mt-2 text-sm text-slate-300">{user?.email ?? "demo@quickmind.ai"}</p>
      </div>
      <nav className="space-y-2">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${active ? "bg-white text-slate-950" : "text-slate-300 hover:bg-white/8 hover:text-white"}`}><Icon className="h-4 w-4" />{item.label}</Link>;
        })}
      </nav>
      <div className="mt-8 rounded-3xl border border-cyan-400/20 bg-cyan-400/10 p-4 text-sm text-cyan-100"><p className="font-semibold">127+ students waiting</p><p className="mt-2 text-cyan-50/80">Join the launch list and unlock your full student operating system.</p></div>
      <div className="mt-6"><ProUpgradeModal /></div>
      <button onClick={() => void handleLogout()} className="mt-auto inline-flex items-center gap-2 pt-8 text-sm text-slate-300 transition hover:text-white"><LogOut className="h-4 w-4" />Log out</button>
    </aside>
  );
}

