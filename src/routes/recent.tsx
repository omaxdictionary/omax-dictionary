import { createFileRoute } from "@tanstack/react-router";
import { termBySlug } from "@/lib/data";
import { useStore } from "@/lib/store";
import { Empty, PageHeader, TermCard } from "@/components/ui-bits";

export const Route = createFileRoute("/recent")({
  head: () => ({ meta: [{ title: "Recent terms — Omar's Dev Dictionary" }, { name: "description", content: "Programming terms you viewed recently." }, { property: "og:title", content: "Recent terms — Omar's Dev Dictionary" }, { property: "og:description", content: "Programming terms you viewed recently." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Recent,
});

function Recent() {
  const { t, recent, set } = useStore();
  const list = recent.map(termBySlug).filter(Boolean);
  return (
    <div>
      <PageHeader title={t("recent")}>
        {list.length > 0 && <button onClick={() => set({ recent: [] })} className="rounded-full border px-4 h-9 text-sm hover:bg-muted">{t("clear")}</button>}
      </PageHeader>
      {list.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((x) => <TermCard key={x!.slug} term={x!} />)}</div> : <Empty text={t("emptyRecent")} />}
    </div>
  );
}
