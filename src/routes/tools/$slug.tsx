import { useState, useEffect } from "react";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { AIAssistant } from "@/components/site/AIAssistant";
import { ToolsSidebar } from "@/components/tools/ToolsSidebar";
import { ToolWorkspace } from "@/components/tools/ToolWorkspace";
import {
  getToolBySlug,
  getCategoryById,
  getRelatedTools,
  getToolComparison,
  getToolFaqs,
} from "@/data/toolsCatalog";
import {
  getFavoriteToolSlugs,
  toggleFavoriteToolSlug,
  recordRecentToolSlug,
} from "@/lib/toolsPrefs";
import {
  SITE_URL,
  siteNavigationSchema,
  createBreadcrumbSchema,
} from "@/data/seoSchemas";
import { Star, ShieldCheck, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/tools/$slug")({
  loader: ({ params }) => {
    const tool = getToolBySlug(params.slug);
    if (!tool) throw notFound();
    return { tool };
  },
  head: ({ loaderData, params }) => {
    const tool = loaderData?.tool || getToolBySlug(params.slug);
    const title = tool
      ? `${tool.name} — Free 100% Local Online Tool | VelzX`
      : "Tool Not Found | VelzX";
    const description = tool
      ? `${tool.shortDesc} Runs 100% locally in your browser with zero uploads, no login, and no watermarks.`
      : "Explore free 100% local browser tools by VelzX.";
    const canonicalUrl = `${SITE_URL}/tools/${params.slug}`;

    const faqs = tool ? getToolFaqs(tool) : [];
    const appSchema = tool
      ? {
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          "@id": `${canonicalUrl}#app`,
          name: tool.name,
          description,
          url: canonicalUrl,
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Any (Web Browser)",
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "INR",
          },
          author: { "@id": `${SITE_URL}/#person` },
        }
      : null;

    const faqSchema = tool
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }
      : null;

    const breadcrumbs = createBreadcrumbSchema([
      { name: "Tools", url: "/tools" },
      { name: tool?.name || "Tool", url: `/tools/${params.slug}` },
    ]);

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { name: "keywords", content: tool?.keywords.join(", ") || "online tools" },
        { name: "robots", content: tool ? "index, follow, max-snippet:-1, max-image-preview:large" : "noindex, follow" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: canonicalUrl },
        { property: "og:image", content: `${SITE_URL}/og-image.jpg` },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: `${SITE_URL}/og-image.jpg` },
      ],
      links: [{ rel: "canonical", href: canonicalUrl }],
      scripts: [
        ...(appSchema ? [{ type: "application/ld+json", children: JSON.stringify(appSchema) }] : []),
        ...(faqSchema ? [{ type: "application/ld+json", children: JSON.stringify(faqSchema) }] : []),
        { type: "application/ld+json", children: JSON.stringify(breadcrumbs) },
        { type: "application/ld+json", children: JSON.stringify(siteNavigationSchema) },
      ],
    };
  },
  component: ToolDetailPage,
});

