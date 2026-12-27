import { createFileRoute } from "@tanstack/react-router";
import { termBySlug } from "@/lib/data";
import { useStore } from "@/lib/store";
import { Empty, PageHeader, TermCard } from "@/components/ui-bits";

export const Route = createFileRoute("/favorites")({
  head: () => ({ meta: [{ title: "Favorites — Omar's Dev Dictionary" }, { name: "description", content: "Your saved programming terms." }, { property: "og:title", content: "Favorites — Omar's Dev Dictionary" }, { property: "og:description", content: "Your saved programming terms." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Favs,
});

function Favs() {
  const { t, favorites } = useStore();
  const list = favorites.map(termBySlug).filter(Boolean);
  return (
    <div>
      <PageHeader title={t("favorites")} sub={`${list.length} ${t("terms")}`} />
      {list.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((x) => <TermCard key={x!.slug} term={x!} />)}</div> : <Empty text={t("emptyFav")} />}
    </div>
  );
}
