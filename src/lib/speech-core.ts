// Pure speech helpers (no browser APIs) — safe for SSR and unit tests.
export const MIN_RATE = 1;
export const MAX_RATE = 2;
export const DEFAULT_RATE = 1;
export const RATE_STEPS: number[] = Array.from({ length: 11 }, (_, i) => Math.round((1 + i / 10) * 10) / 10);

export function normalizeRate(v: unknown): number {
  const n = typeof v === "string" ? Number(v) : v;
  if (typeof n !== "number" || !Number.isFinite(n)) return DEFAULT_RATE;
  const r = Math.round(n * 10) / 10;
  return Math.min(MAX_RATE, Math.max(MIN_RATE, r));
}

export interface VoiceLike { lang: string; name: string; default?: boolean; localService?: boolean }

export function pickVoice<T extends VoiceLike>(voices: T[], lang: "en" | "ar"): T | null {
  const m = voices.filter((v) => v.lang?.toLowerCase().replace("_", "-").startsWith(lang));
  if (!m.length) return null;
  const pref = lang === "ar" ? ["ar-eg", "ar-sa"] : ["en-us", "en-gb"];
  for (const p of pref) { const v = m.find((x) => x.lang.toLowerCase().replace("_", "-") === p); if (v) return v; }
  return m.find((v) => v.default) ?? m.find((v) => v.localService) ?? m[0] ?? null;
}

// Split long text into sentence chunks (Chrome cuts off very long utterances).
export function chunkText(text: string, max = 220): string[] {
  const parts = text.replace(/\s+/g, " ").trim().match(/[^.!?؟。\n]+[.!?؟。]*/g) ?? [];
  const out: string[] = [];
  for (const p of parts) {
    const s = p.trim(); if (!s) continue;
    if (s.length <= max) { out.push(s); continue; }
    let cur = "";
    for (const w of s.split(" ")) { if ((cur + " " + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim(); }
    if (cur) out.push(cur);
  }
  return out;
}
