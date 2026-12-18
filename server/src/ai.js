import { GoogleGenAI } from "@google/genai";
import { UserError } from "./errors.js";
import { startPrompt, evaluatePrompt, reportPrompt } from "./prompts.js";
import { normalizeQuestions, normalizeEvaluation, normalizeReport, overallScore } from "./validate.js";

// Tried in order. Set GEMINI_MODEL to force a specific one first.
const MODEL_FALLBACKS = ["gemini-3.5-flash-lite", "gemini-3.5-flash"];
const MAX_ATTEMPTS = 5; // retries when Google says the model is busy
const REQUEST_TIMEOUT_MS = 30000;

const isModelMissing = (e) => e?.status === 404 || /not found|not supported|is not found/i.test(String(e?.message));
const isOverloaded = (e) =>
  e?.timedOut || [500, 502, 503, 504].includes(e?.status) || /overloaded|unavailable|high demand/i.test(String(e?.message));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const withTimeout = (promise, ms) => {
  let timer;
  const t = new Promise((_, rej) => {
    timer = setTimeout(() => rej(Object.assign(new Error("Request timed out"), { timedOut: true })), ms);
  });
  return Promise.race([promise, t]).finally(() => clearTimeout(timer));
};

async function askJson(prompt, temperature = 0.6) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new UserError("Server is missing GEMINI_API_KEY.", 500);
  const ai = new GoogleGenAI({ apiKey });
  const models = [...new Set([process.env.GEMINI_MODEL, ...MODEL_FALLBACKS].filter(Boolean))];

  let lastError;
  for (const model of models) {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      try {
        const res = await withTimeout(
          ai.models.generateContent({ model, contents: prompt, config: { responseMimeType: "application/json", temperature } }),
          REQUEST_TIMEOUT_MS
        );
        const text = (res.text || "").replace(/^```json|```$/gm, "").trim();
        return JSON.parse(text);
      } catch (err) {
        lastError = err;
        console.error(`[gemini] model=${model} attempt=${attempt} status=${err?.status} timedOut=${!!err?.timedOut} message=${String(err?.message).slice(0, 200)}`);
        if (isModelMissing(err) || err?.timedOut) break;
        if (isOverloaded(err)) {
          if (attempt < MAX_ATTEMPTS) await sleep(attempt * 2500);
          continue;
        }
        if (err?.status === 429) throw new UserError("AI is busy right now (rate limit). Try again in a minute.", 429);
        if (err?.status === 401 || err?.status === 403) throw new UserError("AI key was rejected. Check GEMINI_API_KEY.", 500);
        if (err instanceof SyntaxError) throw new UserError("AI returned an unreadable answer. Please try again.", 502);
        throw err;
      }
    }
  }
  if (isOverloaded(lastError)) throw new UserError("The AI service is very busy right now. Please try again in a minute.", 503);
  throw lastError;
}

export const gemini = {
  async start({ role, level, count }) {
    return normalizeQuestions(await askJson(startPrompt(role, level, count), 0.9), count);
  },
  async evaluate({ role, level, question, answer }) {
    return normalizeEvaluation(await askJson(evaluatePrompt(role, level, question, answer), 0.3));
  },
  async report({ role, level, items }) {
    return normalizeReport(await askJson(reportPrompt(role, level, items), 0.4), overallScore(items));
  },
};
