"use client";

import { useMemo, useState } from "react";
import {
  Bot,
  Brain,
  FileUp,
  Link2,
  LoaderCircle,
  NotebookPen,
  Sparkles,
} from "lucide-react";
import type { ChatMessage } from "@/types";

type CardBlock = { id: string; label?: string; content: string };

function splitIntoBlocks(text: string) {
  const normalized = text.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  // Prefer splitting by "Cloze"/"Concept" boundaries for flashcards.
  const boundary = normalized.split(/\n(?=\s*(?:Cloze|Concept)\b)/i).filter(Boolean);
  if (boundary.length > 1) return boundary.map((s) => s.trim());

  // Fallback: split by blank lines.
  return normalized
    .split(/\n\s*\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function extractNumberedSections(reply: string) {
  const text = reply.replace(/\r\n/g, "\n");

  const headingRegex = /^\s*([1-4])\s*[\.\)]\s*(.*)$/gm;
  const matches = Array.from(text.matchAll(headingRegex));
  const byNumber = new Map<number, { start: number; end: number }>();

  if (matches.length >= 1) {
    const entries = matches
      .map((m) => ({
        num: Number(m[1]),
        start: m.index ?? 0,
        headingLen: m[0].length,
      }))
      .filter((e) => e.num >= 1 && e.num <= 4)
      .sort((a, b) => a.start - b.start);

    for (let i = 0; i < entries.length; i++) {
      const current = entries[i];
      const nextStart = i + 1 < entries.length ? entries[i + 1].start : text.length;
      byNumber.set(current.num, { start: current.start + current.headingLen, end: nextStart });
    }
  }

  const get = (n: number) => {
    const range = byNumber.get(n);
    if (!range) return "";
    const part = text.slice(range.start, range.end).trim();
    return part;
  };

  const summary = get(1);
  const flashcards = get(2);
  const quiz = get(3);
  const plan = get(4);

  // If parsing failed, at least show something in Summary/Plan.
  if (!summary && !flashcards && !quiz && !plan) {
    return { summary: text.trim(), flashcards: "", quiz: "", plan: "" };
  }

  return { summary, flashcards, quiz, plan };
}

function parseFlashcards(reply: string): CardBlock[] {
  const blocks = splitIntoBlocks(reply).slice(0, 10);
  return blocks.map((content, i) => {
    const labelMatch = content.match(/^\s*(Cloze|Concept)\b/i);
    return {
      id: `fc-${i}-${content.length}`,
      label: labelMatch ? labelMatch[1] : undefined,
      content,
    };
  });
}

function parseQuiz(reply: string): CardBlock[] {
  const normalized = reply.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  // Split by numbered questions if present.
  const parts = normalized.split(/\n(?=\s*(?:\d+[\.)]|Q\s*\d+|Question\s*\d+)\b)/i);
  const blocks = parts.length > 1 ? parts : splitIntoBlocks(normalized);

  return blocks
    .map((content, i) => ({ id: `q-${i}-${content.length}`, content: content.trim() }))
    .filter((b) => b.content.length > 0)
    .slice(0, 8);
}

async function callChat(payload: {
  message: string;
  tutorMode?: boolean;
  eli5Level?: number;
  domain: "study" | "fitness" | "earn" | "global";
  context?: Array<{ role: "system" | "user" | "assistant"; content: string }>;
}) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: payload.message,
      domain: payload.domain,
      tutorMode: payload.tutorMode,
      eli5Level: payload.eli5Level,
      context: payload.context,
    }),
  });

  const data = (await response.json()) as { reply?: string; error?: string };
  if (!response.ok) {
    throw new Error(data.error ?? "AI request failed");
  }
  if (!data.reply) throw new Error("AI returned empty reply");
  return data.reply;
}

