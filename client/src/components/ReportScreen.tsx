import type { Report, Round } from "../types";
import { Btn, ScoreRing } from "./ui";

function List({ title, items, accent }: { title: string; items: string[]; accent: string }) {
  if (!items.length) return null;
  return (
    <div className="rounded-3xl border border-line bg-panel p-6">
      <h3 className="font-serif text-2xl">{title}</h3>
      <ul className="mt-3 space-y-2 text-ink/75">
        {items.map((s, i) => (
          <li key={i} className="flex gap-3">
            <i className="mt-2 h-2 w-2 flex-none rounded-full" style={{ background: accent }} />
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ReportScreen({ report, rounds, role, onAgain, onChange }: { report: Report; rounds: Round[]; role: string; onAgain: () => void; onChange: () => void }) {
  return (
    <div className="fade-in space-y-6">
      <div className="mb-1 text-xs uppercase tracking-[0.3em] text-coral">Interview report · {role}</div>
      <div className="flex flex-col gap-8 rounded-3xl border border-line bg-panel p-6 sm:flex-row sm:items-center">
        <ScoreRing value={report.overall} max={100} label="out of 100" />
        <div>
          {report.verdict && <h2 className="font-serif text-4xl sm:text-5xl">{report.verdict}</h2>}
          <p className="mt-3 text-ink/70">{report.summary}</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <List title="Strengths" items={report.strengths} accent="#6EE7A8" />
        <List title="To improve" items={report.improvements} accent="#E8845C" />
      </div>
      <List title="Practise this week" items={report.tips} accent="#ECE8E0" />

      <div className="space-y-3">
        <h3 className="font-serif text-2xl">Question by question</h3>
        {rounds.map((r, i) => (
          <details key={i} className="rounded-2xl border border-line bg-panel px-5 py-4">
            <summary className="flex cursor-pointer items-center gap-4">
              <span className="font-serif text-2xl text-coral">{r.evaluation.score}</span>
              <span className="text-ink/80">{r.question}</span>
            </summary>
            <div className="mt-4 space-y-3 text-sm text-ink/70">
              <p><span className="text-ink/45">Your answer: </span>{r.answer}</p>
              <p><span className="text-ink/45">Feedback: </span>{r.evaluation.feedback}</p>
              <p><span className="text-ink/45">Model answer: </span>{r.evaluation.sampleAnswer}</p>
            </div>
          </details>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Btn primary onClick={onAgain}>Practise again</Btn>
        <Btn onClick={onChange}>Change role</Btn>
      </div>
    </div>
  );
}
