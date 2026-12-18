import type { AvatarState, Mood } from "../types";

const MOUTHS: Record<Mood, string> = {
  happy: "M 74 128 Q 100 152 126 128",
  neutral: "M 80 134 L 120 134",
  concerned: "M 78 140 Q 100 124 122 140",
};

export default function Avatar({ state, mood }: { state: AvatarState; mood: Mood }) {
  const speaking = state === "speaking";
  const listening = state === "listening";
  const thinking = state === "thinking";
  const brow = mood === "happy" ? -2 : mood === "concerned" ? 5 : 0;
  const pupilY = thinking ? -4 : 0;

  return (
    <div className="avatar-float mx-auto w-44 sm:w-56" role="img" aria-label={`Interviewer avatar, ${state}`}>
      <svg viewBox="0 0 200 200">
        <defs>
          <radialGradient id="glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E8845C" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#E8845C" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="100" cy="100" r="98" fill="url(#glow)" className={speaking || listening ? "ring-pulse" : ""} opacity={speaking || listening ? undefined : 0.3} />
        <circle cx="100" cy="100" r="78" fill="#0E0E0E" stroke={listening ? "#6EE7A8" : "#E8845C"} strokeWidth="3" />
        {/* eyebrows */}
        <path d={`M 58 ${74 + brow} Q 72 ${66 + brow} 86 ${74 + brow}`} stroke="#ECE8E0" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.85" transform={mood === "concerned" ? "rotate(-6 72 72)" : undefined} />
        <path d={`M 114 ${74 + brow} Q 128 ${66 + brow} 142 ${74 + brow}`} stroke="#ECE8E0" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.85" transform={mood === "concerned" ? "rotate(6 128 72)" : undefined} />
        {/* eyes */}
        <g className="eye">
          <ellipse cx="72" cy="96" rx="11" ry="13" fill="#ECE8E0" />
          <circle cx="72" cy={97 + pupilY} r="5.5" fill="#0E0E0E" />
        </g>
        <g className="eye">
          <ellipse cx="128" cy="96" rx="11" ry="13" fill="#ECE8E0" />
          <circle cx="128" cy={97 + pupilY} r="5.5" fill="#0E0E0E" />
        </g>
        {/* cheeks when happy */}
        {mood === "happy" && !speaking && (
          <>
            <circle cx="56" cy="122" r="7" fill="#E8845C" opacity="0.25" />
            <circle cx="144" cy="122" r="7" fill="#E8845C" opacity="0.25" />
          </>
        )}
        {/* mouth */}
        {speaking ? (
          <ellipse cx="100" cy="134" rx="17" ry="11" fill="#E8845C" className="mouth-talk" />
        ) : thinking ? (
          <circle cx="100" cy="136" r="5" fill="none" stroke="#ECE8E0" strokeWidth="3" />
        ) : (
          <path d={MOUTHS[mood]} stroke="#ECE8E0" strokeWidth="4.5" fill="none" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
}
