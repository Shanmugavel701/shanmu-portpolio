import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { FinalCTA } from "@/components/site/FinalCTA";
import { Footer } from "@/components/site/Footer";
import { AIAssistant } from "@/components/site/AIAssistant";
import { caseStudies } from "@/data/site";
import {
  SITE_URL,
  siteNavigationSchema,
  createBreadcrumbSchema,
} from "@/data/seoSchemas";
import website from "@/assets/work-website.jpg";
import brand from "@/assets/work-brand.jpg";
import social from "@/assets/work-social.jpg";
import video from "@/assets/work-video.jpg";
import { ArrowLeft, ArrowRight, CheckCircle2, MapPin, Tag } from "lucide-react";

const imageMap: Record<string, string> = {
  website,
  brand,
  social,
  video,
};

export const Route = createFileRoute("/work/$slug")({
  loader: ({ params }) => {
    const study = caseStudies.find((c) => c.slug === params.slug);
    if (!study) {
      throw notFound();
    }
    return { study };
  },
  head: ({ loaderData, params }) => {
    const study = loaderData?.study;
    const title = study
      ? `${study.title} | Case Study | Shanmu`
      : "Case Study Not Found | Shanmu";
    const description = study
      ? `${study.client} (${study.location}): ${study.solution} Outcome: ${study.result}`
      : "Explore web development and digital growth case studies by Shanmu.";
    const canonicalUrl = `${SITE_URL}/work/${params.slug}`;

    const schema = study
      ? {
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          "@id": `${canonicalUrl}#case-study`,
          name: study.title,
          headline: study.title,
          description,
          url: canonicalUrl,
          image: `${SITE_URL}/og-image.png`,
          author: { "@id": `${SITE_URL}/#person` },
          publisher: { "@id": `${SITE_URL}/#person` },
          about: study.category,
        }
      : null;

    const breadcrumbs = createBreadcrumbSchema([
      { name: "Work", url: "/work" },
      { name: study?.title || "Case Study", url: `/work/${params.slug}` },
    ]);

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { name: "robots", content: study ? "index, follow" : "noindex, follow" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: canonicalUrl },
        { property: "og:image", content: `${SITE_URL}/og-image.png` },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: `${SITE_URL}/og-image.png` },
      ],
      links: [{ rel: "canonical", href: canonicalUrl }],
      scripts: [
        ...(schema ? [{ type: "application/ld+json", children: JSON.stringify(schema) }] : []),
        { type: "application/ld+json", children: JSON.stringify(breadcrumbs) },
        { type: "application/ld+json", children: JSON.stringify(siteNavigationSchema) },
      ],
    };
  },
  component: CaseStudyDetailPage,
});

function CaseStudyDetailPage() {
  const { study } = Route.useLoaderData();
  const projectImage = imageMap[study.imageType] || website;
  const otherStudies = caseStudies.filter((c) => c.slug !== study.slug);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="mx-auto max-w-[1100px] px-5 pt-28 pb-20 md:px-10 md:pt-36">
        <Link
          to="/work"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-gold transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to All Case Studies
        </Link>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
            <Tag className="h-3 w-3" />
            {study.category}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            {study.location}
          </span>
        </div>

        <h1 className="mt-5 font-display text-3xl sm:text-5xl font-semibold leading-[1.1] text-foreground">
          {study.title}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Client: <strong className="text-foreground">{study.client}</strong>
        </p>

        <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-secondary aspect-[16/9]">
          <img
            src={projectImage}
            alt={`${study.title} — ${study.category} case study by Shanmu`}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="mt-8 rounded-2xl border border-gold/40 bg-gold/5 p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">
            Measurable Outcome
          </p>
          <p className="mt-2 font-display text-xl sm:text-2xl font-semibold text-foreground">
            {study.result}
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
            <h2 className="font-display text-xl font-semibold text-foreground">
              The Challenge
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {study.problem}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
            <h2 className="font-display text-xl font-semibold text-foreground">
              Engineering &amp; Strategy
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {study.solution}
            </p>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-border bg-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold">
              <CheckCircle2 className="h-4 w-4" />
              Want Similar Results?
            </div>
            <p className="text-sm text-muted-foreground">
              Let&apos;s scope a custom architecture for your business in Coimbatore or globally.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-gold px-6 py-3 text-xs font-semibold uppercase tracking-wider text-ink hover:opacity-90 shrink-0"
          >
            Start Your Project
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {otherStudies.length > 0 && (
          <section className="mt-16 border-t border-border pt-12">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              More Case Studies
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-3">
              {otherStudies.map((item) => (
                <Link
                  key={item.slug}
                  to="/work/$slug"
                  params={{ slug: item.slug }}
                  className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-gold/60"
                >
                  <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-gold">
                    {item.category}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs text-muted-foreground">{item.result}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <FinalCTA />
      <Footer />
      <AIAssistant />
    </div>
  );
}