export default function StudyPage() {
  const [mode, setMode] = useState<"normal" | "tutor">("normal");
  const [message, setMessage] = useState("");
  const [eli5Level, setEli5Level] = useState(2);
  const [youtubeLink, setYoutubeLink] = useState("");
  const [studyText, setStudyText] = useState("");
  const [notes, setNotes] = useState(
    "# Exam prep\n\n- Active recall for biology\n- Revise osmosis and respiration\n- Build a quiz from these notes",
  );
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "study-welcome",
      role: "assistant",
      content: "I’m your Omni-Tutor. Send a topic, upload context, or switch to Tutor Mode for guided reasoning.",
      createdAt: new Date().toISOString(),
    },
  ]);
  const [pending, setPending] = useState(false);

  const [studyGenerating, setStudyGenerating] = useState(false);
  const [flashcardsGenerating, setFlashcardsGenerating] = useState(false);
  const [quizGenerating, setQuizGenerating] = useState(false);
  const [studyError, setStudyError] = useState<string | null>(null);

  const [studySummary, setStudySummary] = useState<string>("");
  const [studyFlashcards, setStudyFlashcards] = useState<CardBlock[]>([]);
  const [studyQuiz, setStudyQuiz] = useState<CardBlock[]>([]);
  const [studyPlan, setStudyPlan] = useState<string>("");

  const noteLinks = useMemo(
    () =>
      ["Active recall", "Biology exam", "Respiration", "Osmosis"].filter((item) =>
        notes.toLowerCase().includes(item.toLowerCase().split(" ")[0]),
      ),
    [notes],
  );

  async function sendMessage() {
    if (!message.trim() || pending) return;

    const nextUserMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: message,
      createdAt: new Date().toISOString(),
    };

    setMessages((current) => [...current, nextUserMessage]);
    setMessage("");
    setPending(true);
    setStudyError(null);

    try {
      const reply = await callChat({
        message: nextUserMessage.content,
        domain: "study",
        tutorMode: mode === "tutor",
        eli5Level,
        context: [
          { role: "system", content: `Notes context: ${notes}` },
          { role: "system", content: `YouTube link: ${youtubeLink || "none"}` },
          // Keep the last few messages as context.
          ...messages.slice(-4).map((m) => ({ role: m.role, content: m.content })),
        ],
      });

      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: reply,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Something went wrong";
      setStudyError(msg);
    } finally {
      setPending(false);
    }
  }

  function buildStudyContext() {
    return [
      { role: "system" as const, content: `YouTube link: ${youtubeLink || "none"}` },
      { role: "system" as const, content: `Text content:\n${studyText || "none"}` },
      { role: "system" as const, content: `Second brain notes:\n${notes}` },
    ];
  }

  async function generateStudySystem() {
    if (!youtubeLink.trim() && !studyText.trim()) {
      setStudyError("Add a YouTube link or paste some study text first.");
      return;
    }

    setStudyGenerating(true);
    setStudyError(null);

    try {
      const prompt = `From this content, generate:

1. Summary
2. 5 flashcards (cloze + concept)
3. 5-question quiz (MCQ + answers)
4. Simple study plan`;

      const reply = await callChat({
        message: prompt,
        domain: "study",
        tutorMode: mode === "tutor",
        eli5Level,
        context: buildStudyContext(),
      });

      const parsed = extractNumberedSections(reply);
      setStudySummary(parsed.summary);
      setStudyFlashcards(parseFlashcards(parsed.flashcards));
      setStudyQuiz(parseQuiz(parsed.quiz));
      setStudyPlan(parsed.plan);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "AI generation failed";
      setStudyError(msg);
    } finally {
      setStudyGenerating(false);
    }
  }

  async function generateFlashcards() {
    if (!youtubeLink.trim() && !studyText.trim()) {
      setStudyError("Add a YouTube link or paste some study text first.");
      return;
    }

    setFlashcardsGenerating(true);
    setStudyError(null);

    try {
      const prompt = `From this content, generate:

2. 5 flashcards (cloze + concept)`;

      const reply = await callChat({
        message: prompt,
        domain: "study",
        tutorMode: mode === "tutor",
        eli5Level,
        context: buildStudyContext(),
      });

      // If the model includes numbering, try to extract; otherwise parse as-is.
      const parsed = extractNumberedSections(`1. Summary\n2. ${reply}`);
      setStudyFlashcards(parseFlashcards(parsed.flashcards || reply));
    } catch (e) {
      const msg = e instanceof Error ? e.message : "AI flashcards generation failed";
      setStudyError(msg);
    } finally {
      setFlashcardsGenerating(false);
    }
  }

  async function generateQuiz() {
    if (!youtubeLink.trim() && !studyText.trim()) {
      setStudyError("Add a YouTube link or paste some study text first.");
      return;
    }

    setQuizGenerating(true);
    setStudyError(null);

    try {
      const prompt = `From this content, generate:

3. 5-question quiz (MCQ + answers)`;

      const reply = await callChat({
        message: prompt,
        domain: "study",
        tutorMode: mode === "tutor",
        eli5Level,
        context: buildStudyContext(),
      });

      const parsed = extractNumberedSections(`1. Summary\n3. ${reply}`);
      setStudyQuiz(parseQuiz(parsed.quiz || reply));
    } catch (e) {
      const msg = e instanceof Error ? e.message : "AI quiz generation failed";
      setStudyError(msg);
    } finally {
      setQuizGenerating(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="glass rounded-[30px] p-6 md:p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Study</p>
        <h1 className="mt-3 text-3xl font-semibold">Omni-Tutor system</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">
          Chat with QuickMind AI, upload supporting materials, save second-brain notes, and instantly turn ideas into
          flashcards and quizzes.
        </p>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="glass rounded-[30px] p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <Bot className="h-5 w-5 text-cyan-300" /> Omni-Tutor chat
              </h2>
              <p className="mt-1 text-sm text-slate-300">Normal mode gives direct answers. Tutor mode nudges you with Socratic questions.</p>
            </div>
            <div className="flex gap-2 rounded-full border border-white/10 bg-white/5 p-1 text-sm">
              <button
                onClick={() => setMode("normal")}
                className={`rounded-full px-4 py-2 ${mode === "normal" ? "bg-white text-slate-950" : "text-slate-300"}`}
              >
                Normal
              </button>
              <button
                onClick={() => setMode("tutor")}
                className={`rounded-full px-4 py-2 ${mode === "tutor" ? "bg-white text-slate-950" : "text-slate-300"}`}
              >
                Tutor Mode
              </button>
            </div>
          </div>

          <div className="mt-5 rounded-[24px] border border-white/10 bg-slate-950/40 p-4">
            <div className="mb-3 flex items-center justify-between text-sm text-slate-300">
              <span>ELI5 slider</span>
              <span>{eli5Level}/5</span>
            </div>
            <input
              className="w-full accent-cyan-300"
              type="range"
              min="1"
              max="5"
              value={eli5Level}
              onChange={(event) => setEli5Level(Number(event.target.value))}
            />
          </div>

          {studyError ? (
            <div className="mt-4 rounded-[20px] border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-100">
              {studyError}
            </div>
          ) : null}

          <div className="soft-scrollbar mt-5 h-[360px] space-y-4 overflow-y-auto rounded-[24px] border border-white/10 bg-slate-950/35 p-4">
            {messages.map((entry) => (
              <div
                key={entry.id}
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-7 ${
                  entry.role === "assistant" ? "glass text-slate-100" : "ml-auto bg-white text-slate-950"
                }`}
              >
                {entry.content}
              </div>
            ))}
          </div>

          <div className="mt-4 flex gap-3 rounded-[24px] border border-white/10 bg-white/5 p-2">
            <input
              className="flex-1 bg-transparent px-3 py-3 outline-none"
              value={message}
              placeholder="Ask about a topic, concept, or uploaded material..."
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void sendMessage();
                }
              }}
            />
            <button
              onClick={() => void sendMessage()}
              disabled={pending}
              className="rounded-2xl bg-gradient-to-r from-violet-500 to-cyan-400 px-5 py-3 font-semibold text-slate-950 disabled:opacity-60"
            >
              {pending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : "Send"}
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass rounded-[30px] p-6">
            <h3 className="flex items-center gap-2 text-lg font-semibold">
              <FileUp className="h-5 w-5 text-cyan-300" /> Multimodal input
            </h3>
            <p className="mt-2 text-sm leading-7 text-slate-300">
              Prototype upload flow for PDFs and learning resources. Hook this to Supabase Storage in production.
            </p>

            <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-[24px] border border-dashed border-white/15 bg-white/5 px-4 py-8 text-center text-sm text-slate-300">
              Upload PDF
              <input type="file" accept="application/pdf" className="hidden" />
            </label>

            <div className="mt-4 rounded-[20px] border border-white/10 bg-slate-950/40 p-3">
              <label className="mb-2 flex items-center gap-2 text-sm text-slate-300">
                <Link2 className="h-4 w-4" /> YouTube link
              </label>
              <input
                className="w-full bg-transparent outline-none"
                placeholder="https://youtube.com/watch?v=..."
                value={youtubeLink}
                onChange={(event) => setYoutubeLink(event.target.value)}
              />
            </div>

            <textarea
              className="mt-4 min-h-[120px] w-full rounded-[20px] border border-white/10 bg-slate-950/40 p-3 text-sm outline-none"
              placeholder="Or paste study text here (notes, transcript, etc.)"
              value={studyText}
              onChange={(event) => setStudyText(event.target.value)}
            />

            <button
              onClick={() => void generateStudySystem()}
              disabled={studyGenerating}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-500 to-cyan-400 px-5 py-3 font-semibold text-slate-950 disabled:opacity-60"
            >
              {studyGenerating ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Generate Study System
            </button>
          </div>

          <div className="glass rounded-[30px] p-6">
            <h3 className="flex items-center gap-2 text-lg font-semibold">
              <Sparkles className="h-5 w-5 text-violet-300" /> Summary
            </h3>
            <div className="mt-4 rounded-[20px] border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
              {studySummary ? <pre className="whitespace-pre-wrap">{studySummary}</pre> : <p className="text-slate-400">Generate to see a summary.</p>}
            </div>
          </div>

          <div className="glass rounded-[30px] p-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 text-lg font-semibold">
                <Sparkles className="h-5 w-5 text-violet-300" /> Flashcards
              </h3>
              <button
                onClick={() => void generateFlashcards()}
                disabled={flashcardsGenerating}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-100 transition hover:bg-white/10 disabled:opacity-60"
              >
                {flashcardsGenerating ? <LoaderCircle className="h-4 w-4 animate-spin" /> : "Generate"}
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              {studyFlashcards.length ? (
                studyFlashcards.map((card) => (
                  <div key={card.id} className="rounded-[20px] border border-white/10 bg-white/5 p-4">
                    {card.label ? <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">{card.label}</p> : null}
                    <pre className="mt-2 whitespace-pre-wrap font-medium text-slate-100">{card.content}</pre>
                  </div>
                ))
              ) : (
                <p className="text-slate-400">Flashcards will appear here after AI generation.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
        <div className="glass rounded-[30px] p-6">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <NotebookPen className="h-5 w-5 text-cyan-300" /> Second brain notes
          </h2>
          <p className="mt-2 text-sm text-slate-300">Markdown-friendly notes editor with simple auto-link suggestions.</p>
          <textarea
            className="mt-5 min-h-[280px] w-full rounded-[24px] border border-white/10 bg-slate-950/40 p-4 outline-none"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
          <div className="mt-4 flex flex-wrap gap-2 text-sm text-slate-300">
            {noteLinks.map((item) => (
              <span key={item} className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-cyan-100">
                Linked: {item}
              </span>
            ))}
          </div>

          <div className="mt-6 rounded-[26px] border border-white/10 bg-white/5 p-5">
            <h3 className="flex items-center gap-2 text-lg font-semibold">
              <Sparkles className="h-5 w-5 text-cyan-300" /> Study Plan
            </h3>
            <div className="mt-3 text-sm text-slate-200">
              {studyPlan ? <pre className="whitespace-pre-wrap">{studyPlan}</pre> : <p className="text-slate-400">Generate a plan to get a step-by-step routine.</p>}
            </div>
          </div>
        </div>

        <div className="glass rounded-[30px] p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <Brain className="h-5 w-5 text-violet-300" /> Quiz generator
            </h2>
            <button
              onClick={() => void generateQuiz()}
              disabled={quizGenerating}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-100 transition hover:bg-white/10 disabled:opacity-60"
            >
              {quizGenerating ? <LoaderCircle className="h-4 w-4 animate-spin" /> : "Generate"}
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {studyQuiz.length ? (
              studyQuiz.map((q, idx) => (
                <div key={q.id} className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Question {idx + 1}</p>
                  <pre className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-200">{q.content}</pre>
                </div>
              ))
            ) : (
              <p className="text-slate-400">AI-generated quiz questions will appear here.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

