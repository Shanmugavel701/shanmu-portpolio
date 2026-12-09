import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { Search, Layers, Clock, Star, Sparkles } from "lucide-react";
import {
  TOOL_CATEGORIES,
  TOOLS_CATALOG,
  getToolsByCategory,
  type ToolCategoryId,
} from "@/data/toolsCatalog";

export function ToolsSidebar({
  activeCategory,
  activeView,
  searchQuery,
  onSearchChange,
  onSelectCategory,
  onSelectView,
}: {
  activeCategory?: ToolCategoryId | "all";
  activeView?: "home" | "all" | "recent" | "favorites";
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectCategory?: (cat: ToolCategoryId | "all") => void;
  onSelectView?: (view: "home" | "all" | "recent" | "favorites") => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <aside className="w-full lg:w-64 shrink-0 space-y-5">
      {/* Search box */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={`Search ${TOOLS_CATALOG.length} tools...`}
          className="w-full rounded-xl border border-border bg-card py-2.5 pl-9 pr-12 text-xs text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none"
        />
        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-border bg-background px-1.5 py-0.5 text-[0.65rem] text-muted-foreground">
          ⌘K
        </span>
      </div>

      {/* Primary views */}
      <div className="rounded-2xl border border-border bg-card p-2 space-y-1">
        {onSelectView ? (
          <>
            <button
              type="button"
              onClick={() => onSelectView("home")}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                activeView === "home"
                  ? "bg-deep text-cream"
                  : "text-foreground hover:bg-secondary"
              }`}
            >
              <span className="flex items-center gap-2"><Sparkles className="h-3.5 w-3.5 text-gold" /> Tools Home</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectView("all")}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                activeView === "all"
                  ? "bg-deep text-cream"
                  : "text-foreground hover:bg-secondary"
              }`}
            >
              <span className="flex items-center gap-2"><Layers className="h-3.5 w-3.5" /> All Tools</span>
              <span className="text-[0.68rem] opacity-75">{TOOLS_CATALOG.length}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectView("recent")}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                activeView === "recent"
                  ? "bg-deep text-cream"
                  : "text-foreground hover:bg-secondary"
              }`}
            >
              <span className="flex items-center gap-2"><Clock className="h-3.5 w-3.5" /> Recent</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectView("favorites")}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                activeView === "favorites"
                  ? "bg-deep text-cream"
                  : "text-foreground hover:bg-secondary"
              }`}
            >
              <span className="flex items-center gap-2"><Star className="h-3.5 w-3.5 text-gold" /> Favorites</span>
            </button>
          </>
        ) : (
          <Link
            to="/tools"
            search={{ category: undefined }}
            className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-foreground hover:bg-secondary"
          >
            <span className="flex items-center gap-2"><Layers className="h-3.5 w-3.5 text-gold" /> All {TOOLS_CATALOG.length} Tools</span>
          </Link>
        )}
      </div>

      {/* Categories */}
      <div className="rounded-2xl border border-border bg-card p-3 space-y-1.5">
        <p className="px-2 pb-1 text-[0.65rem] font-semibold uppercase tracking-widest text-muted-foreground">
          Categories
        </p>
        {TOOL_CATEGORIES.map((cat) => {
          const count = getToolsByCategory(cat.id).length;
          const isActive = activeCategory === cat.id;

          if (onSelectCategory) {
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-deep text-cream"
                    : "text-foreground hover:bg-secondary"
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <span className={`h-2 w-2 rounded-full shrink-0 ${cat.dotColor}`} />
                  <span className="truncate">{cat.shortName}</span>
                </span>
                <span className="text-[0.68rem] opacity-70">{count}</span>
              </button>
            );
          }

          return (
            <Link
              key={cat.id}
              to="/tools"
              search={{ category: cat.id }}
              className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? "bg-deep text-cream"
                  : "text-foreground hover:bg-secondary"
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <span className={`h-2 w-2 rounded-full shrink-0 ${cat.dotColor}`} />
                <span className="truncate">{cat.shortName}</span>
              </span>
              <span className="text-[0.68rem] opacity-70">{count}</span>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
