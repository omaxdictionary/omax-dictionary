import { OmaxAccessGate } from "@/components/OmaxAccessGate";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowUp, Check, ChevronDown, Languages, LockKeyhole, Menu, Moon, Pencil, Plus, SquarePen, Sun, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { fmt } from "@/lib/i18n";
import { getOmaxContext, validateOmaxSearch } from "@/lib/omax";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { consumeOpenAIStream } from "@/lib/omax-stream";
import { OMAX_CHAT_ENDPOINT, SUPABASE_PUBLISHABLE_KEY } from "@/lib/omax-edge-config";
import {
  deleteSavedConversation,
  MAX_CONVERSATION_CHARACTERS,
  parseSavedConversations,
  renameSavedConversation,
  upsertSavedConversation,
  type OmaxChatMessage,
  type SavedConversation,
} from "@/lib/omax-conversations";

export const Route = createFileRoute("/omax")({
  validateSearch: validateOmaxSearch,
  head: () => ({ meta: [
    { title: "Omax 1.0 — Omar's Dev Dictionary" },
    { name: "description", content: "A bilingual programming tutor for Python, JavaScript, and more." },
    { property: "og:title", content: "Omax 1.0 — Omar's Dev Dictionary" },
    { property: "og:description", content: "A bilingual programming tutor for Python, JavaScript, and more." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: GatedOmax,
});

function GatedOmax() {
  return <OmaxAccessGate><OmaxPage /></OmaxAccessGate>;
}

type ChatMessage = OmaxChatMessage;
const CONVERSATIONS_KEY = "omax:conversations:v1";

function makeConversationId() {
  return `chat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function OmaxPage() {
  const { t, p, lang, theme, displayName, set } = useStore();
  const { session } = useAuth();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const shared = getOmaxContext(search.term, search.section, p);
  const [menuOpen, setMenuOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversations, setConversations] = useState<SavedConversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [storageReady, setStorageReady] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const requestController = useRef<AbortController | null>(null);

  useEffect(() => () => { requestController.current?.abort(); }, []);

  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    try {
      const valid = parseSavedConversations(localStorage.getItem(CONVERSATIONS_KEY));
      setConversations(valid);
      const latest = valid[0];
      if (latest) {
        setActiveConversationId(latest.id);
        setMessages(latest.messages);
      }
    } catch {
      // Unavailable local storage must not prevent a fresh chat.
    } finally {
      setStorageReady(true);
    }
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations));
    } catch {
      setError("This device could not save chat history. You can still use the current conversation.");
    }
  }, [conversations, storageReady]);

  useEffect(() => {
    if (!storageReady || !activeConversationId || messages.length === 0) return;
    setConversations((current) => upsertSavedConversation(current, activeConversationId, messages));
  }, [activeConversationId, messages, storageReady]);

  const clearContext = () => navigate({ to: "/omax", search: {} });
  const newChat = () => {
    setDraft(""); setFile(null); setMessages([]); setActiveConversationId(null); setError(""); setMenuOpen(false);
    void clearContext();
  };
  const openConversation = (conversation: SavedConversation) => {
    setActiveConversationId(conversation.id);
    setMessages(conversation.messages);
    setError("");
    setMenuOpen(false);
  };
  const renameConversation = (conversation: SavedConversation) => {
    const nextTitle = window.prompt(t("conversationTitlePrompt"), conversation.title)?.trim();
    if (!nextTitle) return;
    setConversations((current) => renameSavedConversation(current, conversation.id, nextTitle));
  };
  const deleteConversation = (conversation: SavedConversation) => {
    const remaining = deleteSavedConversation(conversations, conversation.id);
    setConversations(remaining);
    if (activeConversationId === conversation.id) {
      const next = remaining[0];
      setActiveConversationId(next?.id ?? null);
      setMessages(next?.messages ?? []);
    }
  };
  const send = async (event?: FormEvent) => {
    event?.preventDefault();
    const content = draft.trim();
    if ((!content && !file) || pending) return;
    if (file) {
      setError("Image messages are not connected yet. Remove the image and send text for now.");
      return;
    }
    if (!content) return;

    const conversationId = activeConversationId ?? makeConversationId();
    setActiveConversationId(conversationId);
    const nextMessages: ChatMessage[] = [...messages, { role: "user" as const, content }].slice(-20);
    while (nextMessages.length > 1 && nextMessages.reduce((total, message) => total + message.content.length, 0) > MAX_CONVERSATION_CHARACTERS) {
      nextMessages.shift();
    }
    setMessages(nextMessages);
    setDraft("");
    setError("");
    setPending(true);
    const controller = new AbortController();
    requestController.current = controller;
    try {
      const response = await fetch(OMAX_CHAT_ENDPOINT, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_PUBLISHABLE_KEY,
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({
          messages: nextMessages,
          context: shared ? `${shared.term.title} — ${shared.section}: ${shared.text}` : "",
        }),
      });
      if (!response.ok) {
        const data = await response.json() as { error?: string };
        throw new Error(data.error || "Omax could not reply. Please try again.");
      }
      if (!response.body) throw new Error("Omax did not open a response stream. Please try again.");

      const reply = await consumeOpenAIStream(response.body, (partialReply) => {
        const liveMessages: ChatMessage[] = [...nextMessages, { role: "assistant" as const, content: partialReply }].slice(-20);
        while (liveMessages.length > 1
          && liveMessages.reduce((total, message) => total + message.content.length, 0) > MAX_CONVERSATION_CHARACTERS) {
          liveMessages.shift();
        }
        setMessages(liveMessages);
      });
      const completedMessages: ChatMessage[] = [...nextMessages, { role: "assistant" as const, content: reply }].slice(-20);
      while (completedMessages.length > 1
        && completedMessages.reduce((total, message) => total + message.content.length, 0) > MAX_CONVERSATION_CHARACTERS) {
        completedMessages.shift();
      }
      setMessages(completedMessages);
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(cause instanceof Error ? cause.message : "Could not reach Omax. Please try again.");
      }
    } finally {
      if (requestController.current === controller) requestController.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  };
  const greeting = displayName ? fmt(t("omaxGreeting"), { name: displayName }) : t("omaxGreetingNeutral");

  return (
    <div className="flex h-dvh min-h-[32rem] flex-col overflow-hidden bg-background">
      <header className="relative z-30 flex h-16 shrink-0 items-center justify-between gap-2 border-b bg-background px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-1 sm:gap-2">
          <button type="button" onClick={() => setMenuOpen(true)} aria-label={t("chatMenu")} aria-expanded={menuOpen}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full hover:bg-muted"><Menu className="size-5" /></button>
          <DropdownMenu>
            <DropdownMenuTrigger className="flex min-w-0 items-center gap-2 rounded-full px-2 py-1.5 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus:ring-ring">
              <img src="/assets/brand/omax-mark-x.jpg" alt="" className="size-7 shrink-0 rounded-full border object-cover" />
              <span className="truncate">Omax 1.0 Free</span><ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64 rounded-2xl p-2 shadow-soft">
              <DropdownMenuItem className="rounded-xl px-3 py-2.5">
                <img src="/assets/brand/omax-mark-x.jpg" alt="" className="size-7 rounded-full border object-cover" />
                <span className="flex-1 font-medium">Omax 1.0 Free</span><Check className="size-4 text-primary" />
              </DropdownMenuItem>
              {["Omax X-plain", "Omax Ultra"].map((model) => (
                <DropdownMenuItem key={model} disabled className="rounded-xl px-3 py-2.5">
                  <img src="/assets/brand/omax-mark-x.jpg" alt="" className="size-7 rounded-full border object-cover" />
                  <span className="flex-1"><span className="block">{model}</span><span className="block text-xs text-muted-foreground">{t("comingSoon")}</span></span>
                  <LockKeyhole className="size-4" />
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button type="button" onClick={() => set({ lang: lang === "en" ? "ar" : "en" })} aria-label="Toggle language"
            className="inline-flex size-9 items-center justify-center rounded-full hover:bg-muted"><Languages className="size-4" /></button>
          <button type="button" onClick={() => set({ theme: theme === "dark" ? "light" : "dark" })} aria-label="Toggle theme"
            className="inline-flex size-9 items-center justify-center rounded-full hover:bg-muted">{theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}</button>
          <Link to="/" aria-label={t("closeChat")} className="inline-flex size-9 items-center justify-center rounded-full hover:bg-muted"><X className="size-5" /></Link>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50">
          <button type="button" aria-label={t("closeMenu")} onClick={() => setMenuOpen(false)} className="absolute inset-0 bg-foreground/25 backdrop-blur-[1px]" />
          <aside className="absolute inset-y-0 start-0 flex w-[min(19rem,88vw)] flex-col border-e bg-sidebar p-4 shadow-soft">
            <div className="flex items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-2.5"><img src="/assets/brand/omax-mark-x.jpg" alt="Omax" className="size-9 rounded-full border object-cover" /><span className="font-display text-xl font-semibold">Omax</span></div>
              <button type="button" onClick={() => setMenuOpen(false)} aria-label={t("closeMenu")} className="inline-flex size-9 items-center justify-center rounded-full hover:bg-muted"><X className="size-4" /></button>
            </div>
            <button type="button" onClick={newChat} disabled={pending} className="mt-7 inline-flex h-11 disabled:opacity-50 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"><SquarePen className="size-4" />{t("newChat")}</button>
            <div className="mt-7 px-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">{t("conversations")}</div>
            <div className="mt-3 min-h-0 flex-1 space-y-1 overflow-y-auto">
              {conversations.length === 0 ? (
                <div className="rounded-2xl border border-dashed p-5 text-center text-sm text-muted-foreground">{t("noConversations")}</div>
              ) : conversations.map((conversation) => (
                <div key={conversation.id} className={`group flex items-center gap-1 rounded-xl px-1 ${activeConversationId === conversation.id ? "bg-muted" : "hover:bg-muted/70"}`}>
                  <button type="button" disabled={pending} onClick={() => openConversation(conversation)}
                    className="min-w-0 flex-1 truncate px-2 py-2.5 text-start text-sm disabled:opacity-50" title={conversation.title}>
                    {conversation.title}
                  </button>
                  <button type="button" onClick={() => renameConversation(conversation)} disabled={pending} aria-label={t("renameConversation")}
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-background hover:text-foreground"><Pencil className="size-3.5" /></button>
                  <button type="button" onClick={() => deleteConversation(conversation)} disabled={pending} aria-label={t("deleteConversation")}
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="size-3.5" /></button>
                </div>
              ))}
            </div>
            <p className="mt-3 px-2 text-xs leading-relaxed text-muted-foreground">{t("chatStorageNote")}</p>
          </aside>
        </div>
      )}

      <main className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col items-center justify-center px-4 py-8 sm:px-8">
            {shared && (
              <section className="mb-8 w-full rounded-2xl border bg-card p-5 text-start shadow-soft">
                <div className="flex items-start justify-between gap-3">
                  <div><div className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{t("sharedContext")}</div>
                    <h1 className="mt-2 font-display text-2xl font-semibold" dir="ltr">{shared.term.title}</h1></div>
                  <button type="button" onClick={() => void clearContext()} aria-label={t("dismissContext")} className="inline-flex size-8 shrink-0 items-center justify-center rounded-full hover:bg-muted"><X className="size-4" /></button>
                </div>
                <div className="mt-2 text-xs font-medium text-primary">{t(shared.section)}</div>
                <p className="mt-3 max-h-48 overflow-y-auto whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{shared.text}</p>
                <p className="mt-4 text-sm font-medium">{t("sharedPrompt")}</p>
              </section>
            )}
            {messages.length === 0 ? (
              <div className="flex flex-col items-center text-center" aria-live="polite">
                <img src="/assets/brand/omax-mark-x.jpg" alt="Omax" width={128} height={128}
                  className="size-28 rounded-full border object-cover shadow-soft motion-safe:animate-omax-gaze sm:size-32" />
                <p className="omax-greeting mt-5 min-h-8 font-display text-2xl font-semibold motion-safe:animate-omax-greeting">{greeting}</p>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{t("chatEmptyHint")}</p>
              </div>
            ) : (
              <div className="w-full space-y-5 py-4" aria-live="polite">
                {messages.map((message, index) => (
                  <div key={index} className={message.role === "user" ? "flex justify-end" : "flex justify-start gap-3"}>
                    {message.role === "assistant" && <img src="/assets/brand/omax-mark-x.jpg" alt="" className="mt-1 size-8 shrink-0 rounded-full border object-cover" />}
                    <div className={message.role === "user"
                      ? "max-w-[88%] rounded-3xl rounded-ee-md bg-primary px-4 py-3 text-sm leading-relaxed text-primary-foreground"
                      : "max-w-[88%] rounded-3xl rounded-es-md bg-card px-4 py-3 text-sm leading-relaxed shadow-soft"}>
                      <p className="whitespace-pre-wrap break-words">{message.content}</p>
                    </div>
                  </div>
                ))}
                {pending && <div className="flex items-center gap-3 text-sm text-muted-foreground"><img src="/assets/brand/omax-mark-x.jpg" alt="" className="size-8 rounded-full border object-cover" /><span className="animate-pulse">Omax is thinking…</span></div>}
              </div>
            )}
          </div>
        </div>

        <div className="shrink-0 border-t bg-background px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
          <div className="mx-auto w-full max-w-3xl">
            {error && <p role="alert" className="mb-2 rounded-xl bg-destructive/10 px-4 py-2.5 text-center text-xs text-destructive">{error}</p>}
            {file && (
              <div className="mb-2 flex items-center gap-3 rounded-xl border bg-card p-2 text-xs shadow-soft">
                {preview && <img src={preview} alt="" className="size-11 rounded-lg object-cover" />}
                <span className="min-w-0 flex-1 truncate">{file.name}</span>
                <button type="button" onClick={() => setFile(null)} aria-label={t("removeImage")} className="inline-flex size-8 shrink-0 items-center justify-center rounded-full hover:bg-muted"><X className="size-4" /></button>
              </div>
            )}
            <form onSubmit={send} className="flex items-end gap-2 rounded-3xl border bg-card p-2 shadow-soft focus-within:ring-2 focus-within:ring-ring">
              <input ref={fileInput} type="file" accept="image/*" className="sr-only" tabIndex={-1}
                onChange={(event) => { setFile(event.target.files?.[0] ?? null); setError(""); event.currentTarget.value = ""; }} />
              <button type="button" onClick={() => fileInput.current?.click()} aria-label={t("attachImage")} title={t("attachImage")}
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border hover:bg-muted"><Plus className="size-5" /></button>
              <label htmlFor="omax-draft" className="sr-only">{t("chatPlaceholder")}</label>
              <textarea id="omax-draft" rows={2} value={draft} maxLength={6000}
                onChange={(event) => { setDraft(event.target.value); setError(""); }} placeholder={t("chatPlaceholder")}
                className="max-h-36 min-h-10 min-w-0 flex-1 resize-none self-center bg-transparent px-1 py-2 text-sm leading-relaxed outline-none placeholder:text-muted-foreground" />
              <button type="submit" disabled={pending || (!draft.trim() && !file)} aria-label={t("sendMessage")} title={t("sendMessage")}
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:opacity-90 disabled:opacity-40"><ArrowUp className="size-5" /></button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
