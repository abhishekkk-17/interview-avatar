import { useCallback, useEffect, useRef, useState } from "react";

const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = synth?.getVoices() ?? [];
  const en = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  return en.find((v) => v.lang === "en-IN") || en.find((v) => /natural|google|samantha|daniel/i.test(v.name)) || en[0];
}

/** Text to speech. `speaking` drives the avatar's mouth. */
export function useSpeaker() {
  const supported = Boolean(synth);
  const [speaking, setSpeaking] = useState(false);
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);
  mutedRef.current = muted;

  useEffect(() => {
    synth?.getVoices(); // some browsers load voices lazily
    return () => synth?.cancel();
  }, []);

  const stop = useCallback(() => {
    synth?.cancel();
    setSpeaking(false);
  }, []);

  const speak = useCallback((text: string, onEnd?: () => void) => {
    if (!synth || mutedRef.current || !text) {
      onEnd?.();
      return;
    }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice();
    if (v) u.voice = v;
    u.rate = 0.98;
    u.onstart = () => setSpeaking(true);
    u.onend = () => {
      setSpeaking(false);
      onEnd?.();
    };
    u.onerror = () => {
      setSpeaking(false);
      onEnd?.();
    };
    synth.speak(u);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      if (!m) {
        synth?.cancel();
        setSpeaking(false);
      }
      return !m;
    });
  }, []);

  return { supported, speaking, muted, speak, stop, toggleMute };
}
