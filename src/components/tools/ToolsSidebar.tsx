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
    <aside className="w-full lg:w-64 shrink-0 space-y-4">
      {/* Search box */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={`Search ${TOOLS_CATALOG.length} tools...`}
          className="w-full rounded-xl border-[1.5px] border-slate-900 bg-white py-2.5 pl-9 pr-12 text-xs font-medium text-slate-900 placeholder:text-slate-400 shadow-[0_2px_0_rgba(15,23,42,0.06)] focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
        />
        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[0.65rem] font-semibold text-slate-500">
          ⌘K
        </span>
      </div>

      {/* Primary views */}
      <div className="rounded-2xl border-[1.5px] border-slate-900 bg-white p-2 space-y-1 shadow-[0_2px_0_rgba(15,23,42,0.06)]">
        {onSelectView ? (
          <>
            <button
              type="button"
              onClick={() => onSelectView("home")}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                activeView === "home"
                  ? "bg-[#0d4a35] text-white"
                  : "text-slate-800 hover:bg-slate-100"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Sparkles className={`h-3.5 w-3.5 ${activeView === "home" ? "text-emerald-300" : "text-slate-500"}`} />
                Tools Home
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSelectView("all")}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                activeView === "all"
                  ? "bg-[#0d4a35] text-white"
                  : "text-slate-800 hover:bg-slate-100"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Layers className="h-3.5 w-3.5 opacity-80" /> All Tools
              </span>
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                  activeView === "all"
                    ? "bg-white/15 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-600"
                }`}
              >
                {TOOLS_CATALOG.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSelectView("recent")}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                activeView === "recent"
                  ? "bg-[#0d4a35] text-white"
                  : "text-slate-800 hover:bg-slate-100"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Clock className="h-3.5 w-3.5 opacity-80" /> Recent
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSelectView("favorites")}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                activeView === "favorites"
                  ? "bg-[#0d4a35] text-white"
                  : "text-slate-800 hover:bg-slate-100"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Star className={`h-3.5 w-3.5 ${activeView === "favorites" ? "text-amber-300" : "opacity-80"}`} />
                Favorites
              </span>
            </button>
          </>
        ) : (
          <Link
            to="/tools"
            search={{ category: undefined }}
            className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
          >
            <span className="flex items-center gap-2">
              <Layers className="h-3.5 w-3.5 text-emerald-700" /> All {TOOLS_CATALOG.length} Tools
            </span>
          </Link>
        )}
      </div>

      {/* Categories */}
      <div className="rounded-2xl border-[1.5px] border-slate-900 bg-white p-3 space-y-1 shadow-[0_2px_0_rgba(15,23,42,0.06)]">
        <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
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
                className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#0d4a35] text-white"
                    : "text-slate-800 hover:bg-slate-100"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <span className={`h-2 w-2 rounded-full shrink-0 ${cat.dotColor}`} />
                  <span className="truncate">{cat.shortName}</span>
                </span>
                <span
                  className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                    isActive
                      ? "bg-white/15 text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-600"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          }

          return (
            <Link
              key={cat.id}
              to="/tools"
              search={{ category: cat.id }}
              className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors ${
                isActive
                  ? "bg-[#0d4a35] text-white"
                  : "text-slate-800 hover:bg-slate-100"
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <span className={`h-2 w-2 rounded-full shrink-0 ${cat.dotColor}`} />
                <span className="truncate">{cat.shortName}</span>
              </span>
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                  isActive
                    ? "bg-white/15 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-600"
                }`}
              >
                {count}
              </span>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
