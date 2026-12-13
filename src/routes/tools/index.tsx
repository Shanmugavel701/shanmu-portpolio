import { useState, useEffect, useMemo } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { AIAssistant } from "@/components/site/AIAssistant";
import { ToolsSidebar } from "@/components/tools/ToolsSidebar";
import { ToolCard } from "@/components/tools/ToolCard";
import {
  TOOL_CATEGORIES,
  TOOLS_CATALOG,
  getPopularTools,
  getToolBySlug,
  getCategoryById,
  type ToolCategoryId,
} from "@/data/toolsCatalog";
import {
  getFavoriteToolSlugs,
  getRecentToolSlugs,
} from "@/lib/toolsPrefs";
import {
  SITE_URL,
  siteNavigationSchema,
  createBreadcrumbSchema,
} from "@/data/seoSchemas";
import { Upload, ShieldCheck, Sparkles, Star, Clock } from "lucide-react";

const pageTitle = "Free Online Tools (100% Local & Private) | Calculators, Image, PDF & SEO | VelzX";
const pageDescription =
  "50+ free browser-based tools running 100% locally with zero uploads: Indian EMI, GST & Income Tax calculators, Image Compressor, Merge/Split PDF, Word Counter, JSON Formatter, and Tamil Font Converter.";
const canonicalUrl = `${SITE_URL}/tools`;

const collectionSchema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": `${canonicalUrl}#collection`,
  url: canonicalUrl,
  name: pageTitle,
  description: pageDescription,
  author: { "@id": `${SITE_URL}/#person` },
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: TOOLS_CATALOG.length,
    itemListElement: TOOLS_CATALOG.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      url: `${SITE_URL}/tools/${t.slug}`,
    })),
  },
};

const breadcrumbs = createBreadcrumbSchema([{ name: "Tools", url: "/tools" }]);

export const Route = createFileRoute("/tools/")({
  validateSearch: (search: Record<string, unknown>) => ({
    category: typeof search["category"] === "string" ? (search["category"] as ToolCategoryId) : undefined,
  }),
  head: () => ({
    meta: [
      { title: pageTitle },
      { name: "description", content: pageDescription },
      { name: "robots", content: "index, follow, max-snippet:-1, max-image-preview:large" },
      { property: "og:title", content: pageTitle },
      { property: "og:description", content: pageDescription },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonicalUrl },
      { property: "og:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: pageTitle },
      { name: "twitter:description", content: pageDescription },
      { name: "twitter:image", content: `${SITE_URL}/og-image.jpg` },
    ],
    links: [{ rel: "canonical", href: canonicalUrl }],
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(collectionSchema) },
      { type: "application/ld+json", children: JSON.stringify(breadcrumbs) },
      { type: "application/ld+json", children: JSON.stringify(siteNavigationSchema) },
    ],
  }),
  component: ToolsHubPage,
});

