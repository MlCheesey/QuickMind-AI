"use client";

import { useMemo, useState } from "react";
import { BriefcaseBusiness, Coins, LoaderCircle, Sparkles, TimerReset } from "lucide-react";
import { demoHustles } from "@/lib/mock-data";

type SideHustleCard = {
  id: string;
  title: string;
  description: string;
  estimate: string;
};

type Transaction = { id: string; amount: number; createdAt: string };

function extractNumberedSections3(reply: string) {
  const text = reply.replace(/\r\n/g, "\n");
  const headingRegex = /^\s*([1-3])\s*[\.\)]\s*(.*)$/gm;
  const matches = Array.from(text.matchAll(headingRegex));

  const byNumber = new Map<number, { start: number; end: number }>();
  if (matches.length >= 1) {
    const entries = matches
      .map((m) => ({
        num: Number(m[1]),
        start: m.index ?? 0,
        headingLen: m[0].length,
      }))
      .filter((e) => e.num >= 1 && e.num <= 3)
      .sort((a, b) => a.start - b.start);

    for (let i = 0; i < entries.length; i++) {
      const cur = entries[i];
      const end = i + 1 < entries.length ? entries[i + 1].start : text.length;
      byNumber.set(cur.num, { start: cur.start + cur.headingLen, end });
    }
  }

  const get = (n: number) => {
    const r = byNumber.get(n);
    if (!r) return "";
    return text.slice(r.start, r.end).trim();
  };

  if (!get(1) && !get(2) && !get(3)) return { a: text.trim(), b: "", c: "" };
  return { a: get(1), b: get(2), c: get(3) };
}

function parseSideHustles(text: string): SideHustleCard[] {
  const normalized = text.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  const segments = normalized
    .split(/\n(?=\s*(?:\d+[\.)]|[-•]\s*))/)
    .map((s) => s.trim())
    .filter(Boolean);

  const blocks = segments.length > 1 ? segments : normalized.split(/\n\s*\n+/).filter(Boolean);

  return blocks.slice(0, 3).map((block, i) => {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    const title = lines[0]?.replace(/^[-•]\s*/, "").slice(0, 80) || `Side hustle ${i + 1}`;
    const estimateMatch = block.match(/\$\s*[\d][\d,]*(?:\s*-\s*\$\s*[\d][\d,]*)?(?:\s*\/\s*\w+)?/i);
    const estimate = estimateMatch?.[0]?.replace(/\s+/g, " ").trim() || "Estimate varies";
    const description = lines.slice(1).join("\n") || block;

    return { id: `h-${i}-${block.length}`, title, description, estimate };
  });
}

async function callChat(payload: { message: string; domain: "earn" | "study" | "fitness" | "global" }) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: payload.message, domain: payload.domain }),
  });
  const data = (await response.json()) as { reply?: string; error?: string };
  if (!response.ok) throw new Error(data.error ?? "AI request failed");
  if (!data.reply) throw new Error("AI returned empty reply");
  return data.reply;
}

