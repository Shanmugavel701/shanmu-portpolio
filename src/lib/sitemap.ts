import { SITE_URL } from "@/data/seoSchemas";
import { caseStudies } from "@/data/site";
import { TOOLS_CATALOG } from "@/data/toolsCatalog";
import { fetchBlogsFromSupabase, isPostPubliclyLive } from "@/lib/blogStorage";

interface SitemapEntry {
  loc: string;
  lastmod: string;
  changefreq: "daily" | "weekly" | "monthly" | "yearly";
  priority: string;
}

const TODAY_ISO = new Date().toISOString().slice(0, 10);

const STATIC_ENTRIES: SitemapEntry[] = [
  { loc: `${SITE_URL}/`, lastmod: TODAY_ISO, changefreq: "weekly", priority: "1.0" },
  { loc: `${SITE_URL}/services`, lastmod: TODAY_ISO, changefreq: "weekly", priority: "0.9" },
  { loc: `${SITE_URL}/work`, lastmod: TODAY_ISO, changefreq: "monthly", priority: "0.9" },
  { loc: `${SITE_URL}/products`, lastmod: TODAY_ISO, changefreq: "monthly", priority: "0.85" },
  { loc: `${SITE_URL}/tools`, lastmod: TODAY_ISO, changefreq: "weekly", priority: "0.9" },
  { loc: `${SITE_URL}/blog`, lastmod: TODAY_ISO, changefreq: "daily", priority: "0.85" },
  { loc: `${SITE_URL}/about`, lastmod: TODAY_ISO, changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_URL}/faq`, lastmod: TODAY_ISO, changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_URL}/contact`, lastmod: TODAY_ISO, changefreq: "monthly", priority: "0.85" },
  { loc: `${SITE_URL}/privacy`, lastmod: TODAY_ISO, changefreq: "yearly", priority: "0.5" },
  { loc: `${SITE_URL}/terms`, lastmod: TODAY_ISO, changefreq: "yearly", priority: "0.5" },
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function renderUrl(entry: SitemapEntry): string {
  return [
    "  <url>",
    `    <loc>${escapeXml(entry.loc)}</loc>`,
    `    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`,
    `    <changefreq>${entry.changefreq}</changefreq>`,
    `    <priority>${entry.priority}</priority>`,
    "  </url>",
  ].join("\n");
}

export async function buildSitemapXml(): Promise<string> {
  const entries: SitemapEntry[] = [
    ...STATIC_ENTRIES,
    ...caseStudies.map((study) => ({
      loc: `${SITE_URL}/work/${study.slug}`,
      lastmod: TODAY_ISO,
      changefreq: "monthly" as const,
      priority: "0.8",
    })),
    ...TOOLS_CATALOG.map((tool) => ({
      loc: `${SITE_URL}/tools/${tool.slug}`,
      lastmod: TODAY_ISO,
      changefreq: "monthly" as const,
      priority: "0.75",
    })),
  ];

  try {
    const posts = await fetchBlogsFromSupabase();
    const published = posts.filter((p) => isPostPubliclyLive(p) && p.slug);
    for (const post of published) {
      const lastmod = (post.publishedAt || TODAY_ISO).slice(0, 10);
      entries.push({
        loc: `${SITE_URL}/blog/${post.slug}`,
        lastmod,
        changefreq: "monthly",
        priority: "0.75",
      });
    }
  } catch (err) {
    console.warn("Sitemap blog fetch failed, serving static entries:", err);
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"',
    '        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9',
    '        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">',
    ...entries.map(renderUrl),
    "</urlset>",
  ].join("\n");
}