function ToolsHubPage() {
  const { category } = Route.useSearch();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeView, setActiveView] = useState<"home" | "all" | "recent" | "favorites">("home");
  const [activeCategory, setActiveCategory] = useState<ToolCategoryId | "all">(category || "all");
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const [favSlugs, setFavSlugs] = useState<string[]>([]);
  const [detectedHint, setDetectedHint] = useState<{ label: string; slugs: string[] } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    setRecentSlugs(getRecentToolSlugs());
    setFavSlugs(getFavoriteToolSlugs());
  }, []);

  useEffect(() => {
    if (category) {
      setActiveCategory(category);
      setActiveView("all");
    }
  }, [category]);

  const popularTools = useMemo(() => getPopularTools(), []);

  const filteredTools = useMemo(() => {
    let list = TOOLS_CATALOG;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.shortDesc.toLowerCase().includes(q) ||
          t.keywords.some((k) => k.includes(q))
      );
    }
    if (activeView === "recent") {
      return recentSlugs.map(getToolBySlug).filter(Boolean) as typeof TOOLS_CATALOG;
    }
    if (activeView === "favorites") {
      return favSlugs.map(getToolBySlug).filter(Boolean) as typeof TOOLS_CATALOG;
    }
    if (activeCategory !== "all") {
      list = list.filter((t) => t.category === activeCategory);
    }
    return list;
  }, [searchQuery, activeView, activeCategory, recentSlugs, favSlugs]);

  const handleSmartDetect = (file: File) => {
    if (file.type.startsWith("image/")) {
      setDetectedHint({
        label: `Detected image (${file.name}) — open an Image Tool:`,
        slugs: ["image-compressor", "image-resizer", "image-converter", "background-remover", "image-to-pdf"],
      });
    } else if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
      setDetectedHint({
        label: `Detected PDF (${file.name}) — open a PDF Tool:`,
        slugs: ["merge-pdf", "split-pdf", "compress-pdf", "pdf-to-word", "pdf-to-jpg"],
      });
    } else {
      setDetectedHint({
        label: `Detected text/document (${file.name}) — open a Text or Dev Tool:`,
        slugs: ["word-counter", "json-formatter", "word-to-pdf", "keyword-density-checker"],
      });
    }
  };

  const showCatalogGrid = searchQuery.trim().length > 0 || activeView !== "home" || activeCategory !== "all";

  const QUICK_ACTION_PILLS: { slug: string; pillClass: string; dotClass: string }[] = [
    { slug: "invoice-generator", pillClass: "bg-[#fef3c7] border-amber-900/20 hover:bg-[#fde68a]", dotClass: "bg-amber-600" },
    { slug: "widget-builder", pillClass: "bg-[#fde68a] border-amber-900/25 hover:bg-[#fcd34d]", dotClass: "bg-yellow-700" },
    { slug: "review-collector", pillClass: "bg-[#fef9c3] border-yellow-900/20 hover:bg-[#fef08a]", dotClass: "bg-amber-500" },
    { slug: "social-generator", pillClass: "bg-[#fce7f3] border-pink-900/20 hover:bg-[#fbcfe8]", dotClass: "bg-pink-600" },
    { slug: "marketplace-listing-helper", pillClass: "bg-[#fed7aa] border-orange-900/20 hover:bg-[#fdba74]", dotClass: "bg-orange-600" },
    { slug: "meta-ads-helper", pillClass: "bg-[#d8f3fe] border-sky-900/20 hover:bg-[#bae6fd]", dotClass: "bg-sky-600" },
    { slug: "keyword-planner", pillClass: "bg-[#fee2e2] border-rose-900/20 hover:bg-[#fecaca]", dotClass: "bg-rose-600" },
    { slug: "govt-tools", pillClass: "bg-[#e0e7ff] border-indigo-900/20 hover:bg-[#c7d2fe]", dotClass: "bg-indigo-600" },
    { slug: "emi-calculator", pillClass: "bg-[#dbeafe] border-blue-900/20 hover:bg-[#bfdbfe]", dotClass: "bg-blue-600" },
    { slug: "gst-calculator", pillClass: "bg-[#dcfce7] border-emerald-900/20 hover:bg-[#bbf7d0]", dotClass: "bg-emerald-600" },
    { slug: "merge-pdf", pillClass: "bg-[#fecdd3] border-red-900/20 hover:bg-[#fda4af]", dotClass: "bg-red-600" },
    { slug: "image-compressor", pillClass: "bg-[#f3e8ff] border-purple-900/20 hover:bg-[#e9d5ff]", dotClass: "bg-purple-600" },
    { slug: "json-formatter", pillClass: "bg-[#e0f2fe] border-cyan-900/20 hover:bg-[#bae6fd]", dotClass: "bg-cyan-600" },
    { slug: "qr-code-generator", pillClass: "bg-[#ecfccb] border-lime-900/20 hover:bg-[#d9f99d]", dotClass: "bg-lime-700" },
    { slug: "resume-builder", pillClass: "bg-[#ffedd5] border-orange-900/20 hover:bg-[#fed7aa]", dotClass: "bg-orange-600" },
  ];

  return (
    <div className="min-h-screen bg-[#f6f7f5] font-sans text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-[1440px] px-4 pt-24 pb-20 md:px-8 md:pt-28">
        {/* Top Local Status Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[1.5px] border-slate-900 bg-white px-4 py-2.5 text-xs shadow-[0_2px_0_rgba(15,23,42,0.06)]">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>VelzX Utility Suite · {TOOLS_CATALOG.length} Free Browser Tools</span>
          </div>
          <div className="flex items-center gap-4 text-[#0d4a35] font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" /> 100% Local · 0 Uploads · Zero Ads
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:flex-row items-start">
          {/* Sidebar */}
          <ToolsSidebar
            activeCategory={activeCategory}
            activeView={activeView}
            searchQuery={searchQuery}
            onSearchChange={(q) => {
              setSearchQuery(q);
              if (q.trim()) setActiveView("all");
            }}
            onSelectCategory={(cat) => {
              setActiveCategory(cat);
              setActiveView("all");
              setSearchQuery("");
            }}
            onSelectView={(v) => {
              setActiveView(v);
              setActiveCategory("all");
              setSearchQuery("");
            }}
          />

          {/* Main Workspace */}
          <div className="flex-1 min-w-0 space-y-6 w-full">
            {!showCatalogGrid && (
              <>
                {/* Hero + Smart Dropzone Twin Bento Row */}
                <section className="grid gap-5 lg:grid-cols-[1.28fr_0.72fr] items-stretch">
                  {/* Left Hero Card (Buttercream) */}
                  <div className="flex flex-col justify-between rounded-2xl border-[1.5px] border-slate-900 bg-[#fcf7d9] p-6 sm:p-8 shadow-[0_2px_0_rgba(15,23,42,0.06)] space-y-5">
                    <div className="space-y-4">
                      <div className="inline-flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/20 bg-[#73dc26] px-3 py-1 text-[11px] font-bold text-slate-950">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#0d4a35]" />
                          {TOOLS_CATALOG.length} Tools · Free Forever
                        </span>
                        <span className="rounded-full border border-slate-400/60 bg-white/95 px-3 py-1 text-[11px] font-medium text-slate-700">
                          Zero Ads · No Upload · No Sign-Up
                        </span>
                      </div>

                      <h1 className="font-sans text-3xl sm:text-[2.6rem] font-extrabold leading-[1.12] tracking-tight text-slate-950">
                        VelzX Tools:{" "}
                        <span className="inline-block rounded-md bg-[#ffd166] px-2 py-0.5 text-slate-950">
                          {TOOLS_CATALOG.length} Free Online Tools
                        </span>{" "}
                        in Your Browser.
                      </h1>

                      <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed max-w-xl">
                        Calculate Indian EMIs, GST &amp; Income Tax, compress images, merge PDFs, format JSON, build ATS resumes, and convert Tamil fonts strictly in browser RAM—zero uploads, zero watermarks.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCategory("all");
                          setActiveView("all");
                        }}
                        className="rounded-xl border-[1.5px] border-slate-900 bg-[#0d4a35] hover:bg-[#093828] px-5 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer"
                      >
                        Browse all {TOOLS_CATALOG.length} tools
                      </button>
                      <Link
                        to="/tools/$slug"
                        params={{ slug: "emi-calculator" }}
                        className="rounded-xl border-[1.5px] border-slate-900 bg-white hover:bg-slate-50 px-5 py-2.5 text-xs font-bold text-slate-900 transition-colors"
                      >
                        Open EMI Calculator →
                      </Link>
                    </div>
                  </div>

                  {/* Right Smart Drop Card (Apricot / Peach Bento Box) */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      const f = e.dataTransfer.files?.[0];
                      if (f) handleSmartDetect(f);
                    }}
                    className="flex flex-col rounded-2xl border-[1.5px] border-slate-900 bg-[#f8ba8e] p-3 shadow-[0_2px_0_rgba(15,23,42,0.06)]"
                  >
                    <label
                      className={`flex-1 flex flex-col items-center justify-center rounded-xl border-[1.5px] border-dashed border-slate-900 px-5 py-6 text-center cursor-pointer transition-colors ${
                        isDragging ? "bg-[#f8d0b4]" : "bg-[#fce0cc]"
                      }`}
                    >
                      <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl text-slate-800">
                        <Upload className="h-6 w-6" />
                      </div>
                      <p className="font-sans text-lg font-extrabold text-slate-950">
                        Drop anything to start
                      </p>
                      <p className="mt-1 text-xs text-slate-700">
                        We detect your file locally and suggest matching tools.
                      </p>
                      <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                        {["Image", "PDF", "JSON", "Text", "WebP", "DOCX"].map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-slate-900/20 bg-[#fdf0e6] px-2 py-0.5 text-[11px] font-medium text-slate-700"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <span className="mt-4 inline-flex rounded-xl border-[1.5px] border-slate-900 bg-[#ef9b57] hover:bg-[#e78d45] px-5 py-2 text-xs font-bold text-slate-950 shadow-[2px_2px_0_#0f172a] transition-all">
                        Choose local file
                      </span>
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleSmartDetect(f);
                          e.target.value = "";
                        }}
                      />
                      <p className="mt-4 text-[11px] font-medium text-slate-700">
                        • 0 bytes uploaded · runs strictly on this device
                      </p>
                    </label>

                    {detectedHint && (
                      <div className="mt-2.5 rounded-xl border-[1.5px] border-slate-900 bg-white p-3 text-left space-y-2">
                        <p className="text-xs font-bold text-slate-900">{detectedHint.label}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {detectedHint.slugs.map((s) => {
                            const t = getToolBySlug(s);
                            if (!t) return null;
                            return (
                              <Link
                                key={s}
                                to="/tools/$slug"
                                params={{ slug: s }}
                                className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:border-slate-900 hover:bg-amber-50"
                              >
                                {t.name}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </section>

                {/* Quick Actions Bento Container */}
                <section className="rounded-2xl border-[1.5px] border-slate-900 bg-white p-5 sm:p-6 shadow-[0_2px_0_rgba(15,23,42,0.06)] space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-sans text-lg sm:text-xl font-extrabold text-slate-950">
                      Quick actions
                    </h2>
                    <span className="text-xs font-medium text-slate-500">
                      100% Free · Instant Launch
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_ACTION_PILLS.map((item) => {
                      const t = getToolBySlug(item.slug);
                      if (!t) return null;
                      return (
                        <Link
                          key={item.slug}
                          to="/tools/$slug"
                          params={{ slug: item.slug }}
                          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold text-slate-900 transition-all hover:-translate-y-0.5 ${item.pillClass}`}
                        >
                          <span className={`h-2 w-2 rounded-full shrink-0 ${item.dotClass}`} />
                          <span>{t.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                </section>

                {/* Recent & Favorites */}
                <section className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border-[1.5px] border-slate-900 bg-white p-5 space-y-3 shadow-[0_2px_0_rgba(15,23,42,0.06)]">
                    <div className="flex items-center justify-between">
                      <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        <Clock className="h-4 w-4 text-amber-600" /> Recently used
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveView("recent")}
                        className="text-xs font-semibold text-[#0d4a35] hover:underline cursor-pointer"
                      >
                        All →
                      </button>
                    </div>
                    {recentSlugs.length ? (
                      <div className="flex flex-wrap gap-2">
                        {recentSlugs.map((slug) => {
                          const t = getToolBySlug(slug);
                          return t ? (
                            <Link
                              key={slug}
                              to="/tools/$slug"
                              params={{ slug }}
                              className="rounded-full border border-slate-300 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-800 hover:border-slate-900"
                            >
                              {t.name}
                            </Link>
                          ) : null;
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">
                        Open any tool and it will appear here for one-click return.
                      </p>
                    )}
                  </div>

                  <div className="rounded-2xl border-[1.5px] border-slate-900 bg-white p-5 space-y-3 shadow-[0_2px_0_rgba(15,23,42,0.06)]">
                    <div className="flex items-center justify-between">
                      <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        <Star className="h-4 w-4 text-amber-500" /> Your favorites
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveView("favorites")}
                        className="text-xs font-semibold text-[#0d4a35] hover:underline cursor-pointer"
                      >
                        Manage →
                      </button>
                    </div>
                    {favSlugs.length ? (
                      <div className="flex flex-wrap gap-2">
                        {favSlugs.map((slug) => {
                          const t = getToolBySlug(slug);
                          return t ? (
                            <Link
                              key={slug}
                              to="/tools/$slug"
                              params={{ slug }}
                              className="rounded-full border border-amber-400 bg-amber-50 px-3 py-1 text-xs font-semibold text-slate-900 hover:bg-amber-100"
                            >
                              ★ {t.name}
                            </Link>
                          ) : null;
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">
                        Click ☆ Save on any tool page to pin it here for quick access.
                      </p>
                    )}
                  </div>
                </section>

                {/* Most Popular Browser Tools */}
                <section className="space-y-4 pt-2">
                  <div className="flex items-center justify-between">
                    <h2 className="font-sans text-2xl font-extrabold text-slate-950 flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-amber-500" /> Most popular browser tools
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveView("all")}
                      className="text-xs font-bold text-[#0d4a35] hover:underline cursor-pointer"
                    >
                      Browse all {TOOLS_CATALOG.length} →
                    </button>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {popularTools.map((tool) => (
                      <ToolCard key={tool.slug} tool={tool} />
                    ))}
                  </div>
                </section>

                {/* Browse All Categories */}
                <section className="space-y-4 pt-2">
                  <h2 className="font-sans text-2xl font-extrabold text-slate-950">
                    Browse all {TOOL_CATEGORIES.length} categories ({TOOLS_CATALOG.length} free tools)
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {TOOL_CATEGORIES.map((cat) => {
                      const tools = TOOLS_CATALOG.filter((t) => t.category === cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setActiveCategory(cat.id);
                            setActiveView("all");
                          }}
                          className="text-left rounded-2xl border-[1.5px] border-slate-900 bg-white p-5 transition-all hover:-translate-y-0.5 shadow-[0_2px_0_rgba(15,23,42,0.06)] hover:shadow-[3px_3px_0_#0f172a] space-y-2 cursor-pointer"
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-2 font-sans text-lg font-extrabold text-slate-950">
                              <span className={`h-2.5 w-2.5 rounded-full ${cat.dotColor}`} />
                              {cat.name}
                            </span>
                            <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                              {tools.length}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{cat.description}</p>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </>
            )}

            {/* Filtered / Category / All Tools Grid */}
            {showCatalogGrid && (
              <section className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[1.5px] border-slate-900 bg-white p-5 shadow-[0_2px_0_rgba(15,23,42,0.06)]">
                  <div>
                    <h1 className="font-sans text-2xl sm:text-3xl font-extrabold text-slate-950">
                      {searchQuery
                        ? `Search results for "${searchQuery}"`
                        : activeView === "recent"
                        ? "Recently Used Tools"
                        : activeView === "favorites"
                        ? "Your Favorite Tools"
                        : activeCategory !== "all"
                        ? getCategoryById(activeCategory)?.name
                        : `All ${TOOLS_CATALOG.length} Browser Tools`}
                    </h1>
                    <p className="text-xs text-slate-600 mt-1">
                      Showing {filteredTools.length} tool(s) · 100% local execution
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setActiveCategory("all");
                      setActiveView("home");
                      navigate({ to: "/tools", search: { category: undefined } });
                    }}
                    className="rounded-xl border-[1.5px] border-slate-900 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-900 cursor-pointer"
                  >
                    ← Back to Tools Home
                  </button>
                </div>

                {filteredTools.length > 0 ? (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredTools.map((tool) => (
                      <ToolCard key={tool.slug} tool={tool} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border-[1.5px] border-slate-900 bg-white p-10 text-center space-y-2">
                    <p className="text-sm font-bold text-slate-900">No tools matched your filter.</p>
                    <p className="text-xs text-slate-500">Try clearing your search or browsing all categories.</p>
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </main>

      <Footer />
      <AIAssistant />
    </div>
  );
}
