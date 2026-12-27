import { useEffect, useState, type ReactNode } from "react";

type Lang = { name: string; a: string; b: string; mark: ReactNode };


const LANGS: Lang[] = [
  { name: "Python", a: "oklch(0.55 0.13 250)", b: "oklch(0.85 0.16 90)", mark: <><path d="M50 14c-14 0-18 6-18 12v10h18v4H26c-8 0-12 7-12 14s4 14 12 14h6V58c0-6 5-10 10-10h16c5 0 10-4 10-10V26c0-6-5-12-18-12z" fill="var(--la)"/><path d="M50 86c14 0 18-6 18-12V64H50v-4h24c8 0 12-7 12-14s-4-14-12-14h-6v10c0 6-5 10-10 10H42c-5 0-10 4-10 10v12c0 6 5 12 18 12z" fill="var(--lb)"/><circle cx="41" cy="23" r="3" fill="white"/><circle cx="59" cy="77" r="3" fill="white"/></> },
  { name: "JavaScript", a: "oklch(0.88 0.17 95)", b: "oklch(0.25 0.02 90)", mark: <><rect x="16" y="16" width="68" height="68" rx="10" fill="var(--la)"/><g style={{ color: "var(--lb)" }}><text x="50" y="50" textAnchor="middle" dominantBaseline="middle" direction="ltr" fontFamily="ui-monospace, monospace" fontSize="30" fontWeight="800" fill="currentColor">JS</text></g></> },
  { name: "TypeScript", a: "oklch(0.55 0.15 255)", b: "oklch(0.98 0 0)", mark: <><rect x="16" y="16" width="68" height="68" rx="10" fill="var(--la)"/><text x="50" y="50" textAnchor="middle" dominantBaseline="middle" direction="ltr" fontFamily="ui-monospace, monospace" fontSize="30" fontWeight="800" fill="var(--lb)">TS</text></> },
  { name: "Java", a: "oklch(0.6 0.17 35)", b: "oklch(0.45 0.1 245)", mark: <><path d="M44 30c6-6-4-10 4-18M56 32c6-6-4-10 4-18" stroke="var(--la)" strokeWidth="4" fill="none" strokeLinecap="round"/><path d="M26 46h48v14c0 13-11 22-24 22S26 73 26 60z" fill="var(--lb)"/><path d="M74 50c10 0 10 14 0 14" stroke="var(--lb)" strokeWidth="5" fill="none"/></> },
  { name: "C", a: "oklch(0.5 0.1 255)", b: "oklch(0.7 0.08 255)", mark: <><path d="M50 12l33 19v38L50 88 17 69V31z" fill="var(--la)"/><text x="50" y="54" textAnchor="middle" dominantBaseline="middle" fontFamily="ui-monospace, monospace" fontSize="38" fontWeight="800" fill="white">C</text></> },
  { name: "C++", a: "oklch(0.5 0.14 260)", b: "oklch(0.98 0 0)", mark: <><path d="M50 12l33 19v38L50 88 17 69V31z" fill="var(--la)"/><text x="50" y="54" textAnchor="middle" dominantBaseline="middle" fontFamily="ui-monospace, monospace" fontSize="26" fontWeight="800" fill="var(--lb)">C++</text></> },
  { name: "C#", a: "oklch(0.48 0.18 300)", b: "oklch(0.98 0 0)", mark: <><path d="M50 12l33 19v38L50 88 17 69V31z" fill="var(--la)"/><text x="50" y="54" textAnchor="middle" dominantBaseline="middle" fontFamily="ui-monospace, monospace" fontSize="28" fontWeight="800" fill="var(--lb)">C#</text></> },
  { name: "Dart / Flutter", a: "oklch(0.7 0.14 220)", b: "oklch(0.45 0.13 250)", mark: <><path d="M58 14L22 50l11 11 47-47z" fill="var(--la)"/><path d="M58 47L38 67l20 20h22L60 67l20-20z" fill="var(--lb)"/></> },
  { name: "HTML", a: "oklch(0.63 0.2 35)", b: "oklch(0.98 0 0)", mark: <><path d="M20 14h60l-6 64-24 8-24-8z" fill="var(--la)"/><text x="50" y="50" textAnchor="middle" dominantBaseline="middle" fontFamily="ui-monospace, monospace" fontSize="22" fontWeight="800" fill="var(--lb)">{"</>"}</text></> },
  { name: "CSS", a: "oklch(0.55 0.17 260)", b: "oklch(0.98 0 0)", mark: <><path d="M20 14h60l-6 64-24 8-24-8z" fill="var(--la)"/><text x="50" y="50" textAnchor="middle" dominantBaseline="middle" fontFamily="ui-monospace, monospace" fontSize="24" fontWeight="800" fill="var(--lb)">{"{ }"}</text></> },
  { name: "React", a: "oklch(0.82 0.13 215)", b: "oklch(0.82 0.13 215)", mark: <g fill="none" stroke="var(--la)" strokeWidth="3.5"><ellipse cx="50" cy="50" rx="36" ry="13"/><ellipse cx="50" cy="50" rx="36" ry="13" transform="rotate(60 50 50)"/><ellipse cx="50" cy="50" rx="36" ry="13" transform="rotate(120 50 50)"/><circle cx="50" cy="50" r="6" fill="var(--lb)" stroke="none"/></g> },
];


/** Calm auto-advancing language showcase; static when the user prefers reduced motion. */
export function LanguageShowcase({ compact = false }: { compact?: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % LANGS.length), 2800);
    return () => window.clearInterval(id);
  }, []);
  const cur = LANGS[i]!;
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3" aria-live="off">
      <div className={compact ? "relative h-16 w-16" : "relative h-28 w-28 sm:h-32 sm:w-32"}>
        <div className="absolute inset-0 rounded-full blur-2xl opacity-40 transition-[background-color] duration-1000" style={{ backgroundColor: cur.a }} />
        {LANGS.map((l, k) => (
          <svg key={l.name} viewBox="0 0 100 100" aria-hidden="true"
            className="absolute inset-0 h-full w-full transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none will-change-transform"
            style={{ ["--la" as string]: l.a, ["--lb" as string]: l.b, opacity: k === i ? 1 : 0, transform: k === i ? "scale(1) translateY(0)" : "scale(0.85) translateY(6px)", transitionDuration: k === i ? "650ms" : "300ms", transitionDelay: k === i ? "300ms" : "0ms" }}>
            {l.mark}
          </svg>
        ))}
      </div>
      <div className="relative h-6 w-40 text-center" dir="ltr">
        {LANGS.map((l, k) => (
          <span key={l.name} className="absolute inset-0 font-mono text-sm font-semibold tracking-wide text-foreground transition-all duration-700 motion-reduce:transition-none"
            style={{ opacity: k === i ? 1 : 0, transform: k === i ? "translateY(0)" : "translateY(4px)", transitionDuration: k === i ? "650ms" : "300ms", transitionDelay: k === i ? "300ms" : "0ms" }}>{l.name}</span>
        ))}
      </div>
      <span className="sr-only">{cur.name}</span>
    </div>
  );
}
