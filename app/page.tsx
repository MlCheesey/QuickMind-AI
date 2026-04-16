import Link from "next/link";
import { ArrowRight, Bot, Brain, Dumbbell, PiggyBank, Sparkles, UploadCloud } from "lucide-react";
import { ProUpgradeModal } from "@/components/pro-upgrade-modal";

const features = [
  { title: "Study", description: "Omni-Tutor chat, flashcards, quizzes, notes, PDFs, and YouTube context in one place.", icon: Brain },
  { title: "Fitness", description: "AI-generated workouts, adaptive plans, recovery tracking, and student-friendly meal ideas.", icon: Dumbbell },
  { title: "Earn", description: "Skill analysis, side hustle ideas, gap-mode tasks, and a lightweight earnings tracker.", icon: PiggyBank },
];

const previews = [
  { title: "Omni-Tutor", body: "Switch from direct answers to Socratic tutor mode, tune the ELI5 depth, and turn notes into study assets.", icon: Bot },
  { title: "Weekly Fitness Plan", body: "Generate a realistic routine from your goals, injuries, schedule, and progress signals.", icon: Sparkles },
  { title: "Resource Vault", body: "Upload PDFs, save YouTube links, and keep your second-brain notes stored in one system.", icon: UploadCloud },
];

export default function Home() {
  return (
    <main className="grid-glow min-h-screen overflow-hidden px-4 pb-20 pt-6 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="glass flex items-center justify-between rounded-full px-4 py-3 text-sm text-slate-300">
          <p className="flex items-center gap-2 uppercase tracking-[0.3em] text-cyan-300"><Sparkles className="h-4 w-4" />QuickMind AI</p>
          <div className="hidden items-center gap-3 sm:flex">
            <Link href="/login" className="rounded-full border border-white/10 px-4 py-2 hover:bg-white/5">Log in</Link>
            <ProUpgradeModal />
          </div>
        </div>
        <section className="relative px-2 py-20 md:py-28">
          <div className="absolute inset-x-0 top-12 -z-10 mx-auto h-64 max-w-3xl rounded-full bg-violet-500/20 blur-3xl" />
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-6 inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-100">127+ students waiting for launch access</div>
            <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl md:text-7xl"><span className="gradient-text">QuickMind AI</span></h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-300 sm:text-xl">Run your entire student life with AI.</p>
            <p className="mx-auto mt-4 max-w-3xl text-base leading-8 text-slate-400 sm:text-lg">Study smarter, train consistently, and unlock earning opportunities from one premium student dashboard.</p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/signup" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-slate-950 transition hover:scale-[1.01]">Get Started<ArrowRight className="h-4 w-4" /></Link>
              <ProUpgradeModal />
            </div>
          </div>
        </section>
        <section className="grid gap-5 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return <article key={feature.title} className="glass rounded-[28px] p-6 transition hover:-translate-y-1"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-cyan-200"><Icon className="h-6 w-6" /></div><h2 className="mt-5 text-xl font-semibold">{feature.title}</h2><p className="mt-3 text-sm leading-7 text-slate-300">{feature.description}</p></article>;
          })}
        </section>
        <section className="mt-10 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <div className="glass rounded-[32px] p-6 md:p-8">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5"><div><p className="text-sm uppercase tracking-[0.3em] text-violet-200">Live product preview</p><h3 className="mt-2 text-2xl font-semibold">A calm, modern command center for student life</h3></div><div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-200">Vercel-ready</div></div>
            <div className="mt-6 grid gap-4 md:grid-cols-3">{previews.map((preview) => { const Icon = preview.icon; return <div key={preview.title} className="rounded-[24px] border border-white/10 bg-slate-950/60 p-5"><Icon className="h-6 w-6 text-cyan-300" /><h4 className="mt-4 font-semibold">{preview.title}</h4><p className="mt-2 text-sm leading-7 text-slate-300">{preview.body}</p></div>; })}</div>
          </div>
          <div className="glass rounded-[32px] p-6 md:p-8">
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Social proof</p>
            <h3 className="mt-3 text-3xl font-semibold">127+ students waiting</h3>
            <p className="mt-4 text-sm leading-7 text-slate-300">Early users want one place for classes, health, and income goals instead of five disconnected tools.</p>
            <div className="mt-8 grid gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">&quot;The study + fitness combo feels like a real student OS.&quot;</div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">&quot;The earn tab gave me ideas I could start this week.&quot;</div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

