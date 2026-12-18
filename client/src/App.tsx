import { useEffect, useState } from "react";
import { api } from "./api";
import InterviewScreen from "./components/InterviewScreen";
import ReportScreen from "./components/ReportScreen";
import SetupScreen from "./components/SetupScreen";
import { ErrorBox } from "./components/ui";
import type { Report, Round, Setup } from "./types";

type Phase = "setup" | "loading" | "interview" | "reporting" | "report";

export default function App() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [setup, setSetup] = useState<Setup | null>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (phase !== "loading" && phase !== "reporting") return setSlow(false);
    const t = setTimeout(() => setSlow(true), 6000);
    return () => clearTimeout(t);
  }, [phase]);

  const start = async (s: Setup) => {
    setSetup(s);
    setError("");
    setPhase("loading");
    try {
      setQuestions(await api.start(s));
      setPhase("interview");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setPhase("setup");
    }
  };

  const finish = async (r: Round[]) => {
    if (!setup) return;
    setRounds(r);
    setPhase("reporting");
    try {
      setReport(await api.report(setup, r));
      setPhase("report");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setPhase("setup");
    }
  };

  const reset = () => {
    setPhase("setup");
    setReport(null);
    setRounds([]);
    setError("");
  };

  return (
    <main className="mx-auto max-w-3xl px-5 py-12 sm:py-16">
      {(phase === "setup" || phase === "loading") && <SetupScreen loading={phase === "loading"} slow={slow} error={error} onStart={start} />}
      {phase === "interview" && setup && <InterviewScreen setup={setup} questions={questions} onFinish={finish} onQuit={reset} />}
      {phase === "reporting" && (
        <div className="fade-in space-y-3 py-24 text-center">
          <p className="font-serif text-4xl">Writing your report…</p>
          {slow && <p className="text-sm text-ink/50">The AI is a little slow right now. Almost there.</p>}
        </div>
      )}
      {phase === "report" && report && setup && <ReportScreen report={report} rounds={rounds} role={setup.role} onAgain={() => setup && start(setup)} onChange={reset} />}
      {phase === "setup" && !error && null}
      {error && phase !== "setup" && <ErrorBox>{error}</ErrorBox>}
      <footer className="mt-16 border-t border-line pt-6 text-sm text-ink/40">Built by Abhishek Hule with React, Node.js and Google Gemini. Your answers are not stored.</footer>
    </main>
  );
}
