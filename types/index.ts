export type AppDomain = "global" | "study" | "fitness" | "earn";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

export type Flashcard = {
  id: string;
  type: "cloze" | "concept";
  front: string;
  back: string;
};

export type QuizQuestion = {
  id: string;
  type: "mcq" | "short";
  prompt: string;
  options?: string[];
  answer: string;
};

export type WorkoutDay = {
  day: string;
  focus: string;
  duration: string;
  details: string;
};

export type SideHustle = {
  id: string;
  title: string;
  fit: string;
  income: string;
};

