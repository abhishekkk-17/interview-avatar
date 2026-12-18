import { ReactNode } from "react";

export function Pills<T extends string | number>({ items, value, onChange }: { items: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((it) => (
        <button
          key={String(it.id)}
          onClick={() => onChange(it.id)}
          className={`rounded-full border px-4 py-2 text-sm transition ${value === it.id ? "border-coral bg-coral text-[#120804]" : "border-line text-ink/70 hover:border-ink/40"}`}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

export function Btn({ children, onClick, primary, disabled, active }: { children: ReactNode; onClick: () => void; primary?: boolean; disabled?: boolean; active?: boolean }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
        primary ? "bg-coral text-[#120804] hover:brightness-110" : active ? "border border-[#6EE7A8] text-[#6EE7A8]" : "border border-line text-ink/80 hover:border-ink/40"
      }`}
    >
      {children}
    </button>
  );
}

export function MicIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="9" y="3" width="6" height="12" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}

export function ScoreRing({ value, max, label }: { value: number; max: number; label: string }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-36 w-36 flex-none">
      <svg viewBox="0 0 120 120" className="-rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#1E1E1E" strokeWidth="9" />
        <circle cx="60" cy="60" r={r} fill="none" stroke="#E8845C" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value / max)} style={{ transition: "stroke-dashoffset .8s ease" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-serif text-5xl leading-none">{value}</span>
        <span className="mt-1 text-[10px] uppercase tracking-widest text-ink/50">{label}</span>
      </div>
    </div>
  );
}

export function ErrorBox({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl border border-coral/50 bg-[#1a110d] px-5 py-3 text-sm text-coral">{children}</div>;
}
