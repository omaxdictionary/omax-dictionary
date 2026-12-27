import { useState, type FormEvent } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DISPLAY_NAME_MAX, normalizeDisplayName } from "@/lib/profile";
import { useStore } from "@/lib/store";
import omaxLogo from "@/assets/omax-logo.jpg.asset.json";

export function DisplayNamePrompt() {
  const { t, ready, displayName, namePromptSeen, set } = useStore();
  const [name, setName] = useState("");
  const open = ready && !displayName && !namePromptSeen;
  const finish = (value = "") => set({ displayName: normalizeDisplayName(value), namePromptSeen: true });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (normalizeDisplayName(name)) finish(name);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) finish(); }}>
      <DialogContent className="w-[calc(100%-2rem)] rounded-3xl p-6 sm:p-8" dir="auto">
        <DialogHeader className="items-center text-center sm:items-center sm:text-center">
          <img src={omaxLogo.url} alt="Omax" className="mb-2 size-16 rounded-full border object-cover shadow-soft" />
          <DialogTitle className="font-display text-2xl">{t("namePromptTitle")}</DialogTitle>
          <DialogDescription className="max-w-sm leading-relaxed">{t("namePromptBody")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="mt-2 space-y-4">
          <label className="sr-only" htmlFor="first-run-display-name">{t("displayName")}</label>
          <input id="first-run-display-name" autoFocus value={name} maxLength={DISPLAY_NAME_MAX}
            onChange={(event) => setName(event.target.value)} placeholder={t("namePlaceholder")}
            className="h-11 w-full rounded-xl border bg-card px-4 text-sm outline-none focus:ring-2 focus:ring-ring" />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => finish()} className="h-10 rounded-full border px-5 text-sm hover:bg-muted">{t("skipName")}</button>
            <button type="submit" disabled={!normalizeDisplayName(name)} className="h-10 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50">{t("saveName")}</button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
