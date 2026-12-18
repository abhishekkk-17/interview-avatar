import { useState } from "react";
import type { Setup } from "../types";
import { Btn, ErrorBox, Pills } from "./ui";

const ROLES = ["Frontend Developer", "Backend Developer", "Full Stack Developer", "Java Developer", "Data Analyst", "Fresher (HR round)"];

export default function SetupScreen({ loading, slow, error, onStart }: { loading: boolean; slow: boolean; error: string; onStart: (s: Setup) => void }) {
  const [role, setRole] = useState(ROLES[0]);
  const [level, setLevel] = useState("Fresher");
  const [count, setCount] = useState(5);
  const voiceOk = typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  return (
    <div className="fade-in space-y-8">
      <div>
        <div className="mb-3 flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-coral">
          <span className="h-2.5 w-2.5 rounded-full bg-coral" /> AI interview practice
        </div>
        <h1 className="font-serif text-6xl leading-[0.95] sm:text-8xl">
          Interview <em className="text-coral">Avatar</em>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-ink/60">Practise out loud. An animated interviewer asks you questions, listens to your answers and tells you how you did.</p>
      </div>

      <section className="space-y-6 rounded-3xl border border-line bg-panel p-6">
        <div>
          <div className="mb-3 text-xs uppercase tracking-widest text-ink/45">Role</div>
          <Pills items={ROLES.map((r) => ({ id: r, label: r }))} value={role} onChange={setRole} />
        </div>
        <div className="flex flex-wrap gap-10">
          <div>
            <div className="mb-3 text-xs uppercase tracking-widest text-ink/45">Level</div>
            <Pills items={[{ id: "Fresher", label: "Fresher" }, { id: "Intermediate", label: "Intermediate" }]} value={level} onChange={setLevel} />
          </div>
          <div>
            <div className="mb-3 text-xs uppercase tracking-widest text-ink/45">Questions</div>
            <Pills items={[3, 5, 7].map((n) => ({ id: n, label: String(n) }))} value={count} onChange={setCount} />
          </div>
        </div>
      </section>

      {error && <ErrorBox>{error}</ErrorBox>}
      {slow && !error && <p className="text-sm text-ink/55">Waking up the server. The first start can take up to a minute.</p>}

      <div className="space-y-3">
        <Btn primary disabled={loading} onClick={() => onStart({ role, level, count })}>
          {loading ? "Preparing your questions…" : "Start interview"}
        </Btn>
        <p className="text-sm text-ink/45">
          {voiceOk ? "Turn your sound on and allow the microphone when asked. You can always type your answer instead." : "Voice answers need Chrome or Edge. In this browser you can listen to the questions and type your answers."}
        </p>
      </div>
    </div>
  );
}
