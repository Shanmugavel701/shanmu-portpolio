import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { PageHeader } from "@/components/site/PageHeader";
import { FinalCTA } from "@/components/site/FinalCTA";
import { Footer } from "@/components/site/Footer";
import { AIAssistant } from "@/components/site/AIAssistant";
import { Reveal, SectionLabel } from "@/components/site/Reveal";
import { SITE_URL, createBreadcrumbSchema } from "@/data/seoSchemas";
import { ShieldCheck, Lock, Eye, FileText, CheckCircle2 } from "lucide-react";

const pageTitle = "Privacy Policy | VelzX by Shanmu";
const pageDescription =
  "Privacy Policy for VelzX by Shanmu. Learn how we handle project inquiries, safeguard client communication, and ensure GDPR, UAE, and international data privacy compliance.";
const canonicalUrl = `${SITE_URL}/privacy`;

const breadcrumbs = createBreadcrumbSchema([{ name: "Privacy Policy", url: "/privacy" }]);

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
  head: () => ({
    meta: [
      { title: pageTitle },
      { name: "description", content: pageDescription },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: pageTitle },
      { property: "og:description", content: pageDescription },
      { property: "og:url", content: canonicalUrl },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: pageTitle },
      { name: "twitter:description", content: pageDescription },
      { name: "twitter:image", content: `${SITE_URL}/og-image.jpg` },
    ],
    links: [{ rel: "canonical", href: canonicalUrl }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(breadcrumbs) }],
  }),
});

function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <main>
        <PageHeader
          breadcrumb="Privacy Policy"
          badge="Legal & Transparency"
          title="Privacy Policy"
          highlightTitle="Your Data is Safe"
          description="We treat your project ideas, contact details, and client data with the utmost confidentiality. Here is our straightforward, transparent commitment to data protection."
        />

        <section className="mx-auto max-w-4xl px-5 py-16 md:px-10 md:py-24 font-poppins">
        <Reveal>
          <div className="rounded-2xl border border-border/80 bg-card p-6 md:p-10 shadow-sm space-y-10 leading-relaxed text-sm md:text-base text-muted-foreground">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-gold">Last Updated: November 2026</span>
              <h2 className="mt-2 font-display text-2xl font-bold text-foreground">1. Information We Collect</h2>
              <p className="mt-3">
                When you reach out via our contact form, discovery booking, or AI Assistant, we collect the information you voluntarily provide: your name, business email address, optional phone number, company name, and project scope details.
              </p>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">2. How We Use Your Information</h2>
              <p className="mt-3">
                We strictly use your information to:
              </p>
              <ul className="mt-3 space-y-2 list-disc pl-5">
                <li>Respond directly to your project enquiry and prepare custom technical proposals.</li>
                <li>Communicate project milestones, deliverables, and service invoices.</li>
                <li>Ensure seamless collaboration across timezones (India, UAE, UK, and USA).</li>
              </ul>
              <p className="mt-3 font-semibold text-foreground">
                We never sell, rent, monetize, or publicly disclose your personal contact information to third-party advertisers. Zero spam guarantee.
              </p>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">3. Confidentiality &amp; NDAs</h2>
              <p className="mt-3">
                We routinely collaborate with startups and enterprise founders on proprietary products and custom algorithms. We are pleased to execute mutual Non-Disclosure Agreements (NDAs) prior to reviewing confidential architecture or business plans.
              </p>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">4. Cookies &amp; Analytics</h2>
              <p className="mt-3">
                We utilize standard, privacy-conscious Google Analytics 4 to understand website traffic patterns, page load performance, and browser compatibility. No personal identifiable information (PII) is sold.
              </p>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">5. Contact &amp; Data Requests</h2>
              <p className="mt-3">
                Under international regulations (including GDPR, UK DPA, and CCPA), you have the right to request a copy of your stored enquiry data or request its permanent erasure at any time.
              </p>
              <p className="mt-3">
                For any privacy questions or data deletion requests, contact us directly at:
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
