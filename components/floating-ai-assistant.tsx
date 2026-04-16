"use client";

import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { Bot, LoaderCircle, SendHorizontal, Sparkles, X } from "lucide-react";
import type { AppDomain, ChatMessage } from "@/types";

function detectDomain(pathname: string): AppDomain {
  if (pathname.includes("/study")) return "study";
  if (pathname.includes("/fitness")) return "fitness";
  if (pathname.includes("/earn")) return "earn";
  return "global";
}

export function FloatingAIAssistant() {
  const pathname = usePathname();
  const domain = useMemo(() => detectDomain(pathname), [pathname]);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: "welcome", role: "assistant", content: "I’m your QuickMind AI copilot. Ask about studying, workouts, money ideas, or your current page.", createdAt: new Date().toISOString() }]);

  async function sendMessage() {
    if (!message.trim()) return;
    const nextUserMessage: ChatMessage = { id: crypto.randomUUID(), role: "user", content: message, createdAt: new Date().toISOString() };
    setMessages((current) => [...current, nextUserMessage]);
    setMessage("");
    setPending(true);

    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: nextUserMessage.content, domain, context: messages.slice(-4) }) });
      const data = await response.json();
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: "assistant", content: data.reply ?? "QuickMind AI could not generate a response right now.", createdAt: new Date().toISOString() }]);
    } catch {
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: "assistant", content: "The AI route is unavailable right now. Add your Groq key to enable live responses.", createdAt: new Date().toISOString() }]);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="fixed bottom-6 right-6 z-40 flex items-center gap-3 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 px-5 py-3 font-semibold text-slate-950 shadow-2xl shadow-violet-950/30 transition hover:scale-[1.02]"><Bot className="h-5 w-5" />AI Chat</button>
      {open ? <div className="fixed inset-0 z-50 flex items-end justify-end bg-slate-950/50 p-4 md:items-center md:justify-center"><div className="glass flex h-[78vh] w-full max-w-xl flex-col overflow-hidden rounded-[28px] border border-white/10"><div className="flex items-center justify-between border-b border-white/10 px-5 py-4"><div><p className="flex items-center gap-2 text-sm uppercase tracking-[0.25em] text-cyan-300"><Sparkles className="h-4 w-4" />QuickMind AI</p><h3 className="mt-1 text-lg font-semibold capitalize">{domain} assistant</h3></div><button onClick={() => setOpen(false)} className="rounded-full border border-white/10 p-2 text-slate-300"><X className="h-4 w-4" /></button></div><div className="soft-scrollbar flex-1 space-y-4 overflow-y-auto px-5 py-4">{messages.map((entry) => <div key={entry.id} className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7 ${entry.role === "assistant" ? "glass text-slate-100" : "ml-auto bg-gradient-to-r from-violet-500 to-cyan-400 text-slate-950"}`}>{entry.content}</div>)}</div><div className="border-t border-white/10 p-4"><div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-2"><input className="flex-1 bg-transparent px-3 py-2 outline-none" placeholder="Ask QuickMind AI anything..." value={message} onChange={(event) => setMessage(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); void sendMessage(); } }} /><button onClick={() => void sendMessage()} disabled={pending} className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-60">{pending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <SendHorizontal className="h-4 w-4" />}</button></div></div></div></div> : null}
    </>
  );
}

