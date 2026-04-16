import type { Flashcard, QuizQuestion, SideHustle, WorkoutDay } from "@/types";

export const demoFlashcards: Flashcard[] = [
  { id: "f1", type: "cloze", front: "The mitochondria is the {{powerhouse}} of the cell.", back: "Powerhouse" },
  { id: "f2", type: "concept", front: "Explain spaced repetition.", back: "A review system that increases intervals as recall improves." },
];

export const demoQuiz: QuizQuestion[] = [
  { id: "q1", type: "mcq", prompt: "Which study method improves retention most over time?", options: ["Passive rereading", "Spaced repetition", "Highlighting only", "Cramming"], answer: "Spaced repetition" },
  { id: "q2", type: "short", prompt: "Why does active recall work?", answer: "It forces the brain to retrieve information, strengthening memory pathways." },
];

export const demoWorkouts: WorkoutDay[] = [
  { day: "Monday", focus: "Strength foundations", duration: "45 min", details: "Goblet squats, incline push-ups, rows, planks, and cooldown mobility." },
  { day: "Wednesday", focus: "Conditioning", duration: "30 min", details: "Low-impact intervals with bike, brisk walk, and core activation." },
  { day: "Friday", focus: "Full-body progression", duration: "50 min", details: "Split squats, shoulder press, hinges, carries, and stretching." },
];

export const demoHustles: SideHustle[] = [
  { id: "h1", title: "AI note summarizer service", fit: "Strong for students with writing and study experience.", income: "$80-$250/week" },
  { id: "h2", title: "Short-form content repurposing", fit: "Great if you understand social media and editing basics.", income: "$120-$400/week" },
  { id: "h3", title: "Virtual tutoring micro-gigs", fit: "Best for subject-specific strengths and communication skills.", income: "$15-$30/hour" },
];

