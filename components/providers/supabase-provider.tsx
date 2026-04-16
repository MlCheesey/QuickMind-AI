"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { createSupabaseBrowserClient, hasSupabaseEnv } from "@/lib/supabase";

const DEMO_USER_KEY = "quickmind-demo-user";

type SupabaseContextValue = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isDemoMode: boolean;
};

const SupabaseContext = createContext<SupabaseContextValue>({ user: null, session: null, loading: true, isDemoMode: false });

export function SupabaseProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(() => {
    if (typeof window === "undefined" || hasSupabaseEnv) {
      return null;
    }

    const stored = window.localStorage.getItem(DEMO_USER_KEY);
    return stored ? (JSON.parse(stored) as User) : null;
  });
  const [loading, setLoading] = useState(hasSupabaseEnv);
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  return <SupabaseContext.Provider value={{ user, session, loading, isDemoMode: !hasSupabaseEnv }}>{children}</SupabaseContext.Provider>;
}

export function useSupabaseSession() {
  return useContext(SupabaseContext);
}

export function setDemoUser(email: string) {
  if (typeof window === "undefined") return;
  const fakeUser = { id: "demo-user", email, aud: "authenticated" } as User;
  window.localStorage.setItem(DEMO_USER_KEY, JSON.stringify(fakeUser));
}

export function clearDemoUser() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(DEMO_USER_KEY);
}

