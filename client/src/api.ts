import type { Evaluation, Report, Round, Setup } from "./types";

const BASE = (import.meta.env.VITE_API_URL as string | undefined) || "http://localhost:5003";

async function post<T>(path: string, body: unknown): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 150_000); // free servers can take a minute to wake up
  try {
    const res = await fetch(BASE + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    let data: { error?: string } & Record<string, unknown> = {};
    try {
      data = await res.json();
    } catch {
      /* not JSON */
    }
    if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
    return data as T;
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw new Error("That took too long. Please try again.");
    if (e instanceof TypeError) throw new Error("Cannot reach the server. If it was idle, wait a minute and try again.");
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  start: (s: Setup) => post<{ questions: string[] }>("/api/start", s).then((r) => r.questions),
  evaluate: (s: Setup, question: string, answer: string) =>
    post<{ evaluation: Evaluation }>("/api/evaluate", { role: s.role, level: s.level, question, answer }).then((r) => r.evaluation),
  report: (s: Setup, rounds: Round[]) =>
    post<{ report: Report }>("/api/report", {
      role: s.role,
      level: s.level,
      items: rounds.map((r) => ({ question: r.question, answer: r.answer, score: r.evaluation.score })),
    }).then((r) => r.report),
};
