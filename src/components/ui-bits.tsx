import { Link, useNavigate } from "@tanstack/react-router";
import { Bookmark, BookmarkCheck, Check, CheckCircle2, Copy, Pause, Play, Square, Volume2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { hasVoiceFor, onVoicesChanged, pause, play, resume, setLiveRate, speechSupported, stop, useSpeech } from "@/lib/speech";
import { RATE_STEPS } from "@/lib/speech-core";
import { type Category, type Level, type Term } from "@/lib/data";
import { accentStyle, catById } from "@/lib/domain";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { OmaxSection } from "@/lib/omax";
import omaxLogo from "@/assets/omax-logo.jpg.asset.json";

export function PageHeader({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">{title}</h1>
        {sub && <p className="mt-2 text-muted-foreground">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

const levelCls: Record<Level, string> = {
  beginner: "bg-accent text-accent-foreground",
  intermediate: "bg-highlight/25 text-foreground",
  advanced: "bg-primary text-primary-foreground",
};
export function LevelBadge({ level }: { level: Level }) {
  const { t } = useStore();
  return <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", levelCls[level])}>{t(level)}</span>;
}

export function FavButton({ slug, withLabel }: { slug: string; withLabel?: boolean }) {
  const { favorites, toggleFav, t } = useStore();
  const on = favorites.includes(slug);
  return (
    <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFav(slug); }} aria-pressed={on} aria-label={t(on ? "removeFav" : "addFav")}
      className={cn("inline-flex items-center gap-2 rounded-full border transition", withLabel ? "h-10 px-4 text-sm" : "size-9 justify-center",
        on ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted")}>
      {on ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}{withLabel && t(on ? "removeFav" : "addFav")}
    </button>
  );
}

export function AskOmaxButton({ slug, section = "summary", withLabel }: { slug: string; section?: OmaxSection; withLabel?: boolean }) {
  const { t } = useStore();
  const navigate = useNavigate();
  return (
    <button type="button" aria-label={t("askOmax")} title={t("askOmax")}
      onClick={(event) => { event.preventDefault(); event.stopPropagation(); void navigate({ to: "/omax", search: { term: slug, section } }); }}
      className={cn("inline-flex shrink-0 items-center justify-center gap-2 rounded-full border transition hover:bg-muted", withLabel ? "h-10 px-4 text-sm" : "size-9")}>
      <img src={omaxLogo.url} alt="" className="size-4 rounded-full object-cover" />{withLabel && t("askOmax")}
    </button>
  );
}

export function TermCard({ term }: { term: Term }) {
  const { p, o, learned } = useStore();
  const cat = catById(term.category);
  const sub = term.subcategory ? catById(term.subcategory) : undefined;
  return (
    <div className="group relative flex flex-col rounded-2xl border bg-card p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-primary/40">
      <Link to="/term/$slug" params={{ slug: term.slug }} aria-label={term.title} className="absolute inset-0 rounded-2xl" />
      <div className="pointer-events-none relative flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground" style={accentStyle(sub ?? cat)}><DomainDot /><span className="shrink-0">{cat && o(cat.name)}</span>{sub && <span className="min-w-0 truncate">· {o(sub.name)}</span>}</div>
            <h3 className="mt-1 font-display text-xl font-semibold flex items-center gap-2" dir="ltr">
              {term.title}{learned.includes(term.slug) && <CheckCircle2 className="size-4 text-primary" />}
            </h3>
          </div>
          <div className="pointer-events-auto relative z-10 flex items-center gap-1.5"><AskOmaxButton slug={term.slug} /><SpeakButton id={`card:${term.slug}`} text={`${term.title}. ${p(term.summary)}`} /><FavButton slug={term.slug} /></div>
        </div>
        <p className="mt-3 text-sm text-muted-foreground line-clamp-2">{p(term.summary)}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <LevelBadge level={term.level} />
          {term.tags.map((tg) => <span key={tg} className="font-mono text-[11px] text-muted-foreground">#{tg}</span>)}
        </div>
      </div>
    </div>
  );
}

export function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const { t } = useStore();
  const [done, setDone] = useState(false);
  return (
    <div dir="ltr" className="overflow-hidden rounded-xl bg-code text-code-foreground">
      <div className="flex items-center justify-between border-b border-code-foreground/10 px-4 py-2 text-xs">
        <span className="font-mono opacity-70">{lang}</span>
        <button onClick={() => { navigator.clipboard?.writeText(code); setDone(true); setTimeout(() => setDone(false), 1500); }}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 opacity-80 hover:opacity-100 hover:bg-code-foreground/10">
          {done ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}{t(done ? "copied" : "copy")}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-sm leading-relaxed font-mono"><code>{code}</code></pre>
    </div>
  );
}

export function Empty({ text }: { text: string }) {
  return <div className="rounded-2xl border border-dashed p-12 text-center text-muted-foreground">{text}</div>;
}

export function ProgressBar({ value }: { value: number }) {
  return <div className="h-2 w-full overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${value}%` }} /></div>;
}

const roundBtn = "inline-flex size-9 shrink-0 items-center justify-center rounded-full border transition hover:bg-muted";
export function SpeakButton({ id, text }: { id: string; text: string }) {
  const { t, lang, speechRate, set } = useStore();
  const status = useSpeech(id);
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => { if (!msg) return; const h = setTimeout(() => setMsg(null), 3500); return () => clearTimeout(h); }, [msg]);
  useEffect(() => onVoicesChanged(() => setMsg(null)), []);
  const guard = (e: React.SyntheticEvent) => { e.preventDefault(); e.stopPropagation(); };
  const start = (e: React.MouseEvent) => {
    guard(e);
    if (!speechSupported()) return setMsg(t("noSpeech"));
    if (!hasVoiceFor(lang)) return setMsg(t("noVoice"));
    play(id, text, lang, speechRate);
  };
  const active = status !== "idle";
  return (
    <div className="relative inline-flex items-center gap-1.5" onClick={guard}>
      {!active ? (
        <button type="button" onClick={start} aria-label={t("listen")} title={t("listen")} className={roundBtn}><Volume2 className="size-4" /></button>
      ) : (
        <div className="inline-flex items-center gap-1 rounded-full border bg-card p-0.5 shadow-soft">
          <button type="button" onClick={(e) => { guard(e); status === "playing" ? pause() : resume(); }} aria-label={t(status === "playing" ? "pause" : "resume")} title={t(status === "playing" ? "pause" : "resume")}
            className="inline-flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">{status === "playing" ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}</button>
          <button type="button" onClick={(e) => { guard(e); stop(); }} aria-label={t("stop")} title={t("stop")} className="inline-flex size-8 items-center justify-center rounded-full hover:bg-muted"><Square className="size-3.5" /></button>
          <label className="sr-only" htmlFor={`rate-${id}`}>{t("speed")}</label>
          <select id={`rate-${id}`} dir="ltr" value={speechRate.toFixed(1)} title={t("speed")}
            onChange={(e) => { const r = Number(e.target.value); set({ speechRate: r }); setLiveRate(r); }}
            className="h-8 rounded-full bg-transparent px-2 text-xs font-mono outline-none hover:bg-muted">
            {RATE_STEPS.map((r) => <option key={r} value={r.toFixed(1)}>{r.toFixed(1)}x</option>)}
          </select>
        </div>
      )}
      {msg && <div role="status" className="absolute end-0 top-full z-20 mt-2 w-56 rounded-xl border bg-card p-3 text-xs shadow-soft">{msg}</div>}
    </div>
  );
}

/** Small accent marker; reads --dom/--dom2 from the nearest accentStyle() ancestor, or pass `cat`. */
export function DomainDot({ cat, className }: { cat?: Category; className?: string }) {
  return <span aria-hidden="true" className={cn("inline-block size-2.5 shrink-0 rounded-full dom-dot", className)} style={cat ? accentStyle(cat) : undefined} />;
}

export function Chip({ on, children, onClick, cat }: { on: boolean; children: ReactNode; onClick: () => void; cat?: Category }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} style={cat ? accentStyle(cat) : undefined}
      className={cn("inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 h-8 text-sm transition", on ? "bg-foreground text-background border-foreground" : "hover:bg-muted")}>
      {cat && <DomainDot />}{children}
    </button>
  );
}
