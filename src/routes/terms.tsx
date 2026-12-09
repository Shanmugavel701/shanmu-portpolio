import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { PageHeader } from "@/components/site/PageHeader";
import { FinalCTA } from "@/components/site/FinalCTA";
import { Footer } from "@/components/site/Footer";
import { AIAssistant } from "@/components/site/AIAssistant";
import { Reveal, SectionLabel } from "@/components/site/Reveal";
import { SITE_URL, createBreadcrumbSchema } from "@/data/seoSchemas";

const pageTitle = "Terms of Service | VelzX by Shanmu";
const pageDescription =
  "Terms of Service for VelzX by Shanmu. Overview of project engagements, client intellectual property, milestones, and professional service terms.";
const canonicalUrl = `${SITE_URL}/terms`;

const breadcrumbs = createBreadcrumbSchema([{ name: "Terms of Service", url: "/terms" }]);

export const Route = createFileRoute("/terms")({
  component: TermsPage,
  head: () => ({
    meta: [
      { title: pageTitle },
      { name: "description", content: pageDescription },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: pageTitle },
      { property: "og:description", content: pageDescription },
      { property: "og:url", content: canonicalUrl },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${SITE_URL}/og-image.png` },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: pageTitle },
      { name: "twitter:description", content: pageDescription },
      { name: "twitter:image", content: `${SITE_URL}/og-image.png` },
    ],
    links: [{ rel: "canonical", href: canonicalUrl }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(breadcrumbs) }],
  }),
});

function TermsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <main>
        <PageHeader
          breadcrumb="Terms of Service"
          badge="Service Agreement"
          title="Terms of Service"
          highlightTitle="Clear & Transparent"
          description="Our engagement terms ensure mutual clarity, intellectual property protection, and quality assurance for all web architecture and digital growth projects."
        />

        <section className="mx-auto max-w-4xl px-5 py-16 md:px-10 md:py-24 font-poppins">
        <Reveal>
          <div className="rounded-2xl border border-border/80 bg-card p-6 md:p-10 shadow-sm space-y-10 leading-relaxed text-sm md:text-base text-muted-foreground">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-gold">Last Updated: November 2026</span>
              <h2 className="mt-2 font-display text-2xl font-bold text-foreground">1. Scope of Services</h2>
              <p className="mt-3">
                VelzX by Shanmu provides bespoke website development, custom WordPress architecture, WooCommerce stores, speed optimization, technical SEO, and digital growth consulting. Each engagement is governed by a mutually agreed Statement of Work (SOW) outlining milestones, deliverables, and timelines.
              </p>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">2. Client Intellectual Property</h2>
              <p className="mt-3">
                Upon final project delivery and settlement of agreed invoices, 100% full intellectual property rights, source code, design assets, and database credentials belong exclusively to the client. You own your website completely.
              </p>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">3. Payment &amp; Milestone Structure</h2>
              <p className="mt-3">
                Projects are structured around clear deliverables: typically an initial commitment deposit followed by milestone sign-offs (Design Approval, Staging Review, and Final Production Launch). Invoices are payable via bank transfer, Stripe, or authorized international payment rails.
              </p>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">4. Warranty &amp; Post-Launch Support</h2>
              <p className="mt-3">
                All bespoke web development projects include 30 days of complimentary post-launch warranty support to resolve any unforeseen bugs, browser anomalies, or speed regressions. Ongoing retainer and maintenance agreements are available for continuous scaling.
              </p>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">5. Inquiries &amp; Legal Notices</h2>
              <p className="mt-3">
                For questions regarding terms or project agreements, reach out to:
                <br />
                <a href="mailto:shanmugavelnkt@gmail.com" className="font-bold text-gold hover:underline">
                  shanmugavelnkt@gmail.com
                </a>
              </p>
            </div>
          </div>
        </Reveal>
      </section>
      </main>

      <FinalCTA />
      <Footer />
      <AIAssistant />
    </div>
  );
}
