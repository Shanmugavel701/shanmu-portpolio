import { Link } from "@tanstack/react-router";
import { getCategoryById, type ToolDefinition } from "@/data/toolsCatalog";
import { ToolIllustration } from "./ToolIllustration";

function getActionLabel(tool: ToolDefinition): string {
  if (tool.category === "calculators") return "Calculate Now";
  if (tool.category === "converters" || tool.slug.includes("-to-")) return "Convert Now";
  if (tool.slug.includes("generator") || tool.slug.includes("builder")) return "Generate Now";
  return "Open Tool";
}

export function ToolCard({ tool }: { tool: ToolDefinition }) {
  const cat = getCategoryById(tool.category);
  const ctaLabel = getActionLabel(tool);

  return (
    <Link
      to="/tools/$slug"
      params={{ slug: tool.slug }}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-gold/70 hover:shadow-[0_14px_30px_rgba(15,23,42,0.08)]"
    >
      <div>
        {/* Top Row: Category Pill on Left + Colored Flat Illustration on Right */}
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-slate-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-600">
            <span className={`h-2 w-2 rounded-full shrink-0 ${cat?.dotColor || "bg-emerald-500"}`} />
            <span>{cat?.shortName || tool.category}</span>
          </span>

          <ToolIllustration
            slug={tool.slug}
            category={tool.category}
            className="h-14 w-14 shrink-0 transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        {/* Title */}
        <h3 className="mt-2 font-sans text-lg sm:text-[1.2rem] font-bold leading-snug tracking-tight text-slate-950 group-hover:text-emerald-950 transition-colors">
          {tool.name}
        </h3>

        {/* Description */}
        <p className="mt-2 text-[13px] leading-relaxed text-slate-600 line-clamp-3">
          {tool.shortDesc}
        </p>
      </div>

      {/* Bottom Action Pill (Clean subtle outline at rest, filled/accented on hover) */}
      <div className="mt-4 pt-1">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs transition-all duration-200 group-hover:border-slate-900 group-hover:bg-slate-900 group-hover:text-white">
          <span>{ctaLabel}</span>
          <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">
            →
          </span>
        </span>
      </div>
    </Link>
  );
}
