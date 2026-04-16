# QuickMind AI

QuickMind AI is a modern AI-powered student life web app built with Next.js App Router, Tailwind CSS, Supabase, and Groq.

## Features

- Beautiful dark landing page with glassmorphism sections
- Email/password auth flow with a demo fallback when Supabase is not configured
- Protected dashboard with Study, Fitness, and Earn tabs
- Global floating AI chatbot on every page
- Groq-powered `/api/chat` route with OpenAI-compatible SDK usage
- Supabase-ready schema for profiles, notes, chats, workouts, and skills
- Vercel-friendly environment setup

## Setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local`
3. Add your Groq and Supabase keys
4. Run the app: `npm run dev`

## Supabase

Apply `supabase/schema.sql` in your Supabase SQL editor, then create a storage bucket for uploaded study files.

## Notes

- Without Supabase env vars, the app runs in demo mode so the UI remains usable.
- Without `GROQ_API_KEY`, the API route returns a deterministic demo response.

