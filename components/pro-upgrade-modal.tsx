"use client";

import { useState } from "react";
import { Crown, Sparkles, X } from "lucide-react";

export function ProUpgradeModal({ triggerLabel = "Upgrade to PRO" }: { triggerLabel?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-5 py-3 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-400/20"><Crown className="h-4 w-4" />{triggerLabel}</button>
      {open ? <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4"><div className="glass relative w-full max-w-lg rounded-3xl p-8"><button onClick={() => setOpen(false)} className="absolute right-4 top-4 rounded-full border border-white/10 p-2 text-slate-300 transition hover:text-white"><X className="h-4 w-4" /></button><div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/20 text-violet-200"><Sparkles className="h-7 w-7" /></div><h3 className="text-2xl font-semibold text-white">QuickMind PRO launch access</h3><p className="mt-3 text-slate-300">Go to Instagram <span className="font-semibold text-white">@quick.mind.ai</span> and DM <span className="font-semibold text-cyan-300">&quot;register&quot;</span> to get 1-year FREE PRO at launch.</p></div></div> : null}
    </>
  );
}

