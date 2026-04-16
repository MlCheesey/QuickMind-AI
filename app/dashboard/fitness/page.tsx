"use client";

import { useState } from "react";
import { Apple, Dumbbell, Flame, HeartPulse, LoaderCircle } from "lucide-react";
import { demoWorkouts } from "@/lib/mock-data";

function extractWorkoutDietRecovery(reply: string) {
  const text = reply.replace(/\r\n/g, "\n").trim();
  const idxWorkout = text.search(/Workout Plan/i);
  const idxDiet = text.search(/Diet/i);
  const idxRecovery = text.search(/Recovery/i);

  if (idxWorkout >= 0 && idxDiet >= 0 && idxRecovery >= 0) {
    const workout = text.slice(idxWorkout, idxDiet).trim();
    const diet = text.slice(idxDiet, idxRecovery).trim();
    const recovery = text.slice(idxRecovery).trim();
    return { workout, diet, recovery };
  }

  // Fallback to numbered sections 1..3.
  const headingRegex = /^\s*([1-3])\s*[\.\)]\s*/gm;
  const matches = Array.from(text.matchAll(headingRegex));
  if (matches.length >= 2) {
    const entries = matches
      .map((m) => ({ num: Number(m[1]), start: m.index ?? 0, headingLen: m[0].length }))
      .sort((a, b) => a.start - b.start);

    const byNum = new Map<number, { start: number; end: number }>();
    for (let i = 0; i < entries.length; i++) {
      const cur = entries[i];
      const end = i + 1 < entries.length ? entries[i + 1].start : text.length;
      byNum.set(cur.num, { start: cur.start + cur.headingLen, end });
    }

    const get = (n: number) => {
      const r = byNum.get(n);
      if (!r) return "";
      return text.slice(r.start, r.end).trim();
    };
    return { workout: get(1), diet: get(2), recovery: get(3) };
  }

  // Last resort: show everything in workout.
  return { workout: text, diet: "", recovery: "" };
}

async function callChat(payload: {
  message: string;
  domain: "fitness" | "study" | "earn" | "global";
}) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: payload.message,
      domain: payload.domain,
    }),
  });
  const data = (await response.json()) as { reply?: string; error?: string };
  if (!response.ok) throw new Error(data.error ?? "AI request failed");
  if (!data.reply) throw new Error("AI returned empty reply");
  return data.reply;
}

