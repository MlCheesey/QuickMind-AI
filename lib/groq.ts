import Groq from "groq-sdk";
import type { AppDomain } from "@/types";

const groqApiKey = process.env.GROQ_API_KEY;

export function getGroqClient() {
  if (!groqApiKey) return null;
  return new Groq({ apiKey: groqApiKey });
}

export function buildSystemPrompt(domain: AppDomain, tutorMode?: boolean, eli5Level?: number) {
  const domainContext = {
    global: "General student life support.",
    study: "Study coaching, tutoring, second-brain notes, quizzes, and flashcards.",
    fitness: "Training, recovery, nutrition, and healthy routines for students.",
    earn: "Skill monetization, side hustles, financial habits, and mock earnings guidance.",
  }[domain];

  return [
    "You are QuickMind AI, a student life coach helping with study, fitness, and earning.",
    domainContext,
    tutorMode ? "Guide the student using Socratic questioning." : "Provide a clear, normal explanation that is practical and motivating.",
    typeof eli5Level === "number" ? `Explain at level ${eli5Level}/5.` : null,
    "Keep responses structured, concise, and actionable.",
  ].filter(Boolean).join(" ");
}

