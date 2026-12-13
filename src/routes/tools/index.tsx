import { useState, useEffect, useMemo } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { AIAssistant } from "@/components/site/AIAssistant";
import { ToolsSidebar } from "@/components/tools/ToolsSidebar";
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
import { Upload, ShieldCheck, ArrowRight, Sparkles, Star, Clock } from "lucide-react";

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

  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />

      <main className="mx-auto max-w-[1440px] px-4 pt-24 pb-20 md:px-8 md:pt-28">
        {/* Top Local Status Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 font-medium text-foreground">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>VelzX Utility Suite · {TOOLS_CATALOG.length} Free Browser Tools</span>
          </div>
          <div className="flex items-center gap-4 text-emerald-700 dark:text-emerald-400 font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" /> 100% Local · 0 Uploads · Zero Ads
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-8 lg:flex-row">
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
          <div className="flex-1 min-w-0 space-y-10">
            {!showCatalogGrid && (
              <>
                {/* Hero + Smart Dropzone (Jellykit style in VelzX palette) */}
                <section className="grid gap-6 rounded-3xl border border-border bg-card p-6 sm:p-8 lg:grid-cols-[1.2fr_0.8fr] items-center shadow-sm">
                  <div className="space-y-4">
                    <div className="inline-flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[0.7rem] font-semibold text-emerald-700 dark:text-emerald-300">
                        ● {TOOLS_CATALOG.length} Tools · Free Forever
                      </span>
                      <span className="rounded-full border border-border bg-background px-3 py-1 text-[0.7rem] text-muted-foreground">
                        Zero Ads · No Upload · No Sign-Up
                      </span>
                    </div>

                    <h1 className="font-sans text-3xl sm:text-5xl font-semibold leading-[1.08] text-foreground">
                      VelzX Tools:{" "}
                      <span className="inline-block rounded-lg bg-gold/25 px-2 text-primary">
                        {TOOLS_CATALOG.length} Free Online Tools
                      </span>{" "}
                      in Your Browser.
                    </h1>

                    <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl">
                      Calculate Indian EMIs, GST &amp; Income Tax, compress images, merge PDFs, format JSON, build ATS resumes, and convert Tamil fonts strictly in browser RAM—zero uploads, zero watermarks.
                    </p>

                    <div className="flex flex-wrap gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCategory("all");
                          setActiveView("all");
                        }}
                        className="rounded-xl bg-deep px-5 py-2.5 text-xs font-semibold text-cream hover:opacity-90"
                      >
                        Browse all {TOOLS_CATALOG.length} tools
                      </button>
                      <Link
                        to="/tools/$slug"
                        params={{ slug: "emi-calculator" }}
                        className="rounded-xl border border-border bg-background px-5 py-2.5 text-xs font-semibold text-foreground hover:border-gold"
                      >
                        Open EMI Calculator →
                      </Link>
                    </div>
                  </div>

                  {/* Smart File Detector Card */}
                  <div className="rounded-2xl border-2 border-dashed border-border bg-background/80 p-6 text-center space-y-3">
                    <label className="cursor-pointer block space-y-2">
                      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-gold/20 text-gold">
                        <Upload className="h-5 w-5" />
                      </div>
                      <p className="font-sans text-xl font-semibold text-foreground">
                        Drop anything to start
                      </p>
                      <p className="text-xs text-muted-foreground">
                        We detect your file locally and suggest matching tools.
                      </p>
                      <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                        {["Image", "PDF", "JSON", "Text", "WebP", "DOCX"].map((tag) => (
                          <span key={tag} className="rounded border border-border bg-card px-2 py-0.5 text-[0.65rem] text-muted-foreground">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <span className="mt-3 inline-flex rounded-lg bg-gold px-4 py-2 text-xs font-semibold text-ink">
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
                    </label>
                    <p className="text-[0.68rem] text-emerald-700 dark:text-emerald-400">
                      ● 0 bytes uploaded · runs strictly on this device
                    </p>

                    {detectedHint && (
                      <div className="mt-3 rounded-xl border border-gold/40 bg-gold/10 p-3 text-left space-y-2">
                        <p className="text-xs font-semibold text-foreground">{detectedHint.label}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {detectedHint.slugs.map((s) => {
                            const t = getToolBySlug(s);
                            if (!t) return null;
                            return (
                              <Link
                                key={s}
                                to="/tools/$slug"
                                params={{ slug: s }}
                                className="rounded-lg bg-card border border-border px-2.5 py-1 text-[0.7rem] font-medium hover:border-gold"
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

                {/* Quick Actions */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-sans text-xl font-semibold text-foreground">Quick actions</h2>
                    <span className="text-xs text-muted-foreground">100% Free · Instant Launch</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "invoice-generator",
                      "widget-builder",
                      "review-collector",
                      "social-generator",
                      "marketplace-listing-helper",
                      "meta-ads-helper",
                      "keyword-planner",
                      "govt-tools",
                      "emi-calculator",
                      "gst-calculator",
                      "merge-pdf",
                      "image-compressor",
                      "json-formatter",
                      "qr-code-generator",
                      "resume-builder",
                    ].map((slug) => {
                      const t = getToolBySlug(slug);
                      if (!t) return null;
                      const cat = getCategoryById(t.category);
                      return (
                        <Link
                          key={slug}
                          to="/tools/$slug"
                          params={{ slug }}
                          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-gold"
                        >
                          <span className={`h-2 w-2 rounded-full ${cat?.dotColor || "bg-gold"}`} />
                          {t.name}
                        </Link>
                      );
                    })}
                  </div>
                </section>

                {/* Recent & Favorites */}
                <section className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Clock className="h-4 w-4 text-gold" /> Recently used
                      </h2>
                      <button type="button" onClick={() => setActiveView("recent")} className="text-xs text-primary hover:underline">
                        All →
                      </button>
                    </div>
                    {recentSlugs.length ? (
                      <div className="flex flex-wrap gap-2">
                        {recentSlugs.map((slug) => {
                          const t = getToolBySlug(slug);
                          return t ? (
                            <Link key={slug} to="/tools/$slug" params={{ slug }} className="rounded-full border border-border bg-background px-3 py-1 text-xs hover:border-gold">
                              {t.name}
                            </Link>
                          ) : null;
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">Open any tool and it will appear here for one-click return.</p>
                    )}
                  </div>

                  <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Star className="h-4 w-4 text-gold" /> Your favorites
                      </h2>
                      <button type="button" onClick={() => setActiveView("favorites")} className="text-xs text-primary hover:underline">
                        Manage →
                      </button>
                    </div>
                    {favSlugs.length ? (
                      <div className="flex flex-wrap gap-2">
                        {favSlugs.map((slug) => {
                          const t = getToolBySlug(slug);
                          return t ? (
                            <Link key={slug} to="/tools/$slug" params={{ slug }} className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-medium hover:bg-gold/20">
                              ★ {t.name}
                            </Link>
                          ) : null;
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">Click ☆ Save on any tool page to pin it here for quick access.</p>
                    )}
                  </div>
                </section>

                {/* Most Popular Browser Tools */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-sans text-2xl font-semibold text-foreground flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-gold" /> Most popular browser tools
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveView("all")}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Browse all {TOOLS_CATALOG.length} →
                    </button>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {popularTools.map((tool) => {
                      const cat = getCategoryById(tool.category);
                      return (
                        <Link
                          key={tool.slug}
                          to="/tools/$slug"
                          params={{ slug: tool.slug }}
                          className="group rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-md"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
                              <span className={`h-2 w-2 rounded-full ${cat?.dotColor || "bg-gold"}`} />
                              {cat?.shortName}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-gold" />
                          </div>
                          <h3 className="mt-2 font-sans text-xl font-semibold text-foreground group-hover:text-primary">
                            {tool.name}
                          </h3>
                          <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                            {tool.shortDesc}
                          </p>
                        </Link>
                      );
                    })}
                  </div>
                </section>

                {/* Browse All Categories */}
                <section className="space-y-4">
                  <h2 className="font-sans text-2xl font-semibold text-foreground">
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
                          className="text-left rounded-2xl border border-border bg-card p-5 transition-all hover:border-gold/60 hover:shadow-sm space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-2 font-sans text-xl font-semibold text-foreground">
                              <span className={`h-2.5 w-2.5 rounded-full ${cat.dotColor}`} />
                              {cat.name}
                            </span>
                            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[0.68rem] font-semibold">
                              {tools.length}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">{cat.description}</p>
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
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="font-sans text-3xl font-semibold text-foreground">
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
                    <p className="text-xs text-muted-foreground mt-1">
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
                    className="rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-medium hover:border-gold"
                  >
                    ← Back to Tools Home
                  </button>
                </div>

                {filteredTools.length > 0 ? (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredTools.map((tool) => {
                      const cat = getCategoryById(tool.category);
                      return (
                        <Link
                          key={tool.slug}
                          to="/tools/$slug"
                          params={{ slug: tool.slug }}
                          className="group rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-md"
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
                              <span className={`h-2 w-2 rounded-full ${cat?.dotColor || "bg-gold"}`} />
                              {cat?.shortName}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 text-muted-foreground group-hover:translate-x-1 group-hover:text-gold" />
                          </div>
                          <h2 className="mt-2 font-sans text-xl font-semibold text-foreground group-hover:text-primary">
                            {tool.name}
                          </h2>
                          <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                            {tool.shortDesc}
                          </p>
                        </Link>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-border bg-card p-10 text-center space-y-2">
                    <p className="text-sm font-medium text-foreground">No tools matched your filter.</p>
                    <p className="text-xs text-muted-foreground">Try clearing your search or browsing all categories.</p>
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