export default function FitnessPage() {
  const [profile, setProfile] = useState({
    height: "175 cm",
    weight: "70 kg",
    age: "20",
    level: "Beginner",
    injuries: "None",
    goals: "Build consistency and lean muscle",
    schedule: "Mon / Wed / Fri",
  });

  const [planGenerating, setPlanGenerating] = useState(false);
  const [fitnessError, setFitnessError] = useState<string | null>(null);

  const [workoutPlan, setWorkoutPlan] = useState<string>("");
  const [dietPlan, setDietPlan] = useState<string>("");
  const [recoveryPlan, setRecoveryPlan] = useState<string>("");

  const [streak, setStreak] = useState(0);

  async function generatePlan() {
    setPlanGenerating(true);
    setFitnessError(null);

    const prompt = `Create a weekly workout plan, diet suggestions, and recovery plan for:
Height: ${profile.height}
Weight: ${profile.weight}
Age: ${profile.age}
Level: ${profile.level}
Injuries: ${profile.injuries}
Goal: ${profile.goals}
Schedule: ${profile.schedule}

Also include:

* simple daily structure
* beginner-friendly explanation

Return the response with section headings exactly: Workout Plan, Diet, Recovery.`;

    try {
      const reply = await callChat({ message: prompt, domain: "fitness" });
      const parsed = extractWorkoutDietRecovery(reply);
      setWorkoutPlan(parsed.workout);
      setDietPlan(parsed.diet);
      setRecoveryPlan(parsed.recovery);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "AI plan generation failed";
      setFitnessError(msg);
    } finally {
      setPlanGenerating(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="glass rounded-[30px] p-6 md:p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Fitness</p>
        <h1 className="mt-3 text-3xl font-semibold">Adaptive training for student schedules</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">
          Build a practical weekly routine, track progress, and keep recovery habits simple enough to maintain during
          classes.
        </p>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="glass rounded-[30px] p-6">
          <h2 className="text-xl font-semibold">Profile setup</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {Object.entries(profile).map(([key, value]) => (
              <label key={key} className="rounded-[20px] border border-white/10 bg-white/5 p-3 text-sm text-slate-300">
                <span className="mb-2 block capitalize">{key}</span>
                <input
                  className="w-full bg-transparent text-white outline-none"
                  value={value}
                  onChange={(event) => setProfile((current) => ({ ...current, [key]: event.target.value }))}
                />
              </label>
            ))}
          </div>

          <button
            onClick={() => void generatePlan()}
            disabled={planGenerating}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 font-semibold text-slate-950 disabled:opacity-60"
          >
            {planGenerating ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Dumbbell className="h-4 w-4" />}
            Generate AI Plan
          </button>

          <p className="mt-3 text-xs text-slate-400">Demo fallback appears until you generate a plan.</p>
        </div>

        <div className="grid gap-6">
          <div className="glass rounded-[30px] p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <Dumbbell className="h-5 w-5 text-cyan-300" /> Workout Plan
              </h2>
              <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-200">
                Adaptive plan
              </span>
            </div>

            {fitnessError ? (
              <div className="mt-4 rounded-[20px] border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-100">
                {fitnessError}
              </div>
            ) : null}

            {workoutPlan ? (
              <div className="mt-5 rounded-[24px] border border-white/10 bg-slate-950/40 p-4 text-sm text-slate-200">
                <pre className="whitespace-pre-wrap">{workoutPlan}</pre>
              </div>
            ) : (
              <div className="mt-5 grid gap-4 md:grid-cols-3">
                {demoWorkouts.map((day) => (
                  <article key={day.day} className="rounded-[24px] border border-white/10 bg-slate-950/40 p-4">
                    <p className="text-sm text-cyan-300">{day.day}</p>
                    <h3 className="mt-2 font-semibold">{day.focus}</h3>
                    <p className="mt-2 text-sm text-slate-300">{day.details}</p>
                    <p className="mt-4 text-xs uppercase tracking-[0.25em] text-slate-400">{day.duration}</p>
                  </article>
                ))}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-[24px] border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-2 text-cyan-300">
                <Flame className="h-4 w-4" /> <span className="text-sm">Streak:</span>
                <span className="text-sm font-semibold text-white">{streak} days</span>
              </div>
              <button
                onClick={() => setStreak((s) => s + 1)}
                className="ml-auto inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-violet-500 to-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:opacity-90 disabled:opacity-60"
                disabled={planGenerating}
              >
                Mark Workout Done
              </button>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="glass rounded-[30px] p-6">
              <div className="flex items-center gap-2 text-cyan-300">
                <Flame className="h-5 w-5" /> Streak
              </div>
              <p className="mt-4 text-4xl font-semibold">{streak} days</p>
              <p className="mt-2 text-sm text-slate-300">Keep the habit alive with low-friction sessions.</p>
            </div>

            <div className="glass rounded-[30px] p-6">
              <div className="flex items-center gap-2 text-violet-300">
                <Apple className="h-5 w-5" /> Diet
              </div>
              <div className="mt-4 text-sm text-slate-300">
                {dietPlan ? (
                  <pre className="whitespace-pre-wrap">{dietPlan}</pre>
                ) : (
                  <ul className="space-y-2">
                    <li>Greek yogurt + fruit after morning class</li>
                    <li>Chicken rice bowl for high-protein lunch</li>
                    <li>Oats + peanut butter for cheap calories</li>
                  </ul>
                )}
              </div>
            </div>

            <div className="glass rounded-[30px] p-6">
              <div className="flex items-center gap-2 text-emerald-300">
                <HeartPulse className="h-5 w-5" /> Recovery
              </div>
              <div className="mt-4 text-sm text-slate-300">
                {recoveryPlan ? (
                  <pre className="whitespace-pre-wrap">{recoveryPlan}</pre>
                ) : (
                  <ul className="space-y-2">
                    <li>7-8 hours sleep target</li>
                    <li>10-minute walk after long study blocks</li>
                    <li>Mobility reset on rest days</li>
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

