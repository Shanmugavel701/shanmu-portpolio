import { useState, useMemo } from "react";
import {
  Copy,
  Check,
  ShoppingBag,
  ListChecks,
  Tag,
  Calculator,
  Sparkles,
} from "lucide-react";

type Marketplace = "amazon" | "flipkart" | "meesho";

const MARKET_INFO: Record<
  Marketplace,
  { name: string; titleMax: number; bulletCount: number; tip: string }
> = {
  amazon: {
    name: "Amazon",
    titleMax: 200,
    bulletCount: 5,
    tip: "Formula: Brand + Product Type + Key Feature + Material + Color/Size + Pack Qty",
  },
  flipkart: {
    name: "Flipkart",
    titleMax: 150,
    bulletCount: 5,
    tip: "Formula: Brand + Product Name + Key Spec + Target Use (Clean, no promo words)",
  },
  meesho: {
    name: "Meesho",
    titleMax: 120,
    bulletCount: 4,
    tip: "Formula: Fabric/Material + Product Style + Use Case + Pack/Combo Highlight",
  },
};

export function MarketplaceListingHelperTool() {
  const [marketplace, setMarketplace] = useState<Marketplace>("amazon");
  const [brandName, setBrandName] = useState("VastraCraft");
  const [productName, setProductName] = useState("Men's Oversized Cotton T-Shirt");
  const [materialOrSpec, setMaterialOrSpec] = useState("240 GSM Combed Bio-Wash Cotton");
  const [colorSizePack, setColorSizePack] = useState("Olive Green, Pack of 1, S-XXL");
  const [targetUse, setTargetUse] = useState("Daily Wear, Gym & Streetwear");
  const [featuresText, setFeaturesText] = useState(
    "Breathable 240 GSM heavy cotton\nPre-shrunk & color-fast fabric\nDrop-shoulder relaxed street fit\nDouble-stitched reinforced neckline\nMachine washable & skin-friendly"
  );
  const [keywordsText, setKeywordsText] = useState(
    "oversized tshirt men, baggy cotton tee, streetwear t shirt, olive green drop shoulder tshirt, heavy gsm cotton tshirt"
  );

  // Profit Calculator State
  const [sellingPrice, setSellingPrice] = useState(699);
  const [costPrice, setCostPrice] = useState(240);
  const [commissionPct, setCommissionPct] = useState(14);
  const [shippingFee, setShippingFee] = useState(68);
  const [gstPct, setGstPct] = useState(5);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const market = MARKET_INFO[marketplace];

  const listing = useMemo(() => {
    const rawFeatures = featuresText
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean);

    const kwList = keywordsText
      .split(",")
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);

    // 1. SEO Title per marketplace rules
    let title = "";
    if (marketplace === "amazon") {
      title = `${brandName} ${productName} | ${materialOrSpec} | ${targetUse} (${colorSizePack})`;
    } else if (marketplace === "flipkart") {
      title = `${brandName} ${productName} (${colorSizePack}) - ${materialOrSpec}`;
    } else {
      title = `Trendy ${materialOrSpec} ${productName} for ${targetUse} (${colorSizePack})`;
    }

    // 2. Benefit-First Bullet Points
    const prefixes = [
      "PREMIUM QUALITY & MATERIAL",
      "ENGINEERED FOR COMFORT",
      "MODERN FIT & STYLING",
      "BUILT TO LAST",
      "VERSATILE EVERYDAY USE",
    ];
    const bullets = Array.from({ length: market.bulletCount }, (_, i) => {
      const feat = rawFeatures[i] || `Crafted for ${targetUse} with ${materialOrSpec}`;
      const prefix = prefixes[i] || "KEY HIGHLIGHT";
      return `${prefix}: ${feat} — designed specifically for ${targetUse} with dependable ${brandName} quality.`;
    });

    // 3. Description (Plain & HTML)
    const plainDesc = `${productName} by ${brandName} combines ${materialOrSpec} with practical everyday comfort for ${targetUse}.\n\nKey Highlights:\n${rawFeatures
      .map((f) => `• ${f}`)
      .join("\n")}\n\nSpecifications: ${colorSizePack}.\nCare & Assurance: Quality-checked before dispatch. Ideal for personal use or gifting.`;

    const htmlDesc = `<p><strong>${brandName} ${productName}</strong> delivers superior durability and comfort made from ${materialOrSpec}, built for ${targetUse}.</p>\n<ul>\n${rawFeatures
      .map((f) => `  <li><strong>Highlight:</strong> ${f}</li>`)
      .join("\n")}\n</ul>\n<p><strong>Package Details:</strong> ${colorSizePack}</p>`;

    // 4. Deduplicated Backend Search Terms (<= 250 bytes for Amazon)
    const stopWords = new Set(["for", "and", "with", "the", "a", "an", "in", "of"]);
    const words = Array.from(
      new Set(
        kwList
          .join(" ")
          .replace(/[^a-z0-9\s]/g, " ")
          .split(/\s+/)
          .filter((w) => w.length > 1 && !stopWords.has(w))
      )
    );

    let backendTerms = "";
    for (const w of words) {
      const next = backendTerms ? `${backendTerms} ${w}` : w;
      if (new Blob([next]).size <= 249) {
        backendTerms = next;
      }
    }
    const backendBytes = new Blob([backendTerms]).size;

    return { title, bullets, plainDesc, htmlDesc, backendTerms, backendBytes };
  }, [marketplace, brandName, productName, materialOrSpec, colorSizePack, targetUse, featuresText, keywordsText, market.bulletCount]);

  const profit = useMemo(() => {
    const commissionAmt = (sellingPrice * commissionPct) / 100;
    // GST included in selling price extraction
    const gstAmt = sellingPrice - sellingPrice / (1 + gstPct / 100);
    const totalDeductions = costPrice + commissionAmt + shippingFee + gstAmt;
    const netProfit = sellingPrice - totalDeductions;
    const marginPct = sellingPrice > 0 ? (netProfit / sellingPrice) * 100 : 0;
    const roiPct = costPrice > 0 ? (netProfit / costPrice) * 100 : 0;
    return { commissionAmt, gstAmt, netProfit, marginPct, roiPct };
  }, [sellingPrice, costPrice, commissionPct, shippingFee, gstPct]);

  const copy = async (id: string, val: string) => {
    await navigator.clipboard.writeText(val);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const inputCls =
    "w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none";

  return (
    <div className="space-y-6">
      {/* Marketplace Tabs */}
      <div className="flex flex-wrap items-center gap-3">
        {(Object.keys(MARKET_INFO) as Marketplace[]).map((key) => {
          const active = marketplace === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setMarketplace(key);
                if (key === "meesho") setCommissionPct(0);
                else if (key === "flipkart") setCommissionPct(12);
                else setCommissionPct(14);
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                active
                  ? "bg-primary text-primary-foreground border border-gold shadow-md"
                  : "border border-border bg-card text-muted-foreground hover:border-gold/50 hover:text-foreground"
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              {MARKET_INFO[key].name} Seller
            </button>
          );
        })}
      </div>

      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] items-start">
        {/* Left: Product Input + Profit Calculator */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="font-display text-2xl font-semibold">Product Catalog Details</h2>
              <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-[10px] font-bold text-gold">
                {market.name} Rules
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                  Brand Name
                </label>
                <input value={brandName} onChange={(e) => setBrandName(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                  Product Name
                </label>
                <input value={productName} onChange={(e) => setProductName(e.target.value)} className={inputCls} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                  Material / Core Spec
                </label>
                <input value={materialOrSpec} onChange={(e) => setMaterialOrSpec(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                  Color · Size · Pack Qty
                </label>
                <input value={colorSizePack} onChange={(e) => setColorSizePack(e.target.value)} className={inputCls} />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Target Use / Occasion
              </label>
              <input value={targetUse} onChange={(e) => setTargetUse(e.target.value)} className={inputCls} />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Key Features (One per line)
              </label>
              <textarea
                rows={4}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Buyer Search Keywords (Comma separated)
              </label>
              <textarea
                rows={2}
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          {/* Seller Margin & Profit Calculator */}
          <div className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-display text-xl font-semibold flex items-center gap-2">
                <Calculator className="h-4 w-4 text-gold" />
                {market.name} Margin &amp; Profit Calculator
              </h3>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">
                  Selling Price (₹)
                </label>
                <input
                  type="number"
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(Number(e.target.value) || 0)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">
                  Product Cost (₹)
                </label>
                <input
                  type="number"
                  value={costPrice}
                  onChange={(e) => setCostPrice(Number(e.target.value) || 0)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">
                  Shipping Fee (₹)
                </label>
                <input
                  type="number"
                  value={shippingFee}
                  onChange={(e) => setShippingFee(Number(e.target.value) || 0)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">
                  Referral Fee (%)
                </label>
                <input
                  type="number"
                  value={commissionPct}
                  onChange={(e) => setCommissionPct(Number(e.target.value) || 0)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">
                  GST Slab (%)
                </label>
                <input
                  type="number"
                  value={gstPct}
                  onChange={(e) => setGstPct(Number(e.target.value) || 0)}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-xl border border-gold/30 bg-gold/5 p-3.5 text-center">
              <div>
                <p className="text-[10px] uppercase text-muted-foreground">Net Profit / Order</p>
                <p className={`text-lg font-extrabold ${profit.netProfit >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"}`}>
                  ₹{profit.netProfit.toFixed(0)}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-muted-foreground">Profit Margin</p>
                <p className="text-lg font-extrabold text-foreground">{profit.marginPct.toFixed(1)}%</p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-muted-foreground">Cost ROI</p>
                <p className="text-lg font-extrabold text-gold">{profit.roiPct.toFixed(0)}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Generated Marketplace Listing */}
        <div className="space-y-5">
          {/* SEO Title */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-2.5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-gold" />
                <h3 className="text-sm font-bold">{market.name} SEO Product Title</h3>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-mono ${
                    listing.title.length <= market.titleMax
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "bg-red-500/15 text-red-500"
                  }`}
                >
                  {listing.title.length}/{market.titleMax} chars
                </span>
              </div>
              <button
                type="button"
                onClick={() => copy("title", listing.title)}
                className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-[11px] font-semibold hover:border-gold cursor-pointer"
              >
                {copiedId === "title" ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                {copiedId === "title" ? "Copied" : "Copy Title"}
              </button>
            </div>
            <p className="rounded-xl border border-border/70 bg-secondary/20 p-3.5 text-sm font-medium leading-relaxed">
              {listing.title}
            </p>
            <p className="text-[11px] text-muted-foreground">{market.tip}</p>
          </div>

          {/* Bullet Points */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <ListChecks className="h-4 w-4 text-gold" />
                Key Feature Bullet Points ({listing.bullets.length})
              </h3>
              <button
                type="button"
                onClick={() => copy("bullets", listing.bullets.join("\n"))}
                className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-[11px] font-semibold hover:border-gold cursor-pointer"
              >
                {copiedId === "bullets" ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                {copiedId === "bullets" ? "Copied All" : "Copy Bullets"}
              </button>
            </div>
            <ul className="space-y-2 text-xs leading-relaxed">
              {listing.bullets.map((b, i) => (
                <li key={i} className="rounded-xl border border-border/60 bg-secondary/20 p-3">
                  {b}
                </li>
              ))}
            </ul>
          </div>

          {/* Description */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold">Product Description</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copy("plain", listing.plainDesc)}
                  className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-[11px] font-semibold hover:border-gold cursor-pointer"
                >
                  {copiedId === "plain" ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                  {copiedId === "plain" ? "Copied" : "Copy Plain Text"}
                </button>
                <button
                  type="button"
                  onClick={() => copy("html", listing.htmlDesc)}
                  className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-[11px] font-bold text-primary-foreground cursor-pointer"
                >
                  {copiedId === "html" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedId === "html" ? "Copied HTML" : "Copy Amazon HTML"}
                </button>
              </div>
            </div>
            <p className="whitespace-pre-line rounded-xl border border-border/70 bg-secondary/20 p-3.5 text-xs leading-relaxed">
              {listing.plainDesc}
            </p>
          </div>

          {/* Backend Search Terms */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-2.5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Tag className="h-4 w-4 text-gold" />
                Deduplicated Backend Search Terms
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-mono text-emerald-600 dark:text-emerald-400">
                  {listing.backendBytes} / 250 Bytes
                </span>
              </h3>
              <button
                type="button"
                onClick={() => copy("backend", listing.backendTerms)}
                className="inline-flex items-center gap-1 rounded-md bg-gold px-3 py-1 text-[11px] font-bold text-ink cursor-pointer"
              >
                {copiedId === "backend" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copiedId === "backend" ? "Copied" : "Copy Terms"}
              </button>
            </div>
            <p className="rounded-xl border border-border/70 bg-secondary/20 p-3 text-xs font-mono leading-relaxed">
              {listing.backendTerms}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
