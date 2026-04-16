import { NextResponse } from "next/server";
import { buildSystemPrompt, getGroqClient } from "@/lib/groq";
import type { AppDomain } from "@/types";

type RequestPayload = {
  message?: string;
  domain?: AppDomain;
  tutorMode?: boolean;
  eli5Level?: number;
  context?: Array<{ role?: string; content?: string }>;
};

export async function POST(request: Request) {
  const body = (await request.json()) as RequestPayload;
  const message = body.message?.trim();

  if (!message) {
    return NextResponse.json({ error: "Message is required." }, { status: 400 });
  }

  const domain = body.domain ?? "global";
  const groq = getGroqClient();

  if (!groq) {
    return NextResponse.json({ reply: `Demo mode: QuickMind AI would answer your ${domain} request here. Add GROQ_API_KEY to enable live completions. You asked: ${message}` });
  }

  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0.7,
    messages: [
      { role: "system", content: buildSystemPrompt(domain, body.tutorMode, body.eli5Level) },
      ...((body.context ?? [])
        .slice(-6)
        .map((entry) => {
          const role = entry.role === "assistant" ? "assistant" : entry.role === "system" ? "system" : "user";
          return { role, content: entry.content ?? "" };
        }) as Array<{ role: "user" | "assistant" | "system"; content: string }>),
      { role: "user", content: message },
    ],
  });

  const reply = completion.choices[0]?.message?.content ?? "No response generated.";
  return NextResponse.json({ reply });
}

