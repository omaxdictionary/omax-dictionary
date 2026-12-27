import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Dialect, Lang, L } from "./data";
import { normalizeRate } from "./speech-core";
import { normalizeDisplayName, withProfileDefaults } from "./profile";
import { dicts, pick, type TKey } from "./i18n";

interface State { theme: "light" | "dark"; lang: Lang; dialect: Dialect; favorites: string[]; recent: string[]; learned: string[]; speechRate: number; displayName: string; namePromptSeen: boolean }
const initial: State = { theme: "light", lang: "en", dialect: "eg", favorites: [], recent: [], learned: [], speechRate: 1, displayName: "", namePromptSeen: false };
const KEY = "omar-dev-dict-v1";

interface Ctx extends State {
  ready: boolean;
  set: (p: Partial<State>) => void;
  toggleFav: (s: string) => void; toggleLearned: (s: string) => void; visit: (s: string) => void;
  t: (k: TKey) => string; p: (l: L) => string; o: (x: { en: string; ar: string }) => string;
}
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) { const v = withProfileDefaults({ ...initial, ...JSON.parse(raw) }); v.speechRate = normalizeRate(v.speechRate); setS(v); } } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(s));
    const el = document.documentElement;
    el.classList.toggle("dark", s.theme === "dark");
    el.lang = s.lang; el.dir = s.lang === "ar" ? "rtl" : "ltr";
  }, [s, ready]);
  const set = useCallback((p: Partial<State>) => setS((x) => ({ ...x, ...p,
    ...(p.speechRate !== undefined ? { speechRate: normalizeRate(p.speechRate) } : {}),
    ...(p.displayName !== undefined ? { displayName: normalizeDisplayName(p.displayName) } : {}),
  })), []);
  const tog = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const value = useMemo<Ctx>(() => ({
    ...s, ready, set,
    toggleFav: (v) => setS((x) => ({ ...x, favorites: tog(x.favorites, v) })),
    toggleLearned: (v) => setS((x) => ({ ...x, learned: tog(x.learned, v) })),
    visit: (v) => setS((x) => ({ ...x, recent: [v, ...x.recent.filter((r) => r !== v)].slice(0, 12) })),
    t: (k) => dicts[s.lang][k], p: (l) => pick(l, s.lang, s.dialect), o: (x) => x[s.lang],
  }), [s, ready, set]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}
export function useStore() { const c = useContext(StoreCtx); if (!c) throw new Error("no store"); return c; }
