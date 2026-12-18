export type Mood = "happy" | "neutral" | "concerned";
export type AvatarState = "idle" | "speaking" | "listening" | "thinking";

export interface Evaluation {
  score: number;
  mood: Mood;
  feedback: string;
  improvement: string;
  sampleAnswer: string;
}

export interface Report {
  overall: number;
  verdict: string;
  summary: string;
  strengths: string[];
  improvements: string[];
  tips: string[];
}

export interface Round {
  question: string;
  answer: string;
  evaluation: Evaluation;
}

export interface Setup {
  role: string;
  level: string;
  count: number;
}
