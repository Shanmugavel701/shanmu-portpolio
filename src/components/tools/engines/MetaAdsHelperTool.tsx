import { useState, useMemo } from "react";
import {
  Copy,
  Check,
  Target,
  TrendingUp,
  Smartphone,
  Sparkles,
  Megaphone,
} from "lucide-react";

type FunnelStage = "TOF - Cold Discovery" | "MOF - Consideration" | "BOF - Retargeting";

export function MetaAdsHelperTool() {
  const [brandName, setBrandName] = useState("VelzX Studio");
  const [offerTitle, setOfferTitle] = useState("Custom High-Converting Business Website in 14 Days");
  const [audience, setAudience] = useState("Business Owners & E-Commerce Founders");
  const [painPoint, setPainPoint] = useState("Slow WordPress website with low Google leads");
  const [offerDeal, setOfferDeal] = useState("Free Speed Audit + 20% Launch Discount");
  const [ctaLabel, setCtaLabel] = useState("Get Quote");
  const [funnelStage, setFunnelStage] = useState<FunnelStage>("TOF - Cold Discovery");
  const [selectedVariant, setSelectedVariant] = useState(0);

  // Budget & ROAS Simulator
  const [dailyBudget, setDailyBudget] = useState(1500);
  const [estimatedCpc, setEstimatedCpc] = useState(18);
  const [landingCvr, setLandingCvr] = useState(4.5);
  const [aov, setAov] = useState(12000);
  const [marginPct, setMarginPct] = useState(50);

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const adCopy = useMemo(() => {
    const variations = [
      {
        label: "PAS Framework (Problem → Agitate → Solve)",
        primaryText: `Tired of ${painPoint.toLowerCase()}? 📉\n\nEvery second your site lags, ready-to-buy ${audience.toLowerCase()} click back to competitors.\n\nWith ${brandName}'s ${offerTitle}, you get sub-1.5s load speeds, mobile-first UX, and conversion tracking built to turn clicks into customers.\n\n🎁 ${offerDeal}\n👇 Tap "${ctaLabel}" to claim your spot today.`,
        headline: `${offerTitle.slice(0, 38)}`,
        description: `${offerDeal.slice(0, 30)} · Limited Slots`,
      },
      {
        label: "Direct Offer (High-Intent Bullet Hook)",
        primaryText: `Attention ${audience}: Ready to fix ${painPoint.toLowerCase()}? 🚀\n\nHere is what you get with ${brandName}:\n✅ ${offerTitle}\n✅ Engineered for fast ROI & mobile conversions\n✅ ${offerDeal}\n\nClick "${ctaLabel}" below to lock in your consultation before this week closes.`,
        headline: `${offerDeal.slice(0, 38)}`,
        description: `Trusted by ${audience}`,
      },
      {
        label: "Retargeting / Social Proof Angle",
        primaryText: `Still thinking about upgrading? 👀\n\nDon't let ${painPoint.toLowerCase()} cost you another month of lost sales.\n\nWe're holding ${offerDeal} exclusively for ${audience} ready to scale this month.\n\nTap "${ctaLabel}" now and let's map out your roadmap in 15 minutes.`,
        headline: `Claim: ${offerDeal.slice(0, 31)}`,
        description: `Direct consultation with ${brandName}`,
      },
    ];

    const interests =
      funnelStage === "TOF - Cold Discovery"
        ? [
            "Small business owners (Behaviors)",
            "Entrepreneurship & Startup Founders",
            "Digital marketing & E-commerce",
            "Shopify / WooCommerce / WordPress",
            "Online shopping & Engaged shoppers",
          ]
        : funnelStage === "MOF - Consideration"
        ? [
            "Website visitors (Last 30 days)",
            "Instagram & Facebook Page engagers (60 days)",
            "Video viewers 50%+ (Reels & Feed)",
            "1% Lookalike of past leads / buyers",
          ]
        : [
            "Pricing / Contact page visitors (14 days)",
            "Add-to-Cart / Initiate Checkout (7 days)",
            "DM / Lead Form openers without submit",
          ];

    return { variations, interests };
  }, [brandName, offerTitle, audience, painPoint, offerDeal, ctaLabel, funnelStage]);

  const metrics = useMemo(() => {
    const monthlySpend = dailyBudget * 30;
    const estClicks = estimatedCpc > 0 ? Math.round(monthlySpend / estimatedCpc) : 0;
    const estConversions = Math.round((estClicks * landingCvr) / 100);
    const cpa = estConversions > 0 ? monthlySpend / estConversions : 0;
    const projectedRevenue = estConversions * aov;
    const roas = monthlySpend > 0 ? projectedRevenue / monthlySpend : 0;
    const breakEvenRoas = marginPct > 0 ? 100 / marginPct : 0;
    return { monthlySpend, estClicks, estConversions, cpa, projectedRevenue, roas, breakEvenRoas };
  }, [dailyBudget, estimatedCpc, landingCvr, aov, marginPct]);

  const activeVar = adCopy.variations[selectedVariant] || adCopy.variations[0]!;

  const copy = async (id: string, val: string) => {
    await navigator.clipboard.writeText(val);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const inputCls =
    "w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none";

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1fr] items-start">
      {/* Left: Campaign Inputs & ROAS Calculator */}
      <div className="space-y-6">
        <div className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-gold" />
              Meta Ad Campaign Brief
            </h2>
            <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-[10px] font-bold text-gold">
              FB &amp; IG Ads
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Brand / Page Name
              </label>
              <input value={brandName} onChange={(e) => setBrandName(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Funnel Stage
              </label>
              <select
                value={funnelStage}
                onChange={(e) => setFunnelStage(e.target.value as FunnelStage)}
                className={inputCls}
              >
                <option value="TOF - Cold Discovery">TOF - Cold Discovery</option>
                <option value="MOF - Consideration">MOF - Consideration</option>
                <option value="BOF - Retargeting">BOF - Retargeting</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Core Product / Service Offer
            </label>
            <input value={offerTitle} onChange={(e) => setOfferTitle(e.target.value)} className={inputCls} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Target Audience
              </label>
              <input value={audience} onChange={(e) => setAudience(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                CTA Button
              </label>
              <select value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} className={inputCls}>
                <option>Get Quote</option>
                <option>Learn More</option>
                <option>Shop Now</option>
                <option>Send WhatsApp Message</option>
                <option>Book Now</option>
                <option>Sign Up</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Customer Pain Point
            </label>
            <input value={painPoint} onChange={(e) => setPainPoint(e.target.value)} className={inputCls} />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Hook Offer / Incentive
            </label>
            <input value={offerDeal} onChange={(e) => setOfferDeal(e.target.value)} className={inputCls} />
          </div>
        </div>

        {/* Budget & ROAS Calculator */}
        <div className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-sm">
          <h3 className="font-display text-xl font-semibold flex items-center gap-2 border-b border-border pb-3">
            <TrendingUp className="h-4 w-4 text-gold" />
            Budget, CPA &amp; ROAS Forecaster
          </h3>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">
                Daily Spend (₹)
              </label>
              <input
                type="number"
                value={dailyBudget}
                onChange={(e) => setDailyBudget(Number(e.target.value) || 0)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">
                Est. CPC (₹)
              </label>
              <input
                type="number"
                value={estimatedCpc}
                onChange={(e) => setEstimatedCpc(Number(e.target.value) || 1)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">
                Landing CVR (%)
              </label>
              <input
                type="number"
                step="0.5"
                value={landingCvr}
                onChange={(e) => setLandingCvr(Number(e.target.value) || 0)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">
                Avg Deal / Order (₹)
              </label>
              <input
                type="number"
                value={aov}
                onChange={(e) => setAov(Number(e.target.value) || 0)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">
                Gross Margin (%)
              </label>
              <input
                type="number"
                value={marginPct}
                onChange={(e) => setMarginPct(Number(e.target.value) || 1)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-gold/30 bg-gold/5 p-3.5 text-center">
            <div>
              <p className="text-[10px] uppercase text-muted-foreground">30-Day Clicks</p>
              <p className="text-base font-extrabold">{metrics.estClicks.toLocaleString("en-IN")}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-muted-foreground">Est. Leads/Sales</p>
              <p className="text-base font-extrabold">{metrics.estConversions}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-muted-foreground">Projected CPA</p>
              <p className="text-base font-extrabold">₹{metrics.cpa.toFixed(0)}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-muted-foreground">Projected ROAS</p>
              <p
                className={`text-base font-extrabold ${
                  metrics.roas >= metrics.breakEvenRoas ? "text-emerald-600 dark:text-emerald-400" : "text-amber-500"
                }`}
              >
                {metrics.roas.toFixed(2)}x
              </p>
            </div>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Break-even ROAS at {marginPct}% margin is <strong>{metrics.breakEvenRoas.toFixed(2)}x</strong>. Monthly spend: ₹
            {metrics.monthlySpend.toLocaleString("en-IN")}.
          </p>
        </div>
      </div>

      {/* Right: Ad Copy Variations, Audience Suggestions & Live Mobile Feed Mockup */}
      <div className="space-y-6">
        {/* Copy Variant Selector */}
        <div className="rounded-2xl border border-border bg-card p-5 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-gold" />
              Ad Copy Variations
            </h3>
            <div className="flex items-center gap-1.5">
              {adCopy.variations.map((v, i) => (
                <button
                  key={v.label}
                  type="button"
                  onClick={() => setSelectedVariant(i)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                    selectedVariant === i
                      ? "bg-gold text-ink"
                      : "border border-border bg-secondary/40 text-muted-foreground"
                  }`}
                >
                  V{i + 1}
                </button>
              ))}
            </div>
          </div>

          <p className="text-[11px] font-semibold text-gold">{activeVar.label}</p>

          <div className="rounded-xl border border-border/70 bg-secondary/20 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase text-muted-foreground">Primary Text</span>
              <button
                type="button"
                onClick={() => copy("primary", activeVar.primaryText)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold hover:text-gold cursor-pointer"
              >
                {copiedId === "primary" ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                {copiedId === "primary" ? "Copied" : "Copy"}
              </button>
            </div>
            <p className="whitespace-pre-line text-xs leading-relaxed">{activeVar.primaryText}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border/70 bg-secondary/20 p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold uppercase text-muted-foreground">Headline (≤40 chars)</span>
                <button
                  type="button"
                  onClick={() => copy("headline", activeVar.headline)}
                  className="text-[11px] font-semibold hover:text-gold cursor-pointer"
                >
                  {copiedId === "headline" ? "Copied ✓" : "Copy"}
                </button>
              </div>
              <p className="text-xs font-bold">{activeVar.headline}</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-secondary/20 p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold uppercase text-muted-foreground">Link Description</span>
                <button
                  type="button"
                  onClick={() => copy("linkdesc", activeVar.description)}
                  className="text-[11px] font-semibold hover:text-gold cursor-pointer"
                >
                  {copiedId === "linkdesc" ? "Copied ✓" : "Copy"}
                </button>
              </div>
              <p className="text-xs font-medium">{activeVar.description}</p>
            </div>
          </div>
        </div>

        {/* Live Mobile Feed Ad Mockup */}
        <div className="rounded-2xl border border-border bg-card p-5 space-y-3 shadow-sm">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-gold" />
            Live Mobile Feed Ad Preview
          </h3>
          <div className="mx-auto max-w-sm rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-lg overflow-hidden">
            <div className="flex items-center gap-2.5 p-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0b2619] text-xs font-bold text-amber-300">
                {brandName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-xs font-bold leading-none">{brandName}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Sponsored · 🌐</p>
              </div>
            </div>
            <p className="px-3 pb-2.5 text-[11px] text-slate-800 whitespace-pre-line line-clamp-4 leading-relaxed">
              {activeVar.primaryText}
            </p>
            <div className="h-40 bg-gradient-to-br from-[#0b2619] via-[#143d29] to-[#0b2619] p-5 flex flex-col justify-center text-white">
              <span className="text-[10px] uppercase tracking-widest text-amber-300 font-bold">
                {offerDeal}
              </span>
              <p className="mt-1 font-display text-xl font-bold leading-snug">{offerTitle}</p>
            </div>
            <div className="flex items-center justify-between bg-slate-100 px-3 py-2.5">
              <div className="min-w-0 pr-2">
                <p className="text-[10px] text-slate-500 truncate">velzx.com</p>
                <p className="text-xs font-bold text-slate-900 truncate">{activeVar.headline}</p>
              </div>
              <span className="shrink-0 rounded-md bg-slate-200 px-3 py-1.5 text-[11px] font-bold text-slate-900">
                {ctaLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Recommended Targeting */}
        <div className="rounded-2xl border border-border bg-card p-5 space-y-3 shadow-sm">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Target className="h-4 w-4 text-gold" />
            Recommended Audience Stack ({funnelStage})
          </h3>
          <div className="flex flex-wrap gap-2">
            {adCopy.interests.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border bg-secondary/40 px-3 py-1 text-xs font-medium"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
