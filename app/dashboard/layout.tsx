"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { useSupabaseSession } from "@/components/providers/supabase-provider";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useSupabaseSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?redirectTo=${encodeURIComponent(pathname)}`);
    }
  }, [loading, pathname, router, user]);

  if (loading || !user) {
    return <main className="flex min-h-screen items-center justify-center text-slate-300">Preparing your QuickMind workspace...</main>;
  }

  return <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8"><div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[280px_1fr]"><DashboardSidebar /><section className="space-y-6">{children}</section></div></main>;
}

