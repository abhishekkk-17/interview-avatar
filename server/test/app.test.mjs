import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { normalizeEvaluation, normalizeQuestions, moodFor, fallbackReport } from "../src/validate.js";

const seen = [];
const fakeAi = {
  start: async (i) => (seen.push(i), ["Q1?", "Q2?", "Q3?"]),
  evaluate: async (i) => (seen.push(i), normalizeEvaluation({ score: 8, feedback: "Nice.", improvement: "Add a number.", sampleAnswer: "Example." })),
  report: async () => ({ overall: 80, verdict: "Strong", summary: "Good.", strengths: ["a"], improvements: ["b"], tips: ["c"] }),
};

async function withServer(ai, opts, fn) {
  const server = createApp({ ai, ...opts }).listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  try { await fn(base); } finally { server.close(); }
}
const post = (base, path, body) =>
  fetch(base + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
const setup = { role: "Frontend Developer", level: "Fresher" };

test("health and options", () => withServer(fakeAi, {}, async (base) => {
  assert.equal((await (await fetch(base + "/")).json()).status, "ok");
  const o = await (await fetch(base + "/api/options")).json();
  assert.ok(o.roles.includes("Frontend Developer"));
}));

test("start returns questions and clamps count", () => withServer(fakeAi, {}, async (base) => {
  const r = await post(base, "/api/start", { ...setup, count: 99 });
  assert.equal(r.status, 200);
  assert.deepEqual((await r.json()).questions, ["Q1?", "Q2?", "Q3?"]);
  assert.equal(seen.at(-1).count, 7);
}));

test("start rejects unknown role or level", () => withServer(fakeAi, {}, async (base) => {
  assert.equal((await post(base, "/api/start", { role: "Wizard", level: "Fresher" })).status, 400);
  assert.equal((await post(base, "/api/start", { role: "Frontend Developer", level: "God" })).status, 400);
}));

test("evaluate works and rejects empty answers", () => withServer(fakeAi, {}, async (base) => {
  const ok = await post(base, "/api/evaluate", { ...setup, question: "Q1?", answer: "I built a React app with hooks." });
  const body = await ok.json();
  assert.equal(body.evaluation.score, 8);
  assert.equal(body.evaluation.mood, "happy");
  assert.equal((await post(base, "/api/evaluate", { ...setup, question: "Q1?", answer: "  " })).status, 400);
  assert.equal((await post(base, "/api/evaluate", { ...setup, question: "", answer: "hello there friend" })).status, 400);
}));

test("report uses the AI when available", () => withServer(fakeAi, {}, async (base) => {
  const r = await post(base, "/api/report", { ...setup, items: [{ question: "Q", answer: "A long answer here", score: 8 }] });
  assert.equal((await r.json()).report.verdict, "Strong");
}));

test("report falls back to a local summary when the AI fails", () => {
  const broken = { ...fakeAi, report: async () => { throw new Error("busy"); } };
  return withServer(broken, {}, async (base) => {
    const r = await post(base, "/api/report", { ...setup, items: [{ question: "Q", answer: "An answer", score: 9 }, { question: "Q2", answer: "Another", score: 5 }] });
    assert.equal(r.status, 200);
    assert.equal((await r.json()).report.overall, 70);
  });
});

test("report with no answers is a 400", () => withServer(fakeAi, {}, async (base) => {
  assert.equal((await post(base, "/api/report", { ...setup, items: [] })).status, 400);
}));

test("rate limit kicks in", () => withServer(fakeAi, { maxPerHour: 2 }, async (base) => {
  await post(base, "/api/start", setup);
  await post(base, "/api/start", setup);
  assert.equal((await post(base, "/api/start", setup)).status, 429);
}));

test("bad JSON is a 400 and AI errors do not leak details", async () => {
  const leaky = { ...fakeAi, start: async () => { throw new Error("secret internal detail"); } };
  await withServer(leaky, {}, async (base) => {
    const bad = await fetch(base + "/api/start", { method: "POST", headers: { "content-type": "application/json" }, body: "{nope" });
    assert.equal(bad.status, 400);
    const r = await post(base, "/api/start", setup);
    assert.equal(r.status, 500);
    assert.ok(!(await r.text()).includes("secret"));
  });
});

test("normalizers clamp and validate", () => {
  assert.equal(normalizeEvaluation({ score: 99 }).score, 10);
  assert.equal(normalizeEvaluation({ score: -3 }).score, 0);
  assert.equal(moodFor(3), "concerned");
  assert.equal(moodFor(5), "neutral");
  assert.throws(() => normalizeQuestions({ questions: ["only one"] }, 5));
  assert.equal(fallbackReport([{ score: 10 }]).overall, 100);
});
