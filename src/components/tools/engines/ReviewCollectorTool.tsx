import { useState, useMemo } from "react";
import {
  Star,
  Copy,
  Check,
  ExternalLink,
  MessageCircle,
  Send,
  Code2,
  Sparkles,
  ThumbsUp,
} from "lucide-react";

export function ReviewCollectorTool() {
  const [businessName, setBusinessName] = useState("VelzX Digital Studio");
  const [linkMode, setLinkMode] = useState<"placeid" | "url">("placeid");
  const [placeId, setPlaceId] = useState("ChIJN1t_tDeuEmsRUsoyG83frY4");
  const [customUrl, setCustomUrl] = useState("https://g.page/r/your-business/review");
  const [supportWhatsapp, setSupportWhatsapp] = useState("917010146105");
  const [customerName, setCustomerName] = useState("Arjun");
  const [servicePurchased, setServicePurchased] = useState("Business Website Redesign");

  // Interactive preview state
  const [selectedStars, setSelectedStars] = useState<number>(0);
  const [hoverStars, setHoverStars] = useState<number>(0);
  const [privateFeedback, setPrivateFeedback] = useState("");
  const [privateSent, setPrivateSent] = useState(false);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const reviewLink = useMemo(() => {
    if (linkMode === "placeid") {
      return `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId.trim())}`;
    }
    return customUrl.trim() || "https://g.page/r/your-business/review";
  }, [linkMode, placeId, customUrl]);

  const templates = useMemo(() => {
    const first = customerName.trim() || "there";
    return {
      whatsapp: `Hi ${first}! 🙏 Thank you for choosing *${businessName}* for your ${servicePurchased}.\n\nIf you loved our work, could you take 20 seconds to share a quick 5-star review on Google? It helps small businesses like ours grow immensely:\n👉 ${reviewLink}\n\nThank you so much!`,
      sms: `Hi ${first}, thanks for working with ${businessName}! Please share your quick feedback here: ${reviewLink}`,
      emailSubject: `Quick favor? Share your experience with ${businessName}`,
      emailBody: `Hi ${first},\n\nThank you for trusting ${businessName} with your ${servicePurchased}. We genuinely appreciate your business.\n\nIf you have 30 seconds, please click below to leave us a rating and quick review:\n${reviewLink}\n\nWarm regards,\n${businessName}`,
    };
  }, [businessName, customerName, servicePurchased, reviewLink]);

  const reviewWidgetSnippet = useMemo(() => {
    const safeName = businessName.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return `<!-- VelzX 5-Star Review Collector Card (Paste on Any Website) -->
<div style="max-width:380px;border:1px solid #e5e7eb;border-radius:16px;padding:20px;background:#fff;font-family:system-ui,sans-serif;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,0.06);">
  <div style="font-size:12px;font-weight:700;color:#0b2619;letter-spacing:0.06em;text-transform:uppercase;">Loved Working With Us?</div>
  <h3 style="margin:6px 0 4px;font-size:18px;color:#111827;">Rate ${safeName}</h3>
  <p style="margin:0 0 14px;font-size:13px;color:#6b7280;">Your 20-second review helps us serve you better.</p>
  <div style="font-size:26px;color:#f59e0b;letter-spacing:4px;margin-bottom:14px;">★★★★★</div>
  <a href="${reviewLink}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:#0b2619;color:#fff;text-decoration:none;font-weight:700;font-size:13px;padding:11px 22px;border-radius:10px;">Write a Google Review →</a>
  <div style="margin-top:12px;font-size:10px;color:#6b7280;">
    Powered by <a href="https://www.velzx.com/tools/review-collector" target="_blank" rel="noopener" style="color:#0b2619;font-weight:700;text-decoration:none;">VelzX</a>
  </div>
</div>`;
  }, [businessName, reviewLink]);

  const copyText = async (key: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2200);
  };

  const inputCls =
    "w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none";

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1fr] items-start min-w-0 max-w-full">
      {/* Left: Configuration & Invite Templates */}
      <div className="space-y-6 min-w-0 max-w-full">
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4 shadow-sm min-w-0">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-display text-2xl font-semibold">Review Link &amp; Gate Setup</h2>
            <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-[10px] font-bold text-gold">
              5-Star Booster
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Business Name
              </label>
              <input value={businessName} onChange={(e) => setBusinessName(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Support WhatsApp (For 1-3★ Private Feedback)
              </label>
              <input
                value={supportWhatsapp}
                onChange={(e) => setSupportWhatsapp(e.target.value)}
                placeholder="917010146105"
                className={inputCls}
              />
            </div>
          </div>

          {/* Link Builder */}
          <div className="space-y-2.5 pt-2 border-t border-border/60">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Google Review Destination
              </label>
              <div className="flex items-center gap-1 rounded-lg border border-border bg-secondary/40 p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setLinkMode("placeid")}
                  className={`rounded-md px-2.5 py-1 font-semibold cursor-pointer ${
                    linkMode === "placeid" ? "bg-gold text-ink" : "text-muted-foreground"
                  }`}
                >
                  Place ID
                </button>
                <button
                  type="button"
                  onClick={() => setLinkMode("url")}
                  className={`rounded-md px-2.5 py-1 font-semibold cursor-pointer ${
                    linkMode === "url" ? "bg-gold text-ink" : "text-muted-foreground"
                  }`}
                >
                  Direct URL
                </button>
              </div>
            </div>

            {linkMode === "placeid" ? (
              <input
                value={placeId}
                onChange={(e) => setPlaceId(e.target.value)}
                placeholder="Paste Google Place ID (e.g. ChIJ...)"
                className={inputCls}
              />
            ) : (
              <input
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="https://g.page/r/..."
                className={inputCls}
              />
            )}

            <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-3 py-2 text-xs min-w-0">
              <span className="min-w-0 flex-1 truncate text-emerald-700 dark:text-emerald-300 font-mono text-[11px]">
                {reviewLink}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => copyText("link", reviewLink)}
                  className="inline-flex items-center gap-1 rounded-md bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
                >
                  {copiedKey === "link" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedKey === "link" ? "Copied" : "Copy"}
                </button>
                <a
                  href={reviewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-[11px] font-semibold hover:border-gold"
                  title="Test Direct Link"
                >
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Personalization for Invite Messages */}
          <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-border/60">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Customer First Name
              </label>
              <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Product / Service Delivered
              </label>
              <input
                value={servicePurchased}
                onChange={(e) => setServicePurchased(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
        </div>

        {/* Ready-to-Send Invite Templates */}
        <div className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-sm">
          <h3 className="font-display text-xl font-semibold">Ready-to-Send Review Requests</h3>

          {/* WhatsApp Template */}
          <div className="rounded-xl border border-border/80 bg-secondary/20 p-4 space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp Message
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyText("wa", templates.whatsapp)}
                  className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1 text-[11px] font-semibold hover:border-gold cursor-pointer"
                >
                  {copiedKey === "wa" ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                  {copiedKey === "wa" ? "Copied" : "Copy"}
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(templates.whatsapp)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                >
                  <Send className="h-3 w-3" />
                  Send via WhatsApp
                </a>
              </div>
            </div>
            <p className="whitespace-pre-line break-words text-xs text-muted-foreground leading-relaxed">{templates.whatsapp}</p>
          </div>

          {/* Email Template */}
          <div className="rounded-xl border border-border/80 bg-secondary/20 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gold">Email Request Template</span>
              <button
                type="button"
                onClick={() => copyText("email", `Subject: ${templates.emailSubject}\n\n${templates.emailBody}`)}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1 text-[11px] font-semibold hover:border-gold cursor-pointer"
              >
                {copiedKey === "email" ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                {copiedKey === "email" ? "Copied" : "Copy Email"}
              </button>
            </div>
            <p className="text-[11px] font-semibold text-foreground">Subject: {templates.emailSubject}</p>
            <p className="whitespace-pre-line break-words text-xs text-muted-foreground leading-relaxed">{templates.emailBody}</p>
          </div>
        </div>
      </div>

      {/* Right: Interactive Smart Review Gate Preview & Website Embed */}
      <div className="space-y-6 min-w-0 max-w-full">
        <div className="rounded-2xl border border-gold/30 bg-gradient-to-b from-card to-secondary/30 p-4 sm:p-8 shadow-md min-w-0">
          <div className="flex items-center justify-between mb-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gold">
              <Sparkles className="h-3.5 w-3.5" />
              Interactive Smart Review Gate Preview
            </span>
            {selectedStars > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSelectedStars(0);
                  setPrivateSent(false);
                  setPrivateFeedback("");
                }}
                className="text-[11px] text-muted-foreground underline hover:text-foreground cursor-pointer"
              >
                Reset Test
              </button>
            )}
          </div>

          <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center text-slate-900 shadow-lg">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700">Customer Feedback</p>
            <h3 className="mt-2 font-display text-2xl font-bold text-slate-900">
              How was your experience with {businessName}?
            </h3>
            <p className="mt-1.5 text-xs text-slate-500">
              Tap a star rating below to test the smart routing flow:
            </p>

            {/* Star Selector */}
            <div className="my-5 flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = (hoverStars || selectedStars) >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverStars(star)}
                    onMouseLeave={() => setHoverStars(0)}
                    onClick={() => {
                      setSelectedStars(star);
                      setPrivateSent(false);
                    }}
                    className="p-1 transition-transform hover:scale-125 cursor-pointer"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`h-8 w-8 ${
                        filled ? "fill-amber-400 text-amber-400" : "text-slate-300"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* 4-5 Star Outcome: Public Google Review Prompt */}
            {selectedStars >= 4 && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-3 text-left">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs">
                  <ThumbsUp className="h-4 w-4" />
                  <span>Awesome! Thank you for the {selectedStars}-star rating!</span>
                </div>
                <p className="text-[11px] text-emerald-900/80 leading-relaxed">
                  Would you mind sharing that quick review on Google? Click below — it takes 15 seconds:
                </p>
                <a
                  href={reviewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full rounded-lg bg-[#0b2619] py-2.5 text-center text-xs font-bold text-white hover:opacity-90"
                >
                  Post My {selectedStars}★ Google Review →
                </a>
              </div>
            )}

            {/* 1-3 Star Outcome: Private Resolution Form */}
            {selectedStars > 0 && selectedStars <= 3 && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-3 text-left">
                {privateSent ? (
                  <p className="text-xs font-semibold text-emerald-700 text-center">
                    ✓ Thank you! Your feedback has been routed privately to our management team for immediate resolution.
                  </p>
                ) : (
                  <>
                    <p className="text-xs font-bold text-slate-800">
                      We want to make this right. Tell us what went wrong:
                    </p>
                    <textarea
                      rows={3}
                      value={privateFeedback}
                      onChange={(e) => setPrivateFeedback(e.target.value)}
                      placeholder="Share details privately with the founder..."
                      className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900 focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setPrivateSent(true)}
                        className="flex-1 rounded-lg bg-slate-900 py-2 text-xs font-bold text-white cursor-pointer"
                      >
                        Send Private Feedback
                      </button>
                      <a
                        href={`https://wa.me/${supportWhatsapp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                          `Hi ${businessName}, I had an issue with my order/service: ${privateFeedback}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
                      >
                        WhatsApp Support
                      </a>
                    </div>
                  </>
                )}
              </div>
            )}

            <p className="mt-5 text-[10px] text-slate-400">
              Powered by <strong className="text-slate-600">VelzX Review Collector</strong>
            </p>
          </div>
        </div>

        {/* Website Embeddable Review Card */}
        <div className="min-w-0 max-w-full rounded-2xl border border-border bg-[#0b1912] text-cream overflow-hidden shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-gold min-w-0">
              <Code2 className="h-4 w-4 shrink-0" />
              <span className="truncate">Embed Review Card on Your Website</span>
            </div>
            <button
              type="button"
              onClick={() => copyText("widget", reviewWidgetSnippet)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-gold px-3.5 py-1.5 text-xs font-bold text-ink hover:opacity-90 cursor-pointer"
            >
              {copiedKey === "widget" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedKey === "widget" ? "Copied HTML!" : "Copy Widget"}
            </button>
          </div>
          <pre className="w-full max-w-full p-4 text-[11px] leading-relaxed overflow-x-auto whitespace-pre-wrap break-all text-emerald-100/90 max-h-56">
            <code>{reviewWidgetSnippet}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