function ToolDetailPage() {
  const { tool } = Route.useLoaderData();
  const navigate = useNavigate();
  const category = getCategoryById(tool.category);
  const related = getRelatedTools(tool, 3);
  const comparison = getToolComparison(tool);
  const faqs = getToolFaqs(tool);

  const [searchQuery, setSearchQuery] = useState("");
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    recordRecentToolSlug(tool.slug);
    setIsFav(getFavoriteToolSlugs().includes(tool.slug));
  }, [tool.slug]);

  const handleToggleFav = () => {
    const next = toggleFavoriteToolSlug(tool.slug);
    setIsFav(next.includes(tool.slug));
  };

  return (
    <div className="min-h-screen bg-background font-sans">
      <div className="print:hidden">
        <Navbar />
      </div>

      <main className="mx-auto max-w-[1440px] px-4 pt-24 pb-20 md:px-8 md:pt-28 print:p-0 print:max-w-none">
        <div className="flex flex-col gap-8 lg:flex-row">
          <div className="print:hidden">
            <ToolsSidebar
              activeCategory={tool.category}
              searchQuery={searchQuery}
              onSearchChange={(q) => {
                setSearchQuery(q);
                if (q.trim().length > 1) {
                  navigate({ to: "/tools", search: { category: undefined } });
                }
              }}
            />
          </div>

          <div className="flex-1 min-w-0 space-y-10">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="print:hidden flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <Link to="/tools" search={{ category: undefined }} className="hover:text-gold">Tools</Link>
              <span>/</span>
              <Link to="/tools" search={{ category: tool.category }} className="hover:text-gold">
                {category?.shortName}
              </Link>
              <span>/</span>
              <span className="font-medium text-foreground">{tool.name}</span>
            </nav>

            {/* Title + Save + Category */}
            <header className="print:hidden space-y-4">
              <h1 className="font-sans text-3xl sm:text-5xl font-semibold leading-[1.1] text-foreground">
                {tool.name} — 100% Local in Your Browser
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground max-w-3xl">
                {tool.shortDesc}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleFav}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isFav
                      ? "border-gold bg-gold/15 text-primary"
                      : "border-border bg-card text-foreground hover:border-gold"
                  }`}
                >
                  <Star className={`h-3.5 w-3.5 ${isFav ? "fill-gold text-gold" : ""}`} />
                  {isFav ? "Saved" : "Save"}
                </button>
                <Link
                  to="/tools"
                  search={{ category: tool.category }}
                  className="rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground hover:border-gold"
                >
                  All {category?.shortName} Tools
                </Link>
              </div>
            </header>

            {/* Inspection Tag Bar (Screenshot 2) */}
            <section className="print:hidden rounded-2xl border border-emerald-600/30 bg-card p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5" /> Local Execution · Verified In-Browser
                </span>
                <span className="text-[0.7rem] text-muted-foreground">0 bytes leave your device</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
                <div className="rounded-xl border border-border bg-background/70 p-3">
                  <p className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">Engine</p>
                  <p className="mt-1 font-medium text-foreground">{tool.engine}</p>
                </div>
                <div className="rounded-xl border border-border bg-background/70 p-3">
                  <p className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">Verified Limit</p>
                  <p className="mt-1 font-medium text-foreground">{tool.limit}</p>
                </div>
                <div className="rounded-xl border border-border bg-background/70 p-3">
                  <p className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">Network Upload</p>
                  <p className="mt-1 font-semibold text-emerald-700 dark:text-emerald-400">0 bytes uploaded</p>
                </div>
                <div className="rounded-xl border border-border bg-background/70 p-3">
                  <p className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">Access Policy</p>
                  <p className="mt-1 font-medium text-foreground">Zero login · Zero ads</p>
                </div>
              </div>
            </section>

            {/* Interactive Tool Workspace */}
            <section aria-label={`${tool.name} interactive workspace`}>
              <ToolWorkspace slug={tool.slug} />
            </section>

            {/* Quick Facts */}
            <section className="print:hidden rounded-2xl border-l-4 border-primary bg-card p-5 border border-border">
              <p className="text-sm text-foreground leading-relaxed">
                <strong>Quick Facts:</strong> {tool.quickFact}
              </p>
            </section>

            {/* Use Case: When to use vs When not to use (Screenshot 3) */}
            <section className="print:hidden grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-emerald-600/30 bg-card p-6 space-y-3">
                <h2 className="flex items-center gap-2 font-sans text-2xl font-semibold text-foreground">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  When to use {tool.name}
                </h2>
                <ul className="space-y-2.5 text-sm text-muted-foreground">
                  {tool.whenToUse.map((item) => (
                    <li key={item} className="leading-relaxed">• {item}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-amber-500/30 bg-card p-6 space-y-3">
                <h2 className="flex items-center gap-2 font-sans text-2xl font-semibold text-foreground">
                  <AlertCircle className="h-5 w-5 text-amber-500" />
                  When not to use (honest limits)
                </h2>
                <ul className="space-y-2.5 text-sm text-muted-foreground">
                  {tool.whenNotToUse.map((item) => (
                    <li key={item} className="leading-relaxed">• {item}</li>
                  ))}
                </ul>
              </div>
            </section>

            {/* How to Use (Screenshot 3) */}
            <section className="print:hidden rounded-2xl border border-border bg-card p-6 sm:p-8 space-y-4">
              <h2 className="font-sans text-2xl sm:text-3xl font-semibold text-foreground">
                How to use {tool.name} locally in {tool.howToUse.length} steps
              </h2>
              <ol className="space-y-3 text-sm text-muted-foreground">
                {tool.howToUse.map((step, idx) => (
                  <li key={step} className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold/20 text-xs font-bold text-primary">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Comparison Table (Screenshot 4) */}
            <section className="print:hidden space-y-4">
              <h2 className="font-sans text-2xl sm:text-3xl font-semibold text-foreground">
                Local Browser Tool vs. Cloud / Paid Tools
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-border bg-card">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="px-5 py-3.5">Feature</th>
                      <th className="px-5 py-3.5 text-primary">VelzX ({tool.name})</th>
                      <th className="px-5 py-3.5">Typical Cloud Tools</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {comparison.map((row) => (
                      <tr key={row.feature}>
                        <td className="px-5 py-3.5 font-medium text-foreground">{row.feature}</td>
                        <td className="px-5 py-3.5 text-emerald-700 dark:text-emerald-400 font-medium">{row.local}</td>
                        <td className="px-5 py-3.5 text-muted-foreground">{row.cloud}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* FAQ Accordion (Screenshot 4) */}
            <section className="print:hidden space-y-4">
              <h2 className="font-sans text-2xl sm:text-3xl font-semibold text-foreground">
                Frequently asked questions about {tool.name}
              </h2>
              <div className="space-y-3">
                {faqs.map((faq) => (
                  <details
                    key={faq.question}
                    className="group rounded-2xl border border-border bg-card px-5 py-4 open:border-gold/50"
                  >
                    <summary className="cursor-pointer list-none font-medium text-sm text-foreground flex items-center justify-between gap-4">
                      <span>{faq.question}</span>
                      <span className="text-gold text-xs group-open:rotate-90 transition-transform">▶</span>
                    </summary>
                    <p className="mt-3 text-sm text-muted-foreground leading-relaxed border-t border-border/60 pt-3">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>

            {/* Related Tools (Screenshot 4) */}
            <section className="print:hidden space-y-4 border-t border-border pt-8">
              <h2 className="font-sans text-2xl font-semibold text-foreground">
                Related local tools
              </h2>
              <div className="grid gap-4 sm:grid-cols-3">
                {related.map((rel) => (
                  <Link
                    key={rel.slug}
                    to="/tools/$slug"
                    params={{ slug: rel.slug }}
                    className="group rounded-2xl border border-border bg-card p-5 transition-all hover:border-gold/60"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[0.68rem] uppercase tracking-wider text-gold font-semibold">
                        {getCategoryById(rel.category)?.shortName}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground group-hover:translate-x-1 group-hover:text-gold" />
                    </div>
                    <h3 className="mt-2 font-sans text-xl font-semibold text-foreground group-hover:text-primary">
                      {rel.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-muted-foreground">{rel.shortDesc}</p>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      <div className="print:hidden">
        <Footer />
        <AIAssistant />
      </div>
    </div>
  );
}
