import { useState, useMemo } from "react";
import {
  Plus,
  Trash2,
  Printer,
  Copy,
  Check,
  RotateCcw,
  FileText,
  Sparkles,
} from "lucide-react";

interface LineItem {
  id: string;
  description: string;
  qty: number;
  rate: number;
  taxRate: number;
}

const CURRENCIES = [
  { code: "INR", symbol: "₹", label: "INR (₹) - India" },
  { code: "USD", symbol: "$", label: "USD ($) - US" },
  { code: "AED", symbol: "AED ", label: "AED - UAE" },
  { code: "GBP", symbol: "£", label: "GBP (£) - UK" },
  { code: "EUR", symbol: "€", label: "EUR (€) - Europe" },
];

export function InvoiceGeneratorTool() {
  const today = new Date().toISOString().split("T")[0] || "2026-12-13";
  const dueDefault = new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0] || "2026-12-20";

  // Sender Info
  const [fromName, setFromName] = useState("VelzX Digital Studio");
  const [fromTaxId, setFromTaxId] = useState("33AABCV1234F1Z5");
  const [fromAddress, setFromAddress] = useState("RS Puram, Coimbatore, Tamil Nadu 641002, India");
  const [fromContact, setFromContact] = useState("hello@velzx.com · +91 70101 46105");

  // Client Info
  const [toName, setToName] = useState("Apex Retail Pvt Ltd");
  const [toTaxId, setToTaxId] = useState("");
  const [toAddress, setToAddress] = useState("Indiranagar, Bengaluru, Karnataka 560038");
  const [toContact, setToContact] = useState("accounts@apexretail.in");

  // Invoice Meta
  const [invoiceNo, setInvoiceNo] = useState("INV-2026-042");
  const [issueDate, setIssueDate] = useState(today);
  const [dueDate, setDueDate] = useState(dueDefault);
  const [currencyCode, setCurrencyCode] = useState("INR");
  const [taxLabel, setTaxLabel] = useState<"GST" | "CGST+SGST" | "VAT" | "Tax">("GST");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [accentColor, setAccentColor] = useState("#0b2619");
  const [notes, setNotes] = useState(
    "Thank you for your business! Payment via UPI (velzx@okaxis) or NEFT/IMPS within 7 days."
  );

  const [items, setItems] = useState<LineItem[]>([
    {
      id: "1",
      description: "Custom WordPress Website Architecture & Speed Optimization",
      qty: 1,
      rate: 35000,
      taxRate: 18,
    },
    {
      id: "2",
      description: "Technical SEO Schema & Core Web Vitals Setup",
      qty: 1,
      rate: 12000,
      taxRate: 18,
    },
  ]);

  const [copiedSummary, setCopiedSummary] = useState(false);

  const currency = CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0]!;

  const totals = useMemo(() => {
    const subtotal = items.reduce((acc, item) => acc + item.qty * item.rate, 0);
    const discountAmount = (subtotal * Math.max(0, Math.min(100, discountPercent))) / 100;
    const taxableTotal = Math.max(0, subtotal - discountAmount);

    // Weighted tax across line items proportional to discount
    const discountFactor = subtotal > 0 ? taxableTotal / subtotal : 1;
    const totalTax = items.reduce(
      (acc, item) => acc + item.qty * item.rate * discountFactor * (item.taxRate / 100),
      0
    );

    const grandTotal = taxableTotal + totalTax;
    return { subtotal, discountAmount, taxableTotal, totalTax, grandTotal };
  }, [items, discountPercent]);

  const fmt = (n: number) =>
    `${currency.symbol}${n.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        description: "New Service / Deliverable",
        qty: 1,
        rate: 5000,
        taxRate: 18,
      },
    ]);
  };

  const updateItem = (id: string, patch: Partial<LineItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleReset = () => {
    setItems([{ id: String(Date.now()), description: "Web Development Service", qty: 1, rate: 10000, taxRate: 18 }]);
    setDiscountPercent(0);
    setInvoiceNo(`INV-${new Date().getFullYear()}-001`);
  };

  const copyTextSummary = async () => {
    const lines = [
      `*INVOICE ${invoiceNo}*`,
      `From: ${fromName}`,
      `To: ${toName}`,
      `Issue Date: ${issueDate} | Due: ${dueDate}`,
      `---`,
      ...items.map(
        (it, idx) =>
          `${idx + 1}. ${it.description} (${it.qty} × ${fmt(it.rate)} + ${it.taxRate}% ${taxLabel})`
      ),
      `---`,
      `Subtotal: ${fmt(totals.subtotal)}`,
      ...(totals.discountAmount > 0 ? [`Discount (${discountPercent}%): -${fmt(totals.discountAmount)}`] : []),
      `${taxLabel}: ${fmt(totals.totalTax)}`,
      `*Total Payable: ${fmt(totals.grandTotal)}*`,
      notes ? `\nPayment Info: ${notes}` : "",
    ];
    await navigator.clipboard.writeText(lines.join("\n"));
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  };

  const inputCls =
    "w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none";

  return (
    <div className="grid gap-8 xl:grid-cols-[1.05fr_1fr] items-start">
      {/* LEFT PANEL: Editor Controls (hidden during print) */}
      <div className="print:hidden space-y-6 rounded-2xl border border-border bg-card p-5 sm:p-7 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-gold" />
            <h2 className="font-display text-2xl font-semibold">Invoice Details</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-deep cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
          </div>
        </div>

        {/* Invoice Meta */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Invoice #
            </label>
            <input value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Issue Date
            </label>
            <input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Due Date
            </label>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputCls} />
          </div>
        </div>

        {/* Currency, Tax Type, Accent */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Currency
            </label>
            <select value={currencyCode} onChange={(e) => setCurrencyCode(e.target.value)} className={inputCls}>
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Tax Label
            </label>
            <select
              value={taxLabel}
              onChange={(e) => setTaxLabel(e.target.value as typeof taxLabel)}
              className={inputCls}
            >
              <option value="GST">GST (Total)</option>
              <option value="CGST+SGST">CGST + SGST (Split 50/50)</option>
              <option value="VAT">VAT</option>
              <option value="Tax">Tax</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Discount (%)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={discountPercent}
              onChange={(e) => setDiscountPercent(Number(e.target.value) || 0)}
              className={inputCls}
            />
          </div>
        </div>

        {/* From & To */}
        <div className="grid gap-5 sm:grid-cols-2 pt-2 border-t border-border/60">
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gold">From (Your Business)</h3>
            <input
              value={fromName}
              onChange={(e) => setFromName(e.target.value)}
              placeholder="Business / Freelancer Name"
              className={inputCls}
            />
            <input
              value={fromTaxId}
              onChange={(e) => setFromTaxId(e.target.value)}
              placeholder="GSTIN / Tax ID (Optional)"
              className={inputCls}
            />
            <input
              value={fromAddress}
              onChange={(e) => setFromAddress(e.target.value)}
              placeholder="Business Address"
              className={inputCls}
            />
            <input
              value={fromContact}
              onChange={(e) => setFromContact(e.target.value)}
              placeholder="Email & Phone"
              className={inputCls}
            />
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gold">Bill To (Client)</h3>
            <input
              value={toName}
              onChange={(e) => setToName(e.target.value)}
              placeholder="Client / Company Name"
              className={inputCls}
            />
            <input
              value={toTaxId}
              onChange={(e) => setToTaxId(e.target.value)}
              placeholder="Client GSTIN / Tax ID (Optional)"
              className={inputCls}
            />
            <input
              value={toAddress}
              onChange={(e) => setToAddress(e.target.value)}
              placeholder="Client Address"
              className={inputCls}
            />
            <input
              value={toContact}
              onChange={(e) => setToContact(e.target.value)}
              placeholder="Client Email / Phone"
              className={inputCls}
            />
          </div>
        </div>

        {/* Line Items */}
        <div className="space-y-3 pt-2 border-t border-border/60">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gold">Line Items</h3>
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1 rounded-lg bg-gold/15 px-3 py-1 text-xs font-semibold text-gold hover:bg-gold hover:text-ink transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Item
            </button>
          </div>

          <div className="space-y-2.5">
            {items.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-12 gap-2 items-center rounded-xl border border-border/70 bg-secondary/30 p-2.5"
              >
                <div className="col-span-12 sm:col-span-5">
                  <input
                    value={item.description}
                    onChange={(e) => updateItem(item.id, { description: e.target.value })}
                    placeholder="Service / Item description"
                    className={inputCls}
                  />
                </div>
                <div className="col-span-3 sm:col-span-2">
                  <input
                    type="number"
                    min={1}
                    value={item.qty}
                    onChange={(e) => updateItem(item.id, { qty: Math.max(1, Number(e.target.value) || 1) })}
                    title="Quantity"
                    className={inputCls}
                  />
                </div>
                <div className="col-span-4 sm:col-span-2">
                  <input
                    type="number"
                    min={0}
                    value={item.rate}
                    onChange={(e) => updateItem(item.id, { rate: Math.max(0, Number(e.target.value) || 0) })}
                    title="Rate"
                    className={inputCls}
                  />
                </div>
                <div className="col-span-3 sm:col-span-2">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={item.taxRate}
                    onChange={(e) => updateItem(item.id, { taxRate: Math.max(0, Number(e.target.value) || 0) })}
                    title="Tax %"
                    className={inputCls}
                  />
                </div>
                <div className="col-span-2 sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    disabled={items.length <= 1}
                    className="rounded-lg p-1.5 text-muted-foreground hover:bg-red-500/10 hover:text-red-500 disabled:opacity-30 cursor-pointer"
                    title="Remove Item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground">Columns: Description · Qty · Unit Price · Tax %</p>
        </div>

        {/* Notes & Accent */}
        <div className="grid gap-4 sm:grid-cols-[1fr_auto] pt-2 border-t border-border/60">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Payment Instructions / Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={`${inputCls} resize-none`}
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Brand Accent
            </label>
            <div className="flex items-center gap-2 pt-1">
              {["#0b2619", "#1e293b", "#7c2d12", "#312e81", "#0f766e"].map((clr) => (
                <button
                  key={clr}
                  type="button"
                  onClick={() => setAccentColor(clr)}
                  style={{ backgroundColor: clr }}
                  className={`h-7 w-7 rounded-full border-2 cursor-pointer transition-transform ${
                    accentColor === clr ? "border-gold scale-110" : "border-transparent"
                  }`}
                  aria-label={`Select accent ${clr}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL: Live A4 Invoice Paper */}
      <div className="space-y-4">
        <div className="print:hidden flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-gold" />
            Live A4 Print-Ready Invoice Preview
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={copyTextSummary}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold hover:border-gold cursor-pointer"
            >
              {copiedSummary ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedSummary ? "Copied Summary" : "Copy WhatsApp Summary"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-4 py-1.5 text-xs font-bold text-ink hover:opacity-90 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              Download PDF / Print
            </button>
          </div>
        </div>

        {/* Printable Invoice Sheet */}
        <div
          id="printable-invoice"
          className="rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xl overflow-hidden print:shadow-none print:border-0"
        >
          {/* Top Accent Header */}
          <div style={{ backgroundColor: accentColor }} className="p-6 sm:p-8 text-white">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-amber-300 font-semibold">Tax Invoice</p>
                <h3 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">{fromName || "Your Business"}</h3>
                {fromTaxId && <p className="mt-1 text-xs text-white/80">Tax ID / GSTIN: {fromTaxId}</p>}
                <p className="mt-1 text-xs text-white/75 max-w-xs">{fromAddress}</p>
                <p className="mt-0.5 text-xs text-white/75">{fromContact}</p>
              </div>
              <div className="sm:text-right">
                <div className="inline-block rounded-lg bg-white/10 px-3.5 py-2 backdrop-blur-sm">
                  <p className="text-[10px] uppercase tracking-wider text-white/70">Invoice Number</p>
                  <p className="text-base font-bold text-amber-300">{invoiceNo}</p>
                </div>
                <div className="mt-3 space-y-0.5 text-xs text-white/85">
                  <p>
                    <span className="text-white/60">Issued:</span> {issueDate}
                  </p>
                  <p>
                    <span className="text-white/60">Due Date:</span> {dueDate}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Client Billing Info */}
            <div className="flex flex-col sm:flex-row justify-between gap-4 border-b border-slate-200 pb-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Billed To</p>
                <p className="mt-1 text-base font-bold text-slate-900">{toName || "Client Name"}</p>
                {toTaxId && <p className="text-xs text-slate-600">GSTIN / Tax ID: {toTaxId}</p>}
                <p className="mt-0.5 text-xs text-slate-600 max-w-xs">{toAddress}</p>
                <p className="mt-0.5 text-xs text-slate-600">{toContact}</p>
              </div>
              <div className="sm:text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Amount Due</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">{fmt(totals.grandTotal)}</p>
                <p className="text-[11px] text-emerald-700 font-semibold">Currency: {currency.code}</p>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-[10px] uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 pr-3">Description</th>
                    <th className="py-2.5 px-2 text-right">Qty</th>
                    <th className="py-2.5 px-2 text-right">Rate</th>
                    <th className="py-2.5 px-2 text-right">{taxLabel}</th>
                    <th className="py-2.5 pl-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item) => {
                    const lineBase = item.qty * item.rate;
                    const lineTax = lineBase * (item.taxRate / 100);
                    return (
                      <tr key={item.id}>
                        <td className="py-3 pr-3 font-medium text-slate-800">{item.description}</td>
                        <td className="py-3 px-2 text-right text-slate-600">{item.qty}</td>
                        <td className="py-3 px-2 text-right text-slate-600">{fmt(item.rate)}</td>
                        <td className="py-3 px-2 text-right text-slate-600">{item.taxRate}%</td>
                        <td className="py-3 pl-2 text-right font-semibold text-slate-900">
                          {fmt(lineBase + lineTax)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Totals Breakdown */}
            <div className="flex justify-end pt-2">
              <div className="w-full sm:w-72 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{fmt(totals.subtotal)}</span>
                </div>
                {totals.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount ({discountPercent}%)</span>
                    <span>-{fmt(totals.discountAmount)}</span>
                  </div>
                )}
                {taxLabel === "CGST+SGST" ? (
                  <>
                    <div className="flex justify-between text-slate-600">
                      <span>CGST (50%)</span>
                      <span>{fmt(totals.totalTax / 2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>SGST (50%)</span>
                      <span>{fmt(totals.totalTax / 2)}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between text-slate-600">
                    <span>{taxLabel}</span>
                    <span>{fmt(totals.totalTax)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t-2 border-slate-900 pt-2.5 text-sm font-extrabold text-slate-900">
                  <span>Total Payable</span>
                  <span>{fmt(totals.grandTotal)}</span>
                </div>
              </div>
            </div>

            {/* Notes & Powered by VelzX */}
            <div className="border-t border-slate-200 pt-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-md">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Notes &amp; Payment Info</p>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">{notes}</p>
              </div>
              <p className="text-[10px] text-slate-400 shrink-0">
                Generated with <strong className="text-slate-600">VelzX Invoice Studio</strong>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
