import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { UserError } from "./errors.js";
import { ROLES, LEVELS, fallbackReport } from "./validate.js";

const text = (v, max) => String(v ?? "").trim().slice(0, max);

/** `ai` is injected so tests can use a fake instead of the real model. */
export function createApp({ ai, clientUrl = "http://localhost:5173", maxPerHour = 60 }) {
  const app = express();
  app.set("trust proxy", 1); // behind Render's proxy
  app.use(cors({ origin: clientUrl }));
  app.use(express.json({ limit: "50kb" }));

  // protects the free Gemini quota from being drained
  const limiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: maxPerHour,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many requests from this network. Please try again later." },
  });

  const parseSetup = (body) => {
    const role = text(body?.role, 60);
    const level = text(body?.level, 20);
    if (!ROLES.includes(role)) throw new UserError("Please pick a valid role.");
    if (!LEVELS.includes(level)) throw new UserError("Please pick a valid level.");
    return { role, level };
  };

  app.get("/", (_req, res) => res.json({ status: "ok", service: "interview-avatar-api" }));
  app.get("/api/options", (_req, res) => res.json({ roles: ROLES, levels: LEVELS }));

  app.post("/api/start", limiter, async (req, res, next) => {
    try {
      const { role, level } = parseSetup(req.body);
      const count = Math.max(3, Math.min(7, Math.round(Number(req.body?.count) || 5)));
      res.json({ questions: await ai.start({ role, level, count }) });
    } catch (e) {
      next(e);
    }
  });

  app.post("/api/evaluate", limiter, async (req, res, next) => {
    try {
      const { role, level } = parseSetup(req.body);
      const question = text(req.body?.question, 500);
      const answer = text(req.body?.answer, 3000);
      if (!question) throw new UserError("Missing question.");
      if (answer.split(/\s+/).filter(Boolean).length < 2) throw new UserError("Please give an answer first (at least a few words).");
      res.json({ evaluation: await ai.evaluate({ role, level, question, answer }) });
    } catch (e) {
      next(e);
    }
  });

  app.post("/api/report", limiter, async (req, res, next) => {
    try {
      const { role, level } = parseSetup(req.body);
      const raw = Array.isArray(req.body?.items) ? req.body.items.slice(0, 10) : [];
      const items = raw
        .map((it) => ({
          question: text(it?.question, 500),
          answer: text(it?.answer, 3000),
          score: Math.max(0, Math.min(10, Math.round(Number(it?.score) || 0))),
        }))
        .filter((it) => it.question && it.answer);
      if (!items.length) throw new UserError("No answers to report on.");
      let report;
      try {
        report = await ai.report({ role, level, items });
      } catch (err) {
        console.error("report fell back:", err?.message);
        report = fallbackReport(items); // the user still gets a result if the AI is busy
      }
      res.json({ report });
    } catch (e) {
      next(e);
    }
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err?.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid request." });
    if (err?.type === "entity.too.large") return res.status(413).json({ error: "Request is too large." });
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status >= 500 && !(err instanceof UserError) ? "Something went wrong. Please try again." : err.message });
  });

  return app;
}
