import { useEffect, useState } from "react";
import { api } from "../api";
import { useListener } from "../hooks/useListener";
import { useSpeaker } from "../hooks/useSpeech";
import type { Evaluation, Round, Setup } from "../types";
import Avatar from "./Avatar";
import { Btn, ErrorBox, MicIcon } from "./ui";

type Stage = "answering" | "evaluating" | "feedback";

export default function InterviewScreen({ setup, questions, onFinish, onQuit }: { setup: Setup; questions: string[]; onFinish: (r: Round[]) => void; onQuit: () => void }) {
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState("");
  const [stage, setStage] = useState<Stage>("answering");
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [error, setError] = useState("");

  const speaker = useSpeaker();
  const listener = useListener((t) => setAnswer((a) => (a ? a + " " : "") + t));
  const question = questions[idx];

  // the interviewer reads each new question aloud
  useEffect(() => {
    speaker.speak(question);
    return () => speaker.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

  const words = answer.trim() ? answer.trim().split(/\s+/).length : 0;
  const avatarState = speaker.speaking ? "speaking" : listener.listening ? "listening" : stage === "evaluating" ? "thinking" : "idle";
  const mood = stage === "feedback" && evaluation ? evaluation.mood : "happy";

  const toggleMic = () => {
    if (listener.listening) return listener.stop();
    speaker.stop();
    listener.start();
  };

  const submit = async () => {
    listener.stop();
    speaker.stop();
    setError("");
    setStage("evaluating");
    try {
      const ev = await api.evaluate(setup, question, answer.trim());
      setEvaluation(ev);
      setRounds((r) => [...r, { question, answer: answer.trim(), evaluation: ev }]);
      setStage("feedback");
      speaker.speak(`You scored ${ev.score} out of 10. ${ev.feedback}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setStage("answering");
    }
  };

  const next = () => {
    speaker.stop();
    if (idx + 1 >= questions.length) return onFinish(rounds);
    setIdx(idx + 1);
    setAnswer("");
    setEvaluation(null);
    setStage("answering");
  };

  const last = idx + 1 >= questions.length;

  return (
    <div className="fade-in space-y-6">
      <div className="flex items-center gap-4">
        <div className="text-xs uppercase tracking-widest text-ink/50">
          Question {idx + 1} of {questions.length}
        </div>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
          <div className="h-full bg-coral transition-all duration-500" style={{ width: `${((idx + (stage === "feedback" ? 1 : 0)) / questions.length) * 100}%` }} />
        </div>
        {speaker.supported && (
          <button onClick={speaker.toggleMute} className="text-xs uppercase tracking-widest text-ink/50 hover:text-ink">
            Sound {speaker.muted ? "off" : "on"}
          </button>
        )}
        <button onClick={onQuit} className="text-xs uppercase tracking-widest text-ink/50 hover:text-ink">
          Quit
        </button>
      </div>

      <Avatar state={avatarState} mood={mood} />

      <div className="rounded-3xl border border-line bg-panel p-6">
        <div className="text-xs uppercase tracking-widest text-coral">Interviewer</div>
        <p className="mt-2 font-serif text-3xl leading-snug sm:text-4xl">{question}</p>
        {speaker.supported && stage === "answering" && (
          <button onClick={() => speaker.speak(question)} className="mt-4 text-sm text-ink/55 underline-offset-4 hover:text-ink hover:underline">
            Hear the question again
          </button>
        )}
      </div>

      {stage !== "feedback" && (
        <div className="space-y-4">
          <div className="relative">
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              disabled={stage === "evaluating"}
              rows={5}
              placeholder={listener.supported ? "Press “Speak answer” and talk, or type here…" : "Type your answer here…"}
              className="w-full resize-none rounded-3xl border border-line bg-panel p-5 text-ink outline-none transition placeholder:text-ink/30 focus:border-coral disabled:opacity-60"
            />
            {listener.listening && listener.interim && <p className="mt-2 px-2 text-sm italic text-ink/45">{listener.interim}</p>}
          </div>
          {listener.error && <p className="text-sm text-coral">{listener.error}</p>}
          {error && <ErrorBox>{error}</ErrorBox>}
          <div className="flex flex-wrap items-center gap-3">
            {listener.supported && (
              <Btn onClick={toggleMic} active={listener.listening} disabled={stage === "evaluating"}>
                <MicIcon /> {listener.listening ? "Stop listening" : "Speak answer"}
              </Btn>
            )}
            <Btn primary onClick={submit} disabled={words < 2 || stage === "evaluating"}>
              {stage === "evaluating" ? "Thinking…" : "Submit answer"}
            </Btn>
            <span className="ml-auto text-xs text-ink/40">{words} words</span>
          </div>
        </div>
      )}

      {stage === "feedback" && evaluation && (
        <div className="fade-in space-y-5 rounded-3xl border border-line bg-panel p-6">
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-6xl text-coral">{evaluation.score}</span>
            <span className="text-ink/50">/ 10</span>
          </div>
          <p className="text-lg text-ink/85">{evaluation.feedback}</p>
          <div>
            <div className="text-xs uppercase tracking-widest text-ink/45">Do this next time</div>
            <p className="mt-1 text-ink/75">{evaluation.improvement}</p>
          </div>
          <details className="group rounded-2xl border border-line px-4 py-3 text-ink/75">
            <summary className="cursor-pointer text-sm text-ink/60 group-open:mb-2">See a model answer</summary>
            <p>{evaluation.sampleAnswer}</p>
          </details>
          <Btn primary onClick={next}>
            {last ? "See my report" : "Next question"}
          </Btn>
        </div>
      )}
    </div>
  );
}
