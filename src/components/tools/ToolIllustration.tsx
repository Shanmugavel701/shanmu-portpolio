import type { ToolCategoryId } from "@/data/toolsCatalog";

interface ToolIllustrationProps {
  slug: string;
  category: ToolCategoryId;
  className?: string;
}

const S = "#1e293b"; // Crisp editorial slate outline

export function ToolIllustration({ slug, category, className = "h-14 w-14" }: ToolIllustrationProps) {
  // ── 1. EMI Calculator (House + Car + Calculator) ──
  if (slug === "emi-calculator") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* House */}
        <path d="M12 22L26 11L40 22V38H12V22Z" fill="#e0f2fe" stroke={S} strokeWidth="1.75" strokeLinejoin="round" />
        <path d="M8 23L26 9L44 23" stroke="#0284c7" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="20" y="26" width="8" height="12" rx="1" fill="#bae6fd" stroke={S} strokeWidth="1.5" />
        {/* Car */}
        <path d="M6 46L10 38H28L32 46H6Z" fill="#38bdf8" stroke={S} strokeWidth="1.75" strokeLinejoin="round" />
        <rect x="4" y="45" width="30" height="7" rx="2.5" fill="#7dd3fc" stroke={S} strokeWidth="1.75" />
        <circle cx="11" cy="52" r="3.5" fill="#334155" stroke={S} strokeWidth="1.5" />
        <circle cx="27" cy="52" r="3.5" fill="#334155" stroke={S} strokeWidth="1.5" />
        {/* Calculator */}
        <rect x="36" y="28" width="22" height="27" rx="3" fill="#94a3b8" stroke={S} strokeWidth="1.75" />
        <rect x="40" y="32" width="14" height="5" rx="1" fill="#dcfce7" stroke={S} strokeWidth="1.3" />
        <circle cx="42" cy="42" r="1.4" fill="#fff" />
        <circle cx="47" cy="42" r="1.4" fill="#fff" />
        <circle cx="52" cy="42" r="1.4" fill="#fff" />
        <circle cx="42" cy="47" r="1.4" fill="#fff" />
        <circle cx="47" cy="47" r="1.4" fill="#fff" />
        <rect x="50.5" y="45.5" width="3" height="6" rx="1" fill="#fbbf24" />
      </svg>
    );
  }

  // ── 2. GST Calculator (TAX Receipt + Coins + Calculator) ──
  if (slug === "gst-calculator") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Receipt */}
        <path d="M22 10H46V42L42 39L38 42L34 39L30 42L26 39L22 42V10Z" fill="#f8fafc" stroke={S} strokeWidth="1.75" strokeLinejoin="round" />
        <rect x="26" y="14" width="16" height="7" rx="1.5" fill="#fef08a" stroke={S} strokeWidth="1.3" />
        <text x="34" y="19.5" textAnchor="middle" fontSize="6.5" fontWeight="800" fill={S}>TAX</text>
        <line x1="27" y1="26" x2="41" y2="26" stroke="#94a3b8" strokeWidth="1.7" strokeLinecap="round" />
        <line x1="27" y1="31" x2="37" y2="31" stroke="#94a3b8" strokeWidth="1.7" strokeLinecap="round" />
        {/* Stacked Gold Coins */}
        <ellipse cx="18" cy="49" rx="9" ry="3.5" fill="#f59e0b" stroke={S} strokeWidth="1.6" />
        <ellipse cx="18" cy="44" rx="9" ry="3.5" fill="#fbbf24" stroke={S} strokeWidth="1.6" />
        <ellipse cx="18" cy="39" rx="9" ry="3.5" fill="#fde047" stroke={S} strokeWidth="1.6" />
        {/* Calculator */}
        <rect x="35" y="29" width="21" height="25" rx="3" fill="#60a5fa" stroke={S} strokeWidth="1.75" />
        <rect x="39" y="33" width="13" height="5" rx="1" fill="#eff6ff" stroke={S} strokeWidth="1.3" />
        <circle cx="41" cy="42" r="1.3" fill="#fff" />
        <circle cx="45.5" cy="42" r="1.3" fill="#fff" />
        <circle cx="50" cy="42" r="1.3" fill="#fff" />
        <circle cx="41" cy="47" r="1.3" fill="#fff" />
        <circle cx="45.5" cy="47" r="1.3" fill="#fff" />
        <circle cx="50" cy="47" r="1.3" fill="#fde047" />
      </svg>
    );
  }

  // ── 3. SIP / Compound Interest / FD-RD (Growth Chart + Coin Plant + Arrow) ──
  if (slug === "sip-calculator" || slug === "compound-interest-calculator" || slug === "fd-rd-calculator") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        {/* Chart Bars */}
        <rect x="10" y="42" width="7" height="12" rx="1.5" fill="#a7f3d0" stroke={S} strokeWidth="1.6" />
        <rect x="20" y="35" width="7" height="19" rx="1.5" fill="#6ee7b7" stroke={S} strokeWidth="1.6" />
        <rect x="30" y="27" width="7" height="27" rx="1.5" fill="#34d399" stroke={S} strokeWidth="1.6" />
        {/* Upward ZigZag Arrow */}
        <path d="M10 33L22 23L29 27L46 11" stroke="#10b981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M39 11H46V18" stroke="#10b981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {/* Pot & Coin */}
        <path d="M41 44H55L53 54H43L41 44Z" fill="#fdba74" stroke={S} strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="48" cy="34" r="6" fill="#fde047" stroke={S} strokeWidth="1.6" />
        <text x="48" y="36.5" textAnchor="middle" fontSize="7.5" fontWeight="800" fill={S}>₹</text>
      </svg>
    );
  }

  // ── 4. Income Tax / Salary (Tax Paper + Scale + Gold Rupee Coin) ──
  if (slug === "income-tax-calculator" || slug === "salary-calculator") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect x="20" y="10" width="24" height="30" rx="3" fill="#f1f5f9" stroke={S} strokeWidth="1.75" />
        <rect x="25" y="14" width="14" height="6" rx="1" fill="#cbd5e1" />
        <text x="32" y="19" textAnchor="middle" fontSize="6" fontWeight="800" fill={S}>TAX</text>
        <line x1="25" y1="25" x2="39" y2="25" stroke="#64748b" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="25" y1="30" x2="35" y2="30" stroke="#64748b" strokeWidth="1.6" strokeLinecap="round" />
        {/* Balance Scale */}
        <line x1="45" y1="28" x2="45" y2="51" stroke={S} strokeWidth="1.8" strokeLinecap="round" />
        <line x1="35" y1="32" x2="55" y2="32" stroke={S} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M33 43C33 46 39 46 39 43L36 32L33 43Z" fill="#93c5fd" stroke={S} strokeWidth="1.4" />
        <path d="M51 43C51 46 57 46 57 43L54 32L51 43Z" fill="#93c5fd" stroke={S} strokeWidth="1.4" />
        <rect x="38" y="51" width="14" height="3" rx="1" fill={S} />
        {/* Gold Rupee Coin */}
        <circle cx="20" cy="43" r="10" fill="#fbbf24" stroke={S} strokeWidth="1.75" />
        <text x="20" y="46.5" textAnchor="middle" fontSize="11" fontWeight="800" fill={S}>₹</text>
      </svg>
    );
  }

  // ── 5. Percentage / Discount Calculator (% + Pie Chart + Slider) ──
  if (slug === "percentage-calculator" || slug === "discount-calculator") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <text x="19" y="29" textAnchor="middle" fontSize="20" fontWeight="800" fill={S}>%</text>
        {/* Pie Chart */}
        <circle cx="43" cy="21" r="11" fill="#c4b5fd" stroke={S} strokeWidth="1.75" />
        <path d="M43 21V10A11 11 0 0 1 54 21H43Z" fill="#34d399" stroke={S} strokeWidth="1.75" strokeLinejoin="round" />
        {/* Slider */}
        <rect x="10" y="43" width="44" height="7" rx="3.5" fill="#e9d5ff" stroke={S} strokeWidth="1.6" />
        <rect x="10" y="43" width="24" height="7" rx="3.5" fill="#8b5cf6" stroke={S} strokeWidth="1.6" />
        <circle cx="34" cy="46.5" r="5" fill="#67e8f9" stroke={S} strokeWidth="1.75" />
      </svg>
    );
  }

  // ── 6. Age / Date Calculator (Calendar + Stopwatch) ──
  if (slug === "age-calculator" || slug === "date-difference-calculator") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect x="10" y="14" width="34" height="32" rx="4" fill="#fff" stroke={S} strokeWidth="1.75" />
        <path d="M10 21C10 17 12 14 15 14H39C42 14 44 17 44 21V24H10V21Z" fill="#fca5a5" stroke={S} strokeWidth="1.75" />
        <line x1="18" y1="10" x2="18" y2="17" stroke={S} strokeWidth="2" strokeLinecap="round" />
        <line x1="36" y1="10" x2="36" y2="17" stroke={S} strokeWidth="2" strokeLinecap="round" />
        <rect x="15" y="29" width="5" height="5" rx="1" fill="#cbd5e1" />
        <rect x="24" y="29" width="5" height="5" rx="1" fill="#cbd5e1" />
        <rect x="15" y="37" width="5" height="5" rx="1" fill="#fecaca" />
        <rect x="24" y="37" width="5" height="5" rx="1" fill="#cbd5e1" />
        {/* Stopwatch */}
        <circle cx="44" cy="42" r="12" fill="#fee2e2" stroke={S} strokeWidth="1.75" />
        <circle cx="44" cy="42" r="8.5" fill="#fff" stroke="#ef4444" strokeWidth="1.5" />
        <path d="M44 37V42L48 44" stroke={S} strokeWidth="1.8" strokeLinecap="round" />
        <line x1="44" y1="27" x2="44" y2="30" stroke={S} strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  // ── 7. Invoice Generator ──
  if (slug === "invoice-generator") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect x="14" y="8" width="32" height="44" rx="3" fill="#fefce8" stroke={S} strokeWidth="1.75" />
        <rect x="14" y="8" width="32" height="10" rx="3" fill="#065f46" stroke={S} strokeWidth="1.75" />
        <line x1="20" y1="25" x2="40" y2="25" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
        <line x1="20" y1="31" x2="36" y2="31" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
        <line x1="20" y1="37" x2="32" y2="37" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
        <circle cx="45" cy="44" r="10" fill="#fbbf24" stroke={S} strokeWidth="1.75" />
        <text x="45" y="48" textAnchor="middle" fontSize="11" fontWeight="800" fill={S}>₹</text>
      </svg>
    );
  }

  // ── 8. Website Widget Builder ──
  if (slug === "widget-builder") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect x="8" y="12" width="44" height="34" rx="4" fill="#f8fafc" stroke={S} strokeWidth="1.75" />
        <path d="M8 16C8 13.8 9.8 12 12 12H48C50.2 12 52 13.8 52 16V20H8V16Z" fill="#065f46" stroke={S} strokeWidth="1.75" />
        <rect x="14" y="25" width="22" height="4" rx="1.5" fill="#cbd5e1" />
        <rect x="14" y="32" width="16" height="4" rx="1.5" fill="#e2e8f0" />
        {/* Floating Widget Bubble */}
        <rect x="33" y="34" width="23" height="18" rx="6" fill="#34d399" stroke={S} strokeWidth="1.75" />
        <text x="44.5" y="46" textAnchor="middle" fontSize="9" fontWeight="800" fill={S}>&lt;/&gt;</text>
      </svg>
    );
  }

  // ── 9. Review Collector ──
  if (slug === "review-collector") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect x="10" y="14" width="44" height="32" rx="5" fill="#fffbeb" stroke={S} strokeWidth="1.75" />
        <path d="M24 46L18 54V46" fill="#fffbeb" stroke={S} strokeWidth="1.75" strokeLinejoin="round" />
        <path d="M22 25L24 29L28 29.5L25 32.5L26 36.5L22 34.5L18 36.5L19 32.5L16 29.5L20 29L22 25Z" fill="#fbbf24" stroke={S} strokeWidth="1.3" />
        <path d="M34 22L36.5 27L42 27.8L38 31.5L39 37L34 34.3L29 37L30 31.5L26 27.8L31.5 27L34 22Z" fill="#fbbf24" stroke={S} strokeWidth="1.3" />
        <path d="M46 25L47.8 29L52 29.5L49 32.5L49.8 36.5L46 34.5L42.2 36.5L43 32.5L40 29.5L44.2 29L46 25Z" fill="#fbbf24" stroke={S} strokeWidth="1.3" />
      </svg>
    );
  }

  // ── 10. Social Media Generator ──
  if (slug === "social-generator") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect x="10" y="14" width="32" height="24" rx="5" fill="#fbcfe8" stroke={S} strokeWidth="1.75" />
        <polygon points="23,21 23,31 31,26" fill="#be185d" stroke={S} strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="44" cy="40" r="12" fill="#fde047" stroke={S} strokeWidth="1.75" />
        <text x="44" y="44.5" textAnchor="middle" fontSize="13" fontWeight="800" fill={S}>#</text>
      </svg>
    );
  }

  // ── 11. Amazon / Flipkart / Meesho Listing Helper ──
  if (slug === "marketplace-listing-helper") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <path d="M14 22H46L43 52H17L14 22Z" fill="#fed7aa" stroke={S} strokeWidth="1.75" strokeLinejoin="round" />
        <path d="M22 22V17C22 12.6 25.6 9 30 9C34.4 9 38 12.6 38 17V22" stroke={S} strokeWidth="1.9" strokeLinecap="round" />
        <circle cx="46" cy="43" r="10" fill="#fde047" stroke={S} strokeWidth="1.75" />
        <path d="M42 43L45 46L50.5 40" stroke={S} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  // ── 12. Meta Ads Helper ──
  if (slug === "meta-ads-helper") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <path d="M14 28L38 16V44L14 33V28Z" fill="#93c5fd" stroke={S} strokeWidth="1.75" strokeLinejoin="round" />
        <rect x="8" y="26" width="7" height="9" rx="2" fill="#3b82f6" stroke={S} strokeWidth="1.6" />
        <path d="M18 34L22 47H17L14 34" fill="#60a5fa" stroke={S} strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="47" cy="42" r="10" fill="#fef08a" stroke={S} strokeWidth="1.75" />
        <circle cx="47" cy="42" r="5" fill="#f97316" stroke={S} strokeWidth="1.4" />
      </svg>
    );
  }

  // ── 13. Keyword Planner ──
  if (slug === "keyword-planner" || slug === "keyword-density-checker") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect x="10" y="12" width="32" height="38" rx="4" fill="#f5f3ff" stroke={S} strokeWidth="1.75" />
        <line x1="16" y1="21" x2="35" y2="21" stroke="#8b5cf6" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="16" y1="28" x2="31" y2="28" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" />
        <line x1="16" y1="35" x2="27" y2="35" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" />
        <circle cx="41" cy="39" r="10" fill="#ddd6fe" stroke={S} strokeWidth="1.75" />
        <line x1="48" y1="46" x2="55" y2="53" stroke={S} strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  // ── 14. Govt Tools (PF, Aadhaar, PAN, Schemes) ──
  if (slug === "govt-tools" || category === "govt") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <path d="M10 22L32 10L54 22H10Z" fill="#c7d2fe" stroke={S} strokeWidth="1.75" strokeLinejoin="round" />
        <rect x="14" y="25" width="5" height="20" fill="#e0e7ff" stroke={S} strokeWidth="1.5" />
        <rect x="29.5" y="25" width="5" height="20" fill="#e0e7ff" stroke={S} strokeWidth="1.5" />
        <rect x="45" y="25" width="5" height="20" fill="#e0e7ff" stroke={S} strokeWidth="1.5" />
        <rect x="9" y="45" width="46" height="6" rx="1.5" fill="#818cf8" stroke={S} strokeWidth="1.75" />
        <circle cx="48" cy="46" r="9" fill="#34d399" stroke={S} strokeWidth="1.6" />
        <path d="M44.5 46L47 48.5L52 43.5" stroke={S} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  // ── Category Fallbacks (PDF, Image, Text, Career, Dev/SEO, Converters, Calculators) ──
  if (category === "pdf") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <path d="M14 10H38L48 20V52H14V10Z" fill="#fff1f2" stroke={S} strokeWidth="1.75" strokeLinejoin="round" />
        <path d="M38 10V20H48" fill="#fecdd3" stroke={S} strokeWidth="1.75" strokeLinejoin="round" />
        <rect x="20" y="28" width="24" height="11" rx="2" fill="#e11d48" />
        <text x="32" y="36" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#fff">PDF</text>
        <line x1="20" y1="45" x2="40" y2="45" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (category === "image") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect x="10" y="13" width="44" height="36" rx="4" fill="#eff6ff" stroke={S} strokeWidth="1.75" />
        <circle cx="22" cy="24" r="4" fill="#fbbf24" stroke={S} strokeWidth="1.4" />
        <path d="M12 45L26 31L36 41L43 34L52 45H12Z" fill="#60a5fa" stroke={S} strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    );
  }

  if (category === "text") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect x="12" y="10" width="34" height="42" rx="3" fill="#fffbeb" stroke={S} strokeWidth="1.75" />
        <line x1="18" y1="20" x2="40" y2="20" stroke="#f59e0b" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="18" y1="28" x2="36" y2="28" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
        <line x1="18" y1="35" x2="32" y2="35" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
        <path d="M39 46L51 34L55 38L43 50L37 52L39 46Z" fill="#fbbf24" stroke={S} strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }

  if (category === "career") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect x="14" y="10" width="36" height="44" rx="4" fill="#f0fdfa" stroke={S} strokeWidth="1.75" />
        <circle cx="25" cy="22" r="5" fill="#2dd4bf" stroke={S} strokeWidth="1.5" />
        <line x1="34" y1="20" x2="44" y2="20" stroke={S} strokeWidth="1.8" strokeLinecap="round" />
        <line x1="34" y1="25" x2="42" y2="25" stroke="#94a3b8" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="20" y1="34" x2="44" y2="34" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="20" y1="41" x2="38" y2="41" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (category === "dev-seo") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect x="10" y="12" width="44" height="38" rx="4" fill="#f5f3ff" stroke={S} strokeWidth="1.75" />
        <path d="M10 16C10 13.8 11.8 12 14 12H50C52.2 12 54 13.8 54 16V20H10V16Z" fill="#8b5cf6" stroke={S} strokeWidth="1.75" />
        <text x="32" y="38" textAnchor="middle" fontSize="14" fontWeight="800" fill="#6d28d9">&lt;/&gt;</text>
      </svg>
    );
  }

  if (category === "converters") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect x="10" y="14" width="22" height="22" rx="4" fill="#ffedd5" stroke={S} strokeWidth="1.75" />
        <rect x="32" y="28" width="22" height="22" rx="4" fill="#fdba74" stroke={S} strokeWidth="1.75" />
        <path d="M36 18H46V24" stroke="#ea580c" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M28 46H18V40" stroke="#ea580c" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  // Default Calculator / Math illustration
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect x="16" y="10" width="32" height="44" rx="4" fill="#ecfdf5" stroke={S} strokeWidth="1.75" />
      <rect x="21" y="15" width="22" height="9" rx="2" fill="#6ee7b7" stroke={S} strokeWidth="1.4" />
      <circle cx="24" cy="31" r="2.2" fill={S} />
      <circle cx="32" cy="31" r="2.2" fill={S} />
      <circle cx="40" cy="31" r="2.2" fill={S} />
      <circle cx="24" cy="39" r="2.2" fill={S} />
      <circle cx="32" cy="39" r="2.2" fill={S} />
      <rect x="37.5" y="36.5" width="5" height="10" rx="1.5" fill="#10b981" stroke={S} strokeWidth="1.2" />
    </svg>
  );
}
