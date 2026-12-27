import { useEffect, useSyncExternalStore } from "react";
import { chunkText, normalizeRate, pickVoice } from "./speech-core";

// Single global controller: only one section speaks at a time. Browser APIs are touched only in handlers/effects.
export type SpeechStatus = "idle" | "playing" | "paused";
type Snap = { id: string | null; status: SpeechStatus };
let snap: Snap = { id: null, status: "idle" };
const subs = new Set<() => void>();
const emit = (n: Snap) => { snap = n; subs.forEach((f) => f()); };
let chunks: string[] = []; let idx = 0; let cur: { lang: "en" | "ar"; rate: number } = { lang: "en", rate: 1 }; let token = 0;

const synth = () => (typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null);
export const speechSupported = () => !!synth();
export function hasVoiceFor(lang: "en" | "ar") { const s = synth(); return !!s && !!pickVoice(s.getVoices(), lang); }

function speakChunk(t: number) {
  const s = synth(); if (!s || t !== token) return;
  if (idx >= chunks.length) { emit({ id: null, status: "idle" }); return; }
  const u = new SpeechSynthesisUtterance(chunks[idx]);
  const v = pickVoice(s.getVoices(), cur.lang);
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = cur.lang === "ar" ? "ar" : "en-US";
  u.rate = cur.rate;
  u.onend = () => { if (t !== token) return; idx++; speakChunk(t); };
  u.onerror = () => { if (t !== token) return; emit({ id: null, status: "idle" }); };
  s.speak(u);
}

export function play(id: string, text: string, lang: "en" | "ar", rate: number) {
  const s = synth(); if (!s) return;
  token++; s.cancel();
  chunks = chunkText(text); idx = 0; cur = { lang, rate: normalizeRate(rate) };
  emit({ id, status: "playing" });
  speakChunk(token);
}
export function pause() { const s = synth(); if (s && snap.status === "playing") { s.pause(); emit({ ...snap, status: "paused" }); } }
export function resume() { const s = synth(); if (s && snap.status === "paused") { s.resume(); emit({ ...snap, status: "playing" }); } }
export function stop() { const s = synth(); token++; s?.cancel(); emit({ id: null, status: "idle" }); }
export function setLiveRate(rate: number) {
  cur.rate = normalizeRate(rate);
  const s = synth(); if (!s || snap.status === "idle") return;
  token++; s.cancel(); emit({ ...snap, status: "playing" }); speakChunk(token); // restart current sentence at new speed
}

export function useSpeech(id: string) {
  const sn = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => snap, () => snap);
  useEffect(() => () => { if (snap.id === id) stop(); }, [id]);
  return sn.id === id ? sn.status : "idle";
}

// Voices load async in Chrome; subscribe to voiceschanged to re-check availability.
export function onVoicesChanged(cb: () => void) {
  const s = synth(); if (!s) return () => {};
  s.addEventListener?.("voiceschanged", cb);
  return () => s.removeEventListener?.("voiceschanged", cb);
}
