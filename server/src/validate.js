export const ROLES = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Java Developer",
  "Data Analyst",
  "Fresher (HR round)",
];
export const LEVELS = ["Fresher", "Intermediate"];

const strings = (arr, max, len = 300) =>
  (Array.isArray(arr) ? arr : [])
    .map((x) => String(x ?? "").trim().slice(0, len))
    .filter(Boolean)
    .slice(0, max);

export const moodFor = (score) => (score >= 7 ? "happy" : score >= 4 ? "neutral" : "concerned");

export function normalizeQuestions(raw, count) {
  const qs = strings(raw?.questions, count, 400);
  if (qs.length < Math.min(count, 3)) throw new Error("AI returned too few questions");
  return qs;
}

export function normalizeEvaluation(raw) {
  if (!raw || typeof raw !== "object") throw new Error("AI returned an invalid response");
  const score = Math.max(0, Math.min(10, Math.round(Number(raw.score) || 0)));
  return {
    score,
    mood: moodFor(score),
    feedback: String(raw.feedback || "").trim().slice(0, 800),
    improvement: String(raw.improvement || "").trim().slice(0, 500),
    sampleAnswer: String(raw.sampleAnswer || "").trim().slice(0, 1200),
  };
}

export function normalizeReport(raw, overall) {
  return {
    overall,
    verdict: String(raw?.verdict || "").trim().slice(0, 60),
    summary: String(raw?.summary || "").trim().slice(0, 900),
    strengths: strings(raw?.strengths, 4),
    improvements: strings(raw?.improvements, 4),
    tips: strings(raw?.tips, 4),
  };
}

export const overallScore = (items) =>
  items.length ? Math.round((items.reduce((a, b) => a + b.score, 0) / items.length) * 10) : 0;

/** Used when the AI is unavailable at the end, so the user still gets a report. */
export function fallbackReport(items) {
  const overall = overallScore(items);
  const verdict = overall >= 70 ? "Strong performance" : overall >= 45 ? "Good start" : "Needs more practice";
  return {
    overall,
    verdict,
    summary: `You answered ${items.length} questions and scored ${overall} out of 100. The detailed AI summary is not available right now, but your feedback for each question is below.`,
    strengths: [],
    improvements: [],
    tips: ["Re-read the feedback on each question and practise those answers out loud."],
  };
}
