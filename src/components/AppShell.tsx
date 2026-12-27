import { Link } from "@tanstack/react-router";
import { BookOpen, Bookmark, Clock, GitCompare, LayoutDashboard, Moon, Route as RouteIcon, Settings, Sun, TrendingUp, Languages, Layers } from "lucide-react";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";
import type { TKey } from "@/lib/i18n";
import { ProfileDrawer } from "@/components/ProfileDrawer";

const nav: { to: string; key: TKey; icon: typeof BookOpen }[] = [
  { to: "/", key: "dashboard", icon: LayoutDashboard },
  { to: "/dictionary", key: "dictionary", icon: BookOpen },
  { to: "/domains", key: "domains", icon: Layers },
  { to: "/paths", key: "paths", icon: RouteIcon },
  { to: "/compare", key: "compare", icon: GitCompare },
  { to: "/favorites", key: "favorites", icon: Bookmark },
  { to: "/recent", key: "recent", icon: Clock },
  { to: "/progress", key: "progress", icon: TrendingUp },
  { to: "/settings", key: "settings", icon: Settings },
];
const mobile = ["/", "/dictionary", "/paths", "/favorites", "/settings"];

export function AppShell({ children }: { children: ReactNode }) {
  const { t, theme, lang, set } = useStore();
  return (
    <div className="min-h-screen lg:flex">
      <aside className="hidden lg:flex lg:w-64 shrink-0 flex-col border-e bg-sidebar sticky top-0 h-screen p-5">
        <Brand />
        <nav className="mt-8 flex flex-col gap-1">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              activeProps={{ className: "bg-sidebar-accent !text-sidebar-accent-foreground font-medium" }}>
              <n.icon className="size-4" />{t(n.key)}
            </Link>
          ))}
        </nav>
        <div className="mt-auto text-xs text-muted-foreground">v1.0 · {lang === "ar" ? "صُنع بعناية" : "Crafted with care"}</div>
      </aside>
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b bg-background/80 backdrop-blur px-4 sm:px-8 h-16">
          <div className="lg:hidden"><Brand /></div>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-2">
            <button onClick={() => set({ lang: lang === "en" ? "ar" : "en" })} aria-label="Toggle language"
              className="inline-flex items-center gap-2 rounded-full border px-3 h-9 text-sm hover:bg-muted">
              <Languages className="size-4" />{lang === "en" ? "العربية" : "English"}
            </button>
            <button onClick={() => set({ theme: theme === "dark" ? "light" : "dark" })} aria-label="Toggle theme"
              className="inline-flex size-9 items-center justify-center rounded-full border hover:bg-muted">
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
            <ProfileDrawer />
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 sm:px-8 py-8 pb-28 lg:pb-12">{children}</main>
      </div>
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 border-t bg-background/95 backdrop-blur">
        {nav.filter((n) => mobile.includes(n.to)).map((n) => (
          <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }}
            className="flex flex-col items-center gap-1 py-2.5 text-[11px] text-muted-foreground"
            activeProps={{ className: "!text-primary font-medium" }}>
            <n.icon className="size-5" /><span className="truncate max-w-full px-1">{t(n.key)}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}

function Brand() {
  const { lang } = useStore();
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <img src="/assets/brand/omar-mark-r.jpg" alt="" width={36} height={36} className="size-9 shrink-0 rounded-full object-cover" />
      <span className="leading-tight">
        <span className="block font-display text-lg font-semibold">{lang === "ar" ? "قاموس عمر" : "Omar's Dev"}</span>
        <span className="block text-[11px] uppercase tracking-widest text-muted-foreground">{lang === "ar" ? "للمطورين" : "Dictionary"}</span>
      </span>
    </Link>
  );
}
