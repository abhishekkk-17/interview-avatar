import { useCallback, useEffect, useRef, useState } from "react";

// The browser's speech recognition is not in the TypeScript DOM types yet.
/* eslint-disable @typescript-eslint/no-explicit-any */
const Ctor: any = typeof window !== "undefined" ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition : undefined;

/** Speech to text. `onText` receives the newly finished sentence(s). */
export function useListener(onText: (t: string) => void) {
  const supported = Boolean(Ctor);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState("");
  const rec = useRef<any>(null);
  const cb = useRef(onText);
  cb.current = onText;

  const stop = useCallback(() => {
    rec.current?.stop();
  }, []);

  const start = useCallback(() => {
    if (!Ctor) return;
    setError("");
    const r = new Ctor();
    r.lang = "en-IN";
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e: any) => {
      let finals = "";
      let temp = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finals += t;
        else temp += t;
      }
      if (finals) cb.current(finals.trim());
      setInterim(temp);
    };
    r.onerror = (e: any) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") setError("Microphone is blocked. Allow it in the address bar, or type your answer.");
      else if (e.error === "no-speech") setError("I did not hear anything. Try again or type your answer.");
      else if (e.error !== "aborted") setError("Voice input had a problem. You can type your answer instead.");
    };
    r.onend = () => {
      setListening(false);
      setInterim("");
    };
    rec.current = r;
    r.start();
    setListening(true);
  }, []);

  useEffect(() => () => rec.current?.abort?.(), []);

  return { supported, listening, interim, error, start, stop };
}
