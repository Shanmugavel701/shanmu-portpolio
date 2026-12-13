import { useState, useMemo } from "react";
import {
  Copy,
  Check,
  MessageCircle,
  Megaphone,
  Star,
  PhoneCall,
  Code2,
  Eye,
  Sparkles,
} from "lucide-react";

type WidgetKind = "whatsapp" | "announcement" | "review-badge" | "callback";

const WIDGET_TYPES: { id: WidgetKind; label: string; icon: typeof MessageCircle; desc: string }[] = [
  {
    id: "whatsapp",
    label: "WhatsApp Chat Widget",
    icon: MessageCircle,
    desc: "Floating chat button with greeting card",
  },
  {
    id: "announcement",
    label: "Promo Top Bar",
    icon: Megaphone,
    desc: "Sticky announcement banner with CTA button",
  },
  {
    id: "review-badge",
    label: "Trust Review Badge",
    icon: Star,
    desc: "Floating 4.9★ social proof badge",
  },
  {
    id: "callback",
    label: "Quick Callback Popup",
    icon: PhoneCall,
    desc: "Lead capture pill that opens a quick form",
  },
];

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function WidgetBuilderTool() {
  const [kind, setKind] = useState<WidgetKind>("whatsapp");
  const [brandName, setBrandName] = useState("Acme Studio");
  const [primaryColor, setPrimaryColor] = useState("#0b2619");
  const [accentColor, setAccentColor] = useState("#d4af37");
  const [position, setPosition] = useState<"right" | "left">("right");

  // WhatsApp / Callback fields
  const [phone, setPhone] = useState("917010146105");
  const [greeting, setGreeting] = useState("Hi! Need a website or quote? Chat with us on WhatsApp.");
  const [buttonLabel, setButtonLabel] = useState("Chat with Us");

  // Announcement bar fields
  const [promoBadge, setPromoBadge] = useState("LIMITED OFFER");
  const [promoText, setPromoText] = useState("Get a free website speed & SEO audit this week!");
  const [promoCtaText, setPromoCtaText] = useState("Claim Free Audit →");
  const [promoCtaUrl, setPromoCtaUrl] = useState("https://www.velzx.com/contact");

  // Review badge fields
  const [ratingScore, setRatingScore] = useState("4.9");
  const [reviewCount, setReviewCount] = useState("128");
  const [reviewSource, setReviewSource] = useState("Google Verified Reviews");

  const [copiedCode, setCopiedCode] = useState(false);
  const [previewExpanded, setPreviewExpanded] = useState(true);

  const embedCode = useMemo(() => {
    const safeBrand = escapeHtml(brandName);
    const safeGreeting = escapeHtml(greeting);
    const safeBtn = escapeHtml(buttonLabel);
    const cleanPhone = phone.replace(/[^0-9]/g, "");
    const sideCss = position === "right" ? "right:20px;" : "left:20px;";

    if (kind === "whatsapp") {
      return `<!-- VelzX WhatsApp Chat Widget (Copy & Paste before </body> on Any Website) -->
<div id="velzx-wa-widget" style="position:fixed;bottom:20px;${sideCss}z-index:99999;font-family:system-ui,-apple-system,sans-serif;">
  <div id="velzx-wa-box" style="display:none;width:290px;margin-bottom:12px;border-radius:16px;overflow:hidden;box-shadow:0 16px 40px rgba(0,0,0,0.22);background:#fff;border:1px solid #e5e7eb;">
    <div style="background:${primaryColor};color:#fff;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;">
      <div>
        <div style="font-weight:700;font-size:14px;">${safeBrand}</div>
        <div style="font-size:11px;opacity:0.8;">Typically replies in minutes</div>
      </div>
      <button onclick="document.getElementById('velzx-wa-box').style.display='none'" style="background:none;border:none;color:#fff;font-size:18px;cursor:pointer;">&times;</button>
    </div>
    <div style="padding:14px 16px;background:#f9fafb;font-size:13px;color:#1f2937;line-height:1.5;">
      ${safeGreeting}
    </div>
    <div style="padding:12px 16px;background:#fff;border-top:1px solid #f3f4f6;">
      <a href="https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hi ${brandName}, I'd like to enquire!`)}" target="_blank" rel="noopener noreferrer" style="display:block;text-align:center;background:#16a34a;color:#fff;text-decoration:none;font-weight:700;font-size:13px;padding:10px 14px;border-radius:10px;">
        ${safeBtn}
      </a>
      <div style="text-align:center;margin-top:8px;font-size:10px;color:#6b7280;">
        Powered by <a href="https://www.velzx.com/tools/widget-builder" target="_blank" rel="noopener" style="color:${primaryColor};font-weight:700;text-decoration:none;">VelzX</a>
      </div>
    </div>
  </div>
  <button onclick="var b=document.getElementById('velzx-wa-box');b.style.display=b.style.display==='none'?'block':'none'" style="display:flex;align-items:center;gap:8px;background:${primaryColor};color:#fff;border:2px solid ${accentColor};border-radius:9999px;padding:12px 18px;font-weight:700;font-size:13px;cursor:pointer;box-shadow:0 10px 25px rgba(0,0,0,0.2);">
    <span style="width:9px;height:9px;border-radius:50%;background:#22c55e;display:inline-block;"></span>
    <span>${safeBtn}</span>
  </button>
</div>`;
    }

    if (kind === "announcement") {
      return `<!-- VelzX Promo Announcement Bar (Paste after <body> on Any Website) -->
<div id="velzx-promo-bar" style="position:relative;z-index:99999;background:${primaryColor};color:#fff;padding:10px 16px;font-family:system-ui,-apple-system,sans-serif;border-bottom:2px solid ${accentColor};display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;text-align:center;font-size:13px;">
  <span style="background:${accentColor};color:#111827;font-weight:800;font-size:10px;padding:3px 8px;border-radius:9999px;letter-spacing:0.06em;">${escapeHtml(promoBadge)}</span>
  <span>${escapeHtml(promoText)}</span>
  <a href="${escapeHtml(promoCtaUrl)}" style="background:#fff;color:${primaryColor};font-weight:700;font-size:12px;padding:5px 12px;border-radius:6px;text-decoration:none;">${escapeHtml(promoCtaText)}</a>
  <span style="font-size:10px;opacity:0.75;">· Powered by <a href="https://www.velzx.com/tools/widget-builder" target="_blank" rel="noopener" style="color:${accentColor};font-weight:700;text-decoration:none;">VelzX</a></span>
  <button onclick="this.parentElement.remove()" aria-label="Close banner" style="position:absolute;right:12px;background:none;border:none;color:#fff;font-size:16px;cursor:pointer;opacity:0.7;">&times;</button>
</div>`;
    }

    if (kind === "review-badge") {
      return `<!-- VelzX Verified Review Social Proof Badge (Paste before </body> on Any Website) -->
<div id="velzx-review-badge" style="position:fixed;bottom:20px;${sideCss}z-index:99999;background:#fff;color:#111827;border:1px solid #e5e7eb;border-left:4px solid ${accentColor};border-radius:14px;padding:12px 16px;box-shadow:0 12px 32px rgba(0,0,0,0.14);font-family:system-ui,-apple-system,sans-serif;max-width:265px;">
  <div style="display:flex;align-items:center;gap:8px;">
    <span style="font-size:18px;font-weight:800;color:${primaryColor};">${escapeHtml(ratingScore)}</span>
    <span style="color:#f59e0b;font-size:14px;letter-spacing:1px;">★★★★★</span>
  </div>
  <div style="font-size:12px;font-weight:600;margin-top:2px;">${safeBrand} · ${escapeHtml(reviewCount)}+ Reviews</div>
  <div style="font-size:11px;color:#6b7280;">${escapeHtml(reviewSource)}</div>
  <div style="margin-top:6px;padding-top:6px;border-top:1px solid #f3f4f6;font-size:10px;color:#6b7280;">
    Powered by <a href="https://www.velzx.com/tools/widget-builder" target="_blank" rel="noopener" style="color:${primaryColor};font-weight:700;text-decoration:none;">VelzX</a>
  </div>
</div>`;
    }

    return `<!-- VelzX Quick Callback Lead Widget (Paste before </body> on Any Website) -->
<div id="velzx-callback-widget" style="position:fixed;bottom:20px;${sideCss}z-index:99999;font-family:system-ui,-apple-system,sans-serif;">
  <div id="velzx-cb-modal" style="display:none;width:280px;margin-bottom:10px;background:#fff;border-radius:14px;padding:16px;box-shadow:0 16px 40px rgba(0,0,0,0.2);border:1px solid #e5e7eb;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <strong style="font-size:14px;color:${primaryColor};">${safeBrand} — Quick Callback</strong>
      <button onclick="document.getElementById('velzx-cb-modal').style.display='none'" style="background:none;border:none;font-size:16px;cursor:pointer;">&times;</button>
    </div>
    <p style="font-size:12px;color:#4b5563;margin:0 0 10px;">${safeGreeting}</p>
    <input id="velzx-cb-phone" type="tel" placeholder="Enter your phone or WhatsApp" style="width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #d1d5db;border-radius:8px;font-size:12px;margin-bottom:8px;" />
    <button onclick="var p=document.getElementById('velzx-cb-phone').value;window.open('https://wa.me/${cleanPhone}?text='+encodeURIComponent('Callback Request from '+p),'_blank')" style="width:100%;background:${primaryColor};color:#fff;border:none;border-radius:8px;padding:9px;font-weight:700;font-size:12px;cursor:pointer;">
      ${safeBtn}
    </button>
    <div style="text-align:center;margin-top:8px;font-size:10px;color:#6b7280;">
      Powered by <a href="https://www.velzx.com/tools/widget-builder" target="_blank" rel="noopener" style="color:${primaryColor};font-weight:700;text-decoration:none;">VelzX</a>
    </div>
  </div>
  <button onclick="var m=document.getElementById('velzx-cb-modal');m.style.display=m.style.display==='none'?'block':'none'" style="background:${primaryColor};color:#fff;border:2px solid ${accentColor};border-radius:9999px;padding:11px 18px;font-weight:700;font-size:13px;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,0.2);">
    📞 ${safeBtn}
  </button>
</div>`;
  }, [
    kind,
    brandName,
    primaryColor,
    accentColor,
    position,
    phone,
    greeting,
    buttonLabel,
    promoBadge,
    promoText,
    promoCtaText,
    promoCtaUrl,
    ratingScore,
    reviewCount,
    reviewSource,
  ]);

  const copyEmbed = async () => {
    await navigator.clipboard.writeText(embedCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const inputCls =
    "w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none";

  return (
    <div className="space-y-8 min-w-0 max-w-full">
      {/* Widget Type Selector */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {WIDGET_TYPES.map((w) => {
          const Icon = w.icon;
          const active = kind === w.id;
          return (
            <button
              key={w.id}
              type="button"
              onClick={() => setKind(w.id)}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                active
                  ? "border-gold bg-gold/10 shadow-sm"
                  : "border-border bg-card hover:border-gold/50"
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  active ? "bg-gold text-ink" : "bg-secondary text-gold"
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">{w.label}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground leading-snug">{w.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] items-start min-w-0">
        {/* Left: Widget Customizer */}
        <div className="min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-display text-2xl font-semibold">Customize Widget</h2>
            <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-[10px] font-bold text-gold">
              Powered by VelzX
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Brand / Website Name
              </label>
              <input value={brandName} onChange={(e) => setBrandName(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Screen Position
              </label>
              <select
                value={position}
                onChange={(e) => setPosition(e.target.value as "left" | "right")}
                disabled={kind === "announcement"}
                className={inputCls}
              >
                <option value="right">Bottom Right</option>
                <option value="left">Bottom Left</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Primary Color
              </label>
              <div className="flex items-center gap-2 min-w-0">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="h-9 w-12 shrink-0 rounded border border-border cursor-pointer"
                />
                <input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className={`${inputCls} min-w-0 flex-1`} />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Accent Color
              </label>
              <div className="flex items-center gap-2 min-w-0">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="h-9 w-12 shrink-0 rounded border border-border cursor-pointer"
                />
                <input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className={`${inputCls} min-w-0 flex-1`} />
              </div>
            </div>
          </div>

          {(kind === "whatsapp" || kind === "callback") && (
            <div className="space-y-4 pt-2 border-t border-border/60">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                    WhatsApp Number (with Country Code)
                  </label>
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="917010146105" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                    Button Text
                  </label>
                  <input value={buttonLabel} onChange={(e) => setButtonLabel(e.target.value)} className={inputCls} />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                  Greeting Message
                </label>
                <textarea rows={2} value={greeting} onChange={(e) => setGreeting(e.target.value)} className={inputCls} />
              </div>
            </div>
          )}

          {kind === "announcement" && (
            <div className="space-y-4 pt-2 border-t border-border/60">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                    Badge Pill Text
                  </label>
                  <input value={promoBadge} onChange={(e) => setPromoBadge(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                    CTA Button Label
                  </label>
                  <input value={promoCtaText} onChange={(e) => setPromoCtaText(e.target.value)} className={inputCls} />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                  Announcement Headline
                </label>
                <input value={promoText} onChange={(e) => setPromoText(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                  CTA Destination URL
                </label>
                <input value={promoCtaUrl} onChange={(e) => setPromoCtaUrl(e.target.value)} className={inputCls} />
              </div>
            </div>
          )}

          {kind === "review-badge" && (
            <div className="space-y-4 pt-2 border-t border-border/60">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                    Average Rating
                  </label>
                  <input value={ratingScore} onChange={(e) => setRatingScore(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                    Review Count
                  </label>
                  <input value={reviewCount} onChange={(e) => setReviewCount(e.target.value)} className={inputCls} />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                  Platform / Verification Source
                </label>
                <input value={reviewSource} onChange={(e) => setReviewSource(e.target.value)} className={inputCls} />
              </div>
            </div>
          )}

          {/* Install instructions */}
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-xs text-muted-foreground space-y-1.5">
            <p className="font-bold text-foreground flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-gold" />
              Works on Any Website in 10 Seconds
            </p>
            <p>
              Paste the copied snippet into <strong>WordPress</strong> (WPCode / Footer), <strong>Shopify</strong> (theme.liquid before &lt;/body&gt;), <strong>Webflow</strong> (Footer Code), or any HTML/React site. Zero external scripts required.
            </p>
          </div>
        </div>

        {/* Right: Simulated Live Preview + Copy Code Box */}
        <div className="space-y-5 min-w-0 max-w-full">
          {/* Interactive Simulated Website Frame */}
          <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-secondary/50 px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <Eye className="h-3.5 w-3.5 text-gold" />
                Live Website Preview
              </div>
              <span className="text-[11px] text-muted-foreground">https://yourwebsite.com</span>
            </div>

            {/* Simulated Canvas */}
            <div className="relative h-80 bg-gradient-to-br from-slate-100 to-slate-200 text-slate-900 overflow-hidden flex flex-col">
              {/* Announcement Bar Preview */}
              {kind === "announcement" && (
                <div
                  style={{ backgroundColor: primaryColor, borderBottom: `2px solid ${accentColor}` }}
                  className="w-full px-4 py-2.5 text-white flex flex-wrap items-center justify-center gap-2.5 text-xs"
                >
                  <span
                    style={{ backgroundColor: accentColor }}
                    className="rounded-full px-2 py-0.5 text-[10px] font-extrabold text-slate-900"
                  >
                    {promoBadge}
                  </span>
                  <span>{promoText}</span>
                  <span
                    style={{ color: primaryColor }}
                    className="rounded bg-white px-2.5 py-1 text-[11px] font-bold"
                  >
                    {promoCtaText}
                  </span>
                  <span className="text-[10px] opacity-80">
                    · Powered by <strong style={{ color: accentColor }}>VelzX</strong>
                  </span>
                </div>
              )}

              {/* Mock Website Skeleton */}
              <div className="p-6 space-y-3 opacity-45 pointer-events-none select-none">
                <div className="h-4 w-32 rounded bg-slate-400" />
                <div className="h-7 w-3/4 rounded bg-slate-400" />
                <div className="h-3 w-1/2 rounded bg-slate-300" />
                <div className="grid grid-cols-3 gap-3 pt-4">
                  <div className="h-20 rounded-lg bg-slate-300" />
                  <div className="h-20 rounded-lg bg-slate-300" />
                  <div className="h-20 rounded-lg bg-slate-300" />
                </div>
              </div>

              {/* Floating Widget Preview */}
              {(kind === "whatsapp" || kind === "callback") && (
                <div
                  className={`absolute bottom-4 flex flex-col ${
                    position === "right" ? "right-4 items-end" : "left-4 items-start"
                  }`}
                >
                  {previewExpanded && (
                    <div className="mb-2.5 w-64 rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden text-left">
                      <div style={{ backgroundColor: primaryColor }} className="px-3.5 py-2.5 text-white flex justify-between items-center">
                        <div>
                          <div className="text-xs font-bold">{brandName}</div>
                          <div className="text-[10px] opacity-80">
                            {kind === "whatsapp" ? "Typically replies in minutes" : "Quick Callback"}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPreviewExpanded(false)}
                          className="text-white/80 hover:text-white text-sm cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                      <div className="p-3 bg-slate-50 text-[11px] text-slate-700 leading-relaxed">
                        {greeting}
                      </div>
                      <div className="p-2.5 bg-white border-t border-slate-100 space-y-1.5">
                        {kind === "callback" && (
                          <input
                            type="tel"
                            readOnly
                            value="+91 98765 43210"
                            className="w-full rounded border border-slate-200 px-2 py-1 text-[11px]"
                          />
                        )}
                        <div
                          style={{ backgroundColor: kind === "whatsapp" ? "#16a34a" : primaryColor }}
                          className="rounded-lg py-1.5 text-center text-[11px] font-bold text-white"
                        >
                          {buttonLabel}
                        </div>
                        <div className="text-center text-[9px] text-slate-500">
                          Powered by <strong style={{ color: primaryColor }}>VelzX</strong>
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setPreviewExpanded((p) => !p)}
                    style={{ backgroundColor: primaryColor, borderColor: accentColor }}
                    className="flex items-center gap-2 rounded-full border-2 px-4 py-2 text-xs font-bold text-white shadow-lg cursor-pointer"
                  >
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span>{kind === "callback" ? `📞 ${buttonLabel}` : buttonLabel}</span>
                  </button>
                </div>
              )}

              {kind === "review-badge" && (
                <div
                  style={{ borderLeft: `4px solid ${accentColor}` }}
                  className={`absolute bottom-4 ${
                    position === "right" ? "right-4" : "left-4"
                  } rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xl text-left`}
                >
                  <div className="flex items-center gap-2">
                    <span style={{ color: primaryColor }} className="text-base font-extrabold">
                      {ratingScore}
                    </span>
                    <span className="text-amber-500 text-xs tracking-wider">★★★★★</span>
                  </div>
                  <div className="text-[11px] font-bold text-slate-900 mt-0.5">
                    {brandName} · {reviewCount}+ Reviews
                  </div>
                  <div className="text-[10px] text-slate-500">{reviewSource}</div>
                  <div className="mt-1.5 pt-1 border-t border-slate-100 text-[9px] text-slate-500">
                    Powered by <strong style={{ color: primaryColor }}>VelzX</strong>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Copyable HTML/JS Code Box */}
          <div className="min-w-0 max-w-full rounded-2xl border border-border bg-[#0b1912] text-cream overflow-hidden shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-gold min-w-0">
                <Code2 className="h-4 w-4 shrink-0" />
                <span className="truncate">Copy &amp; Paste Embed Code (Any Website)</span>
              </div>
              <button
                type="button"
                onClick={copyEmbed}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-gold px-3.5 py-1.5 text-xs font-bold text-ink hover:opacity-90 cursor-pointer"
              >
                {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedCode ? "Copied Snippet!" : "Copy Code"}
              </button>
            </div>
            <pre className="w-full max-w-full p-4 text-[11px] leading-relaxed overflow-x-auto whitespace-pre-wrap break-all text-emerald-100/90 max-h-64">
              <code>{embedCode}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