export default function EarnPage() {
  const [skillsText, setSkillsText] = useState(
    "Student marketer with Canva, writing, social media, tutoring, and basic video editing experience.",
  );
  const [freeTime, setFreeTime] = useState("90 minutes");

  const [incomeGenerating, setIncomeGenerating] = useState(false);
  const [incomeError, setIncomeError] = useState<string | null>(null);

  const [sideHustles, setSideHustles] = useState<SideHustleCard[]>(
    () =>
      demoHustles.map((h, idx) => ({
        id: `demo-${h.id}-${idx}`,
        title: h.title,
        description: h.fit,
        estimate: h.income,
      })) as SideHustleCard[],
  );
  const [expectedEarnings, setExpectedEarnings] = useState<string>("");
  const [firstSteps, setFirstSteps] = useState<string>("");

  const [balance, setBalance] = useState(0);
  const [amountInput, setAmountInput] = useState("25");
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const skillTags = useMemo(
    () =>
      skillsText
        .split(/[,\n]/g)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 8),
    [skillsText],
  );

  const gapTasks = useMemo(
    () => [
      `Use ${freeTime} to pitch 3 tutoring clients.`,
      `Spend ${freeTime} refining one Fiverr-style service card.`,
      `Use ${freeTime} to repurpose one study tip into a short post.`,
    ],
    [freeTime],
  );

  async function generateIncomePlan() {
    if (!skillsText.trim()) {
      setIncomeError("Add your skills first.");
      return;
    }

    setIncomeGenerating(true);
    setIncomeError(null);

    const prompt = `Based on these skills: ${skillsText},
generate:

1. 3 realistic side hustles
2. Expected earnings
3. First steps to start today`;

    try {
      const reply = await callChat({ message: prompt, domain: "earn" });
      const parsed = extractNumberedSections3(reply);
      setSideHustles(parseSideHustles(parsed.a));
      setExpectedEarnings(parsed.b);
      setFirstSteps(parsed.c);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "AI income plan generation failed";
      setIncomeError(msg);
    } finally {
      setIncomeGenerating(false);
    }
  }

  function addEarning() {
    const amount = Number(amountInput);
    if (!Number.isFinite(amount) || amount <= 0) {
      setIncomeError("Enter a valid positive amount.");
      return;
    }

    const tx: Transaction = {
      id: crypto.randomUUID(),
      amount,
      createdAt: new Date().toISOString(),
    };

    setTransactions((current) => [tx, ...current]);
    setBalance((current) => current + amount);
    setAmountInput("25");
    setIncomeError(null);
  }

  return (
    <div className="space-y-6">
      <section className="glass rounded-[30px] p-6 md:p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Earn</p>
        <h1 className="mt-3 text-3xl font-semibold">Turn student skills into practical income ideas</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">
          Analyze your strengths, identify realistic side hustles, and track lightweight earnings without building a full finance stack.
        </p>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="glass rounded-[30px] p-6">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <BriefcaseBusiness className="h-5 w-5 text-cyan-300" /> Skill analyzer
          </h2>

          <textarea
            className="mt-5 min-h-[220px] w-full rounded-[24px] border border-white/10 bg-slate-950/40 p-4 outline-none"
            value={skillsText}
            onChange={(event) => setSkillsText(event.target.value)}
          />

          <div className="mt-4 flex flex-wrap gap-2">
            {skillTags.length ? (
              skillTags.map((skill) => (
                <span key={skill} className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-sm text-cyan-100">
                  {skill}
                </span>
              ))
            ) : (
              <p className="text-sm text-slate-400">Add comma-separated skills to see tags.</p>
            )}
          </div>

          <button
            onClick={() => void generateIncomePlan()}
            disabled={incomeGenerating}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-500 to-cyan-400 px-5 py-3 font-semibold text-slate-950 disabled:opacity-60"
          >
            {incomeGenerating ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Generate Income Plan
          </button>

          {incomeError ? (
            <div className="mt-4 rounded-[20px] border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-100">
              {incomeError}
            </div>
          ) : null}
        </div>

        <div className="grid gap-6">
          <div className="glass rounded-[30px] p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <Sparkles className="h-5 w-5 text-violet-300" /> Income ideas
              </h2>
            </div>

            <div className="mt-3 text-sm text-slate-300">
              {expectedEarnings ? (
                <pre className="whitespace-pre-wrap text-slate-200">{expectedEarnings}</pre>
              ) : (
                <p className="text-slate-400">Expected earnings will appear after you generate the plan.</p>
              )}
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {sideHustles.length ? (
                sideHustles.map((h) => (
                  <article key={h.id} className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                    <h3 className="font-semibold">{h.title}</h3>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-slate-300">{h.description}</p>
                    <p className="mt-4 text-sm text-emerald-300">{h.estimate}</p>
                  </article>
                ))
              ) : (
                <p className="text-slate-400">No AI-generated hustles yet.</p>
              )}
            </div>

            {firstSteps ? (
              <div className="mt-5 rounded-[24px] border border-white/10 bg-slate-950/35 p-4">
                <p className="text-sm font-semibold text-white">First steps</p>
                <pre className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-200">{firstSteps}</pre>
              </div>
            ) : null}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="glass rounded-[30px] p-6">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <TimerReset className="h-5 w-5 text-cyan-300" /> Gap mode
              </h2>

              <input
                className="mt-4 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none"
                value={freeTime}
                onChange={(event) => setFreeTime(event.target.value)}
              />

              <div className="mt-4 space-y-3 text-sm text-slate-300">
                {gapTasks.map((task) => (
                  <div key={task} className="rounded-2xl border border-white/10 bg-slate-950/35 p-3">
                    {task}
                  </div>
                ))}
              </div>
            </div>

            <div className="glass rounded-[30px] p-6">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <Coins className="h-5 w-5 text-amber-300" /> Digital piggy bank
              </h2>

              <p className="mt-4 text-5xl font-semibold">${balance}</p>
              <p className="mt-2 text-sm text-slate-300">Log earnings as you go. Stays local in this prototype.</p>

              <div className="mt-4 flex gap-3">
                <input
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none"
                  value={amountInput}
                  onChange={(event) => setAmountInput(event.target.value)}
                  inputMode="decimal"
                />
                <button
                  onClick={addEarning}
                  className="rounded-2xl bg-white px-5 py-3 font-semibold text-slate-950 disabled:opacity-60"
                >
                  Add Earnings
                </button>
              </div>

              <div className="mt-4 space-y-2">
                {transactions.length ? (
                  transactions.slice(0, 6).map((tx) => (
                    <div key={tx.id} className="rounded-2xl border border-white/10 bg-slate-950/35 p-3 text-sm text-slate-200">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-medium text-white">+${tx.amount}</span>
                        <span className="text-slate-400">{new Date(tx.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-400">No earnings logged yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

