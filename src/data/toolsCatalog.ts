export type ToolCategoryId =
  | "calculators"
  | "text"
  | "image"
  | "pdf"
  | "career"
  | "dev-seo"
  | "converters"
  | "business-marketing"
  | "govt";

export interface ToolCategory {
  id: ToolCategoryId;
  name: string;
  shortName: string;
  description: string;
  dotColor: string;
  engineLabel: string;
}

export interface ToolComparisonRow {
  feature: string;
  local: string;
  cloud: string;
}

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolDefinition {
  slug: string;
  name: string;
  category: ToolCategoryId;
  shortDesc: string;
  popular?: boolean;
  acceptsFiles?: "image" | "pdf" | "text" | "docx";
  engine: string;
  limit: string;
  quickFact: string;
  whenToUse: string[];
  whenNotToUse: string[];
  howToUse: string[];
  comparison?: ToolComparisonRow[];
  faqs?: ToolFaq[];
  keywords: string[];
}

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: "calculators",
    name: "Calculators (India & Finance)",
    shortName: "Calculators",
    description:
      "Fast Indian financial, tax, loan, and everyday math calculators running 100% in your browser.",
    dotColor: "bg-emerald-500",
    engineLabel: "Pure JS Financial Math",
  },
  {
    id: "text",
    name: "Text & Writing Tools",
    shortName: "Text",
    description:
      "Word counting, case conversion, diff checking, slugifying, and local grammar/paraphrasing utilities.",
    dotColor: "bg-amber-500",
    engineLabel: "Local String & NLP Engine",
  },
  {
    id: "image",
    name: "Image Tools",
    shortName: "Images",
    description:
      "Compress, resize, crop, convert formats, remove solid backgrounds, make passport photos, and generate QR codes locally.",
    dotColor: "bg-blue-500",
    engineLabel: "HTML5 Canvas 2D",
  },
  {
    id: "pdf",
    name: "PDF Tools",
    shortName: "PDF",
    description:
      "Merge, split, compress, and convert PDFs and Word documents strictly in browser RAM with zero uploads.",
    dotColor: "bg-rose-500",
    engineLabel: "Local PDF-Lib & Stream Engine",
  },
  {
    id: "career",
    name: "Student & Career Tools",
    shortName: "Career",
    description:
      "Build ATS-friendly resumes, cover letters, biodata, convert CGPA, and test your typing speed.",
    dotColor: "bg-teal-500",
    engineLabel: "Client Template & Print Engine",
  },
  {
    id: "dev-seo",
    name: "Developer & SEO Tools",
    shortName: "Dev & SEO",
    description:
      "Format JSON, generate meta tags & robots.txt, check keyword density, build UTM links, and decode JWTs.",
    dotColor: "bg-violet-500",
    engineLabel: "Web Crypto & Parser Engine",
  },
  {
    id: "converters",
    name: "Converters & Tamil Fonts",
    shortName: "Converters",
    description:
      "Convert units, currencies, time zones, and Tamil Unicode ↔ Bamini/TSCII legacy fonts offline.",
    dotColor: "bg-orange-500",
    engineLabel: "Offline Mapping & Rate Engine",
  },
  {
    id: "business-marketing",
    name: "Business, E-Commerce & Marketing",
    shortName: "Business & Ads",
    description:
      "Invoice generator, copy-paste website widgets (Powered by VelzX), Review Collector, Social Bio/Hashtags, Amazon/Flipkart/Meesho listing helper, and Meta Ads.",
    dotColor: "bg-yellow-500",
    engineLabel: "Client Template & Growth Engine",
  },
  {
    id: "govt",
    name: "Govt Tools (PF, Aadhaar, PAN & Schemes)",
    shortName: "Govt Tools",
    description:
      "Verified official Indian government portals for PF, Aadhaar, PAN & Schemes status plus private offline EPF corpus & format validators.",
    dotColor: "bg-indigo-500",
    engineLabel: "Offline Verhoeff & Official Directory",
  },
];

export const TOOLS_CATALOG: ToolDefinition[] = [
  // ── 1. CALCULATORS ────────────────────────────────────────────────────────
  {
    slug: "emi-calculator",
    name: "EMI Calculator",
    category: "calculators",
    shortDesc: "Calculate monthly loan EMI, total interest, and principal split for Home, Car, or Personal loans.",
    popular: true,
    engine: "Pure JS Financial Math",
    limit: "Instant · Any tenure up to 40 years",
    quickFact: "Computes exact reducing-balance monthly EMI using standard Indian banking formula P × r × (1+r)^n / ((1+r)^n - 1) in browser RAM.",
    whenToUse: [
      "Comparing home loan, car loan, or personal loan offers across banks before applying.",
      "Testing how prepaying or shortening tenure reduces total interest payable.",
      "Planning monthly household cash flow privately without sharing phone numbers with loan aggregators.",
    ],
    whenNotToUse: [
      "Loans with daily reducing balance or irregular step-up EMI schedules (check your bank sanction letter).",
      "Determining exact processing fees, stamp duty, or CIBIL-based rate eligibility.",
    ],
    howToUse: [
      "Enter or slide your total Loan Amount in ₹.",
      "Set the annual Interest Rate (%) offered by your lender.",
      "Choose the Loan Tenure in years or months.",
      "Review monthly EMI, total interest payable, and principal-to-interest ratio instantly.",
    ],
    keywords: ["emi calculator", "home loan emi calculator india", "car loan emi", "loan interest calculator"],
  },
  {
    slug: "gst-calculator",
    name: "GST Calculator",
    category: "calculators",
    shortDesc: "Calculate GST exclusive and inclusive prices with CGST, SGST, and IGST breakdown.",
    popular: true,
    engine: "Pure JS Tax Math",
    limit: "Supports 5%, 12%, 18%, 28% & custom slabs",
    quickFact: "Instantly splits Indian Goods & Services Tax into CGST + SGST (intra-state) or IGST (inter-state) for both GST-exclusive and GST-inclusive amounts.",
    whenToUse: [
      "Creating quick client invoices or quotations with accurate 18% or 12% GST splits.",
      "Reverse-calculating base price from an MRP or GST-inclusive total.",
      "Checking CGST/SGST vs IGST amounts for Indian B2B billing.",
    ],
    whenNotToUse: [
      "Filing GSTR-1 or GSTR-3B returns with HSN-wise cess and reverse charge adjustments.",
    ],
    howToUse: [
      "Enter the billing amount in ₹.",
      "Select the applicable GST slab (5%, 12%, 18%, 28%, or custom).",
      "Toggle between Add GST (Exclusive) and Remove GST (Inclusive).",
      "Copy the net amount, CGST/SGST, and gross total.",
    ],
    keywords: ["gst calculator india", "reverse gst calculator", "cgst sgst calculator"],
  },
  {
    slug: "sip-calculator",
    name: "SIP Calculator",
    category: "calculators",
    shortDesc: "Estimate mutual fund SIP wealth, compounding returns, and lumpsum growth.",
    popular: true,
    engine: "Pure JS Compounding Math",
    limit: "Up to 40-year horizon",
    quickFact: "Projects future mutual fund corpus using monthly compounding M × [((1+i)^n - 1) / i] × (1+i) without tracking your portfolio.",
    whenToUse: [
      "Planning long-term mutual fund SIP targets for retirement, education, or wealth creation.",
      "Comparing monthly SIP vs one-time lumpsum investment growth.",
    ],
    whenNotToUse: [
      "Guaranteed fixed-return projections—equity mutual fund returns fluctuate with market cycles.",
    ],
    howToUse: [
      "Choose Monthly SIP or Lumpsum mode.",
      "Enter your investment amount, expected annual return %, and duration in years.",
      "View invested capital, estimated wealth gain, and total maturity value.",
    ],
    keywords: ["sip calculator", "mutual fund sip return calculator india", "lumpsum calculator"],
  },
  {
    slug: "income-tax-calculator",
    name: "Income Tax Calculator (India)",
    category: "calculators",
    shortDesc: "Compare New Regime vs Old Regime Indian income tax with Standard Deduction, 87A rebate, and 4% cess.",
    popular: true,
    engine: "Indian Slab Tax Engine",
    limit: "Salaried & individual slabs",
    quickFact: "Compares New Tax Regime (with ₹75,000 standard deduction & Section 87A rebate) side-by-side against the Old Regime with 80C/80D deductions.",
    whenToUse: [
      "Deciding between New Tax Regime and Old Tax Regime before submitting employer declarations.",
      "Estimating annual and monthly TDS liability privately without uploading Form 16.",
    ],
    whenNotToUse: [
      "Complex capital gains, F&O business income, or NRI surcharge filings—consult a Chartered Accountant.",
    ],
    howToUse: [
      "Enter your gross annual income in ₹.",
      "Optionally enter 80C, 80D, and HRA exemptions for the Old Regime comparison.",
      "Review the side-by-side tax payable, 4% cess, and recommended regime.",
    ],
    keywords: ["income tax calculator india", "new vs old tax regime calculator"],
  },
  {
    slug: "percentage-calculator",
    name: "Percentage Calculator",
    category: "calculators",
    shortDesc: "Solve X% of Y, percentage share, and percentage increase/decrease in one view.",
    engine: "Pure JS Math",
    limit: "Instant multi-mode",
    quickFact: "Handles all three everyday percentage formulas simultaneously with 0 server round-trips.",
    whenToUse: [
      "Calculating exam marks, business margins, YoY growth, or discount percentages.",
    ],
    whenNotToUse: [
      "Multi-variable compound or weighted statistical distributions.",
    ],
    howToUse: [
      "Pick one of the three modes: Percentage of Value, Value as %, or Percentage Change.",
      "Type your numbers to see the exact result live.",
    ],
    keywords: ["percentage calculator", "percentage increase calculator", "marks percentage"],
  },
  {
    slug: "age-calculator",
    name: "Age Calculator",
    category: "calculators",
    shortDesc: "Find exact age in years, months, days, total weeks, and countdown to your next birthday.",
    engine: "Local Calendar Engine",
    limit: "Leap-year accurate",
    quickFact: "Calculates exact calendar age accounting for 28/29/30/31-day months and leap years locally.",
    whenToUse: [
      "Checking exact age eligibility for Indian government exams, passports, or school admissions.",
    ],
    whenNotToUse: [
      "Astrological/lunar calendar calculations.",
    ],
    howToUse: [
      "Select your Date of Birth.",
      "Optionally adjust the 'Age at Date' field (defaults to today).",
      "Read exact years, months, days, and next birthday countdown.",
    ],
    keywords: ["age calculator", "date of birth calculator", "exact age in days"],
  },
  {
    slug: "bmi-calculator",
    name: "BMI Calculator",
    category: "calculators",
    shortDesc: "Calculate Body Mass Index (BMI) in Metric (cm/kg) or Imperial (ft/in/lbs) with healthy weight range.",
    engine: "Pure JS Health Math",
    limit: "Metric & Imperial",
    quickFact: "Computes BMI = kg / m² and shows WHO/Asian-Indian BMI category bands instantly.",
    whenToUse: [
      "Quickly tracking personal fitness and healthy target weight ranges.",
    ],
    whenNotToUse: [
      "Bodybuilders, athletes, or medical diagnostics—BMI doesn't distinguish muscle from fat.",
    ],
    howToUse: [
      "Choose Metric (cm/kg) or Imperial (ft/in, lbs).",
      "Enter your height and weight.",
      "View your BMI score, category, and ideal weight range.",
    ],
    keywords: ["bmi calculator", "body mass index calculator", "healthy weight calculator"],
  },
  {
    slug: "compound-interest-calculator",
    name: "Compound Interest Calculator",
    category: "calculators",
    shortDesc: "Calculate compound growth across daily, monthly, quarterly, or annual compounding.",
    engine: "Pure JS Compounding Math",
    limit: "Any compounding frequency",
    quickFact: "Applies A = P(1 + r/n)^(nt) locally to show principal, compounded interest, and effective annual yield.",
    whenToUse: [
      "Comparing savings instruments, bonds, or business reinvestment growth.",
    ],
    whenNotToUse: [
      "Variable-rate loans or recurring monthly deposits (use our SIP or FD/RD calculator).",
    ],
    howToUse: [
      "Enter Principal, Annual Interest Rate (%), and Time (Years).",
      "Select Compounding Frequency (Monthly, Quarterly, Half-Yearly, Yearly).",
      "View total maturity amount and interest earned.",
    ],
    keywords: ["compound interest calculator", "ci calculator", "compounding calculator"],
  },
  {
    slug: "salary-calculator",
    name: "Salary / In-hand Salary Calculator",
    category: "calculators",
    shortDesc: "Break down Indian CTC into monthly take-home pay after PF, Professional Tax, and Income Tax.",
    popular: true,
    engine: "India CTC Breakdown Engine",
    limit: "Monthly & Annual split",
    quickFact: "Converts annual CTC into estimated monthly in-hand salary by accounting for Basic, PF, Professional Tax, and New Regime TDS.",
    whenToUse: [
      "Evaluating a new job offer CTC to know your real monthly bank credit.",
      "Comparing two salary packages with different variable/PF structures.",
    ],
    whenNotToUse: [
      "Offers with complex ESOP vesting schedules or custom non-taxable reimbursements.",
    ],
    howToUse: [
      "Enter your Annual CTC in ₹.",
      "Adjust Basic % (default 40%), Employer/Employee PF, and Monthly Professional Tax.",
      "See monthly gross, deductions, and net take-home salary.",
    ],
    keywords: ["in hand salary calculator india", "ctc to take home calculator", "salary calculator"],
  },
  {
    slug: "fd-rd-calculator",
    name: "FD / RD Calculator",
    category: "calculators",
    shortDesc: "Calculate Fixed Deposit (FD) and Recurring Deposit (RD) maturity value with quarterly compounding.",
    engine: "Indian Bank FD/RD Math",
    limit: "FD & RD modes",
    quickFact: "Uses Indian bank quarterly compounding standards to project exact FD and RD maturity proceeds.",
    whenToUse: [
      "Comparing bank FD or post office RD interest payouts before locking funds.",
    ],
    whenNotToUse: [
      "Post-TDS net payout if your PAN is not linked or senior citizen special slabs vary.",
    ],
    howToUse: [
      "Switch between Fixed Deposit (FD) and Recurring Deposit (RD).",
      "Enter deposit amount, annual interest rate %, and tenure.",
      "View invested amount, interest earned, and maturity total.",
    ],
    keywords: ["fd calculator india", "rd calculator", "fixed deposit interest calculator"],
  },
  {
    slug: "date-difference-calculator",
    name: "Date Difference Calculator",
    category: "calculators",
    shortDesc: "Calculate exact days, weeks, months, and working weekdays between any two dates.",
    engine: "Local Calendar Engine",
    limit: "Includes business-day count",
    quickFact: "Counts exact calendar days, weeks, and Monday–Friday working days between two dates locally.",
    whenToUse: [
      "Calculating project timelines, notice periods, visa stay days, or invoice due windows.",
    ],
    whenNotToUse: [
      "Counting state-specific public holidays automatically.",
    ],
    howToUse: [
      "Pick Start Date and End Date.",
      "Optionally toggle 'Include end date'.",
      "Read total days, weeks, years/months/days, and weekdays.",
    ],
    keywords: ["date difference calculator", "days between dates", "working days calculator"],
  },
  {
    slug: "discount-calculator",
    name: "Discount Calculator",
    category: "calculators",
    shortDesc: "Find final sale price, total savings, and optional tax after single or stacked discounts.",
    engine: "Pure JS Pricing Math",
    limit: "Single & double discount",
    quickFact: "Calculates net price after primary + extra coupon discount and optional GST/sales tax.",
    whenToUse: [
      "Checking real sale prices during e-commerce offers or setting store promo margins.",
    ],
    whenNotToUse: [
      "Tiered B2B volume rebates with SKU-level rules.",
    ],
    howToUse: [
      "Enter Original Price and Discount %.",
      "Optionally add an Extra Coupon % or Tax %.",
      "See final payable price and total savings.",
    ],
    keywords: ["discount calculator", "sale price calculator", "percentage off calculator"],
  },

  // ── 2. TEXT TOOLS ─────────────────────────────────────────────────────────
  {
    slug: "word-counter",
    name: "Word & Character Counter",
    category: "text",
    shortDesc: "Count words, characters (with/without spaces), sentences, paragraphs, and reading time live.",
    popular: true,
    acceptsFiles: "text",
    engine: "Local String & Regex Engine",
    limit: "Instant · 500K+ characters",
    quickFact: "Analyzes word count, character limits (Twitter/Instagram/Meta Title), reading time, and top repeated keywords in browser memory.",
    whenToUse: [
      "Checking SEO meta title/description lengths, blog word counts, or essay limits.",
      "Analyzing confidential drafts without pasting into third-party websites.",
    ],
    whenNotToUse: [
      "Rich `.docx` formatting inspection (paste plain text or use our Word tools).",
    ],
    howToUse: [
      "Paste or type your text into the editor.",
      "Watch word, character, sentence, and paragraph counts update on every keystroke.",
      "Check estimated reading/speaking time and top keyword frequencies below.",
    ],
    keywords: ["word counter", "character counter", "reading time calculator", "seo word count"],
  },
  {
    slug: "case-converter",
    name: "Case Converter",
    category: "text",
    shortDesc: "Convert text between UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case, and kebab-case.",
    acceptsFiles: "text",
    engine: "Local String Transform",
    limit: "Instant · Unlimited text",
    quickFact: "Transforms headings, code identifiers, and messy all-caps copy in a single click locally.",
    whenToUse: [
      "Fixing accidental CAPS LOCK text or formatting blog titles in Title Case.",
      "Converting variable names between camelCase, snake_case, and kebab-case.",
    ],
    whenNotToUse: [
      "Language-specific proper-noun rules that require manual brand casing (e.g., iPhone, VelzX).",
    ],
    howToUse: [
      "Paste your text in the input area.",
      "Click any case button (Title Case, UPPERCASE, camelCase, snake_case, etc.).",
      "Copy the converted output with one click.",
    ],
    keywords: ["case converter", "title case converter", "uppercase to lowercase", "camelcase converter"],
  },
  {
    slug: "lorem-ipsum-generator",
    name: "Lorem Ipsum Generator",
    category: "text",
    shortDesc: "Generate clean placeholder paragraphs, sentences, or words for UI mockups and wireframes.",
    engine: "Local Text Generator",
    limit: "Up to 50 paragraphs",
    quickFact: "Generates classic Latin or modern tech-friendly placeholder copy offline without external APIs.",
    whenToUse: [
      "Filling Figma/web layout blocks during design and front-end prototyping.",
    ],
    whenNotToUse: [
      "Final production copy—always replace placeholder text before publishing.",
    ],
    howToUse: [
      "Choose Paragraphs, Sentences, or Words.",
      "Set the desired count.",
      "Click Generate and Copy.",
    ],
    keywords: ["lorem ipsum generator", "dummy text generator", "placeholder text"],
  },
  {
    slug: "remove-duplicate-lines",
    name: "Remove Duplicate Lines",
    category: "text",
    shortDesc: "Deduplicate lists, emails, keywords, or log lines with optional sorting and trimming.",
    acceptsFiles: "text",
    engine: "JS Set Deduplication",
    limit: "100,000+ lines in <50ms",
    quickFact: "Uses JavaScript Set hashing in local RAM to strip duplicate lines while reporting exact lines removed.",
    whenToUse: [
      "Cleaning keyword lists, CSV columns, email lists, or URL sitemaps privately.",
    ],
    whenNotToUse: [
      "Multi-column Excel deduplication by specific key columns.",
    ],
    howToUse: [
      "Paste your line-separated list.",
      "Toggle options: Case-sensitive, Trim whitespace, Remove empty lines, or Sort A–Z.",
      "Copy the deduplicated output.",
    ],
    keywords: ["remove duplicate lines", "deduplicate list online", "unique lines filter"],
  },
  {
    slug: "text-to-slug",
    name: "Text to Slug Generator",
    category: "text",
    shortDesc: "Convert article titles into clean, SEO-friendly URL slugs with custom separators.",
    engine: "Local Slugify Engine",
    limit: "Supports bulk line-by-line",
    quickFact: "Normalizes Unicode accents, removes special characters, and optionally strips SEO stop-words locally.",
    whenToUse: [
      "Creating clean WordPress, blog, or e-commerce product URLs.",
    ],
    whenNotToUse: [
      "Changing live published URLs without setting up 301 redirects.",
    ],
    howToUse: [
      "Enter one or more titles (one per line).",
      "Choose separator (`-` or `_`) and stop-word removal.",
      "Copy the generated URL slug(s).",
    ],
    keywords: ["text to slug", "url slug generator", "seo slug maker"],
  },
  {
    slug: "paraphrasing-grammar-checker",
    name: "Paraphrasing & Grammar Checker",
    category: "text",
    shortDesc: "Check grammar, passive voice, repeated words, readability, and rewrite sentences locally.",
    acceptsFiles: "text",
    engine: "Local Rule-Based NLP",
    limit: "100% Offline · Zero AI API leaks",
    quickFact: "Analyzes spelling/punctuation issues, passive voice, wordiness, and offers Formal/Concise/Clear local rewrites without sending text to external LLMs.",
    whenToUse: [
      "Polishing confidential emails, client proposals, or blog drafts without third-party AI data retention.",
      "Spotting repeated words, double spaces, and passive phrasing quickly.",
    ],
    whenNotToUse: [
      "Deep creative rewriting of long novels or multi-language translation—rule-based NLP focuses on English clarity & grammar.",
    ],
    howToUse: [
      "Paste your paragraph or draft.",
      "Review highlighted grammar, spacing, and passive-voice suggestions.",
      "Pick a rewrite mode (Concise, Formal, or Simple) to paraphrase locally.",
    ],
    keywords: ["grammar checker online", "local paraphrasing tool", "passive voice checker"],
  },
  {
    slug: "text-compare",
    name: "Text Compare (Diff Checker)",
    category: "text",
    shortDesc: "Compare two texts or code snippets side-by-side to highlight added, removed, and unchanged lines.",
    acceptsFiles: "text",
    engine: "Local LCS Diff Algorithm",
    limit: "Line & word diff",
    quickFact: "Runs a Longest Common Subsequence (LCS) diff strictly in browser RAM so proprietary code or contracts never leave your device.",
    whenToUse: [
      "Comparing two versions of contracts, JSON configs, CSS, or blog drafts.",
    ],
    whenNotToUse: [
      "Binary file comparisons or 50MB+ database dumps.",
    ],
    howToUse: [
      "Paste Original Text on the left and Modified Text on the right.",
      "Click Compare (or view live diff).",
      "Inspect green additions and red deletions.",
    ],
    keywords: ["text compare", "diff checker online", "compare two texts locally"],
  },

  // ── 3. IMAGE TOOLS ────────────────────────────────────────────────────────
  {
    slug: "image-compressor",
    name: "Image Compressor",
    category: "image",
    shortDesc: "Compress JPG, PNG, and WebP images locally with live quality slider and exact KB savings.",
    popular: true,
    acceptsFiles: "image",
    engine: "HTML5 Canvas 2D",
    limit: "~25 MP desktop · Zero uploads",
    quickFact: "Re-encodes images in local Canvas memory, strips bloated EXIF camera metadata, and shows instant before/after KB reduction.",
    whenToUse: [
      "Optimizing website hero/blog images to WebP or JPEG for faster Core Web Vitals (LCP).",
      "Shrinking ID scans or photos under strict government portal KB limits.",
    ],
    whenNotToUse: [
      "Lossless RAW camera archiving or CMYK print prepress.",
    ],
    howToUse: [
      "Drop or select a JPG, PNG, or WebP image.",
      "Adjust the Quality slider (75–85% is ideal for web) and choose output format.",
      "Compare original vs compressed size and click Download.",
    ],
    keywords: ["image compressor", "compress jpg to webp", "reduce image size kb locally"],
  },
  {
    slug: "image-resizer",
    name: "Image Resizer",
    category: "image",
    shortDesc: "Resize images to exact pixel dimensions or social media presets (OG, Instagram, YouTube) locally.",
    acceptsFiles: "image",
    engine: "HTML5 Canvas 2D",
    limit: "Up to 8000×8000 px",
    quickFact: "Resamples images cleanly in browser RAM with optional aspect-ratio lock and one-click social/web presets.",
    whenToUse: [
      "Resizing images to 1200×630 for Open Graph, 1080×1080 for Instagram, or 1920×1080 for banners.",
    ],
    whenNotToUse: [
      "AI upscaling of tiny 100px thumbnails into print posters.",
    ],
    howToUse: [
      "Upload an image.",
      "Enter target Width/Height or pick a preset.",
      "Download the resized JPG, PNG, or WebP.",
    ],
    keywords: ["image resizer", "resize image pixels online", "og image resizer"],
  },
  {
    slug: "image-converter",
    name: "JPG ↔ PNG ↔ WebP Converter",
    category: "image",
    shortDesc: "Convert between JPG, PNG, and WebP formats instantaneously in your browser.",
    popular: true,
    acceptsFiles: "image",
    engine: "HTML5 Canvas 2D",
    limit: "0 bytes uploaded",
    quickFact: "Converts raster images between JPEG, transparent PNG, and next-gen WebP locally with background-fill support for transparent PNG→JPG.",
    whenToUse: [
      "Converting heavy PNGs into lightweight WebP for WordPress & Shopify speed.",
      "Converting WebP downloads back into JPG/PNG for legacy apps.",
    ],
    whenNotToUse: [
      "Multi-frame animated GIF/WebP conversion.",
    ],
    howToUse: [
      "Select or drop your source image.",
      "Pick target format (JPG, PNG, or WebP) and quality.",
      "Click Convert & Download.",
    ],
    keywords: ["webp to jpg", "png to webp converter", "jpg to png offline"],
  },
  {
    slug: "image-to-pdf",
    name: "Image to PDF",
    category: "image",
    shortDesc: "Combine one or multiple JPG/PNG/WebP images into a single downloadable PDF locally.",
    popular: true,
    acceptsFiles: "image",
    engine: "Local PDF-Lib Engine",
    limit: "Multi-image · A4 / Letter / Fit",
    quickFact: "Embeds your images directly into a clean PDF document in browser memory using pdf-lib with zero server uploads.",
    whenToUse: [
      "Combining scanned receipts, certificates, or ID photos into one PDF for submission.",
    ],
    whenNotToUse: [
      "Creating searchable OCR text PDFs from photographed pages.",
    ],
    howToUse: [
      "Add one or more images and reorder them if needed.",
      "Select Page Size (A4, Letter, or Fit to Image).",
      "Click Generate PDF to download instantly.",
    ],
    keywords: ["image to pdf", "jpg to pdf converter", "combine images into pdf"],
  },
  {
    slug: "background-remover",
    name: "Background Remover",
    category: "image",
    shortDesc: "Remove solid or studio backgrounds from images locally using Canvas chroma-key & edge tolerance.",
    acceptsFiles: "image",
    engine: "HTML5 Canvas Pixel Processor",
    limit: "Best on solid/clean backgrounds",
    quickFact: "Samples background color (auto-corners or click-to-pick) and removes matching pixels with adjustable tolerance & edge feathering in local RAM.",
    whenToUse: [
      "Removing white, green, or solid studio backgrounds from logos, signatures, and product shots.",
    ],
    whenNotToUse: [
      "Complex busy outdoor crowds—this local tool uses color-key & edge masking rather than cloud GPU segmentation.",
    ],
    howToUse: [
      "Upload an image (or click anywhere on the image to pick the background color).",
      "Adjust Tolerance and Edge Smoothness sliders.",
      "Download as a transparent PNG.",
    ],
    keywords: ["background remover", "transparent png maker", "remove white background locally"],
  },
  {
    slug: "passport-photo-maker",
    name: "Passport Photo Maker",
    category: "image",
    shortDesc: "Create India (35×45mm), US (2×2in), or UK passport photos and printable 4×6 sheets locally.",
    acceptsFiles: "image",
    engine: "HTML5 Canvas 2D",
    limit: "300 DPI print-ready sheet",
    quickFact: "Crops to exact official passport aspect ratios and tiles multiple copies onto a 4×6 inch printable sheet locally—your personal photos never leave your device.",
    whenToUse: [
      "Preparing Indian passport, PAN, Aadhaar, or US visa photo sheets to print at home or a local studio.",
    ],
    whenNotToUse: [
      "Replacing studio lighting if your original selfie has harsh shadows.",
    ],
    howToUse: [
      "Upload your portrait photo.",
      "Select standard size (India 35×45mm, US 2×2in, Visa 35×35mm) and adjust zoom/position.",
      "Download a single photo or a 6-up / 8-up 4×6 printable sheet.",
    ],
    keywords: ["passport photo maker india", "35x45mm photo converter", "4x6 passport sheet maker"],
  },
  {
    slug: "qr-code-generator",
    name: "QR Code Generator",
    category: "image",
    shortDesc: "Generate crisp PNG & SVG QR codes for URLs, UPI payments, WiFi, WhatsApp, and text.",
    popular: true,
    engine: "Local QR Matrix Encoder",
    limit: "PNG & Vector SVG export",
    quickFact: "Generates scannable QR codes (URL, UPI ID, WiFi, WhatsApp, Plain Text) with custom colors and zero tracking redirects.",
    whenToUse: [
      "Creating permanent, direct QR codes for business cards, menus, flyers, or UPI payment stands.",
    ],
    whenNotToUse: [
      "Dynamic short-link analytics where you need scan count tracking.",
    ],
    howToUse: [
      "Choose QR type (URL, UPI Payment, WiFi, or Text) and enter details.",
      "Customize foreground/background colors and size.",
      "Download as high-res PNG or crisp vector SVG.",
    ],
    keywords: ["qr code generator", "upi qr code generator", "svg qr code maker"],
  },
  {
    slug: "image-cropper",
    name: "Image Cropper",
    category: "image",
    shortDesc: "Crop images with aspect-ratio presets (1:1, 16:9, 4:5, Free) and rotation in browser RAM.",
    acceptsFiles: "image",
    engine: "HTML5 Canvas 2D",
    limit: "Pixel-accurate crop",
    quickFact: "Crops and exports clean PNG/JPG/WebP images locally using percentage/pixel bounds and aspect-ratio locks.",
    whenToUse: [
      "Framing profile avatars, YouTube thumbnails (16:9), or Instagram posts (4:5).",
    ],
    whenNotToUse: [
      "Multi-layer PSD masking.",
    ],
    howToUse: [
      "Upload your image.",
      "Pick an aspect ratio preset or adjust the crop sliders.",
      "Click Crop & Download.",
    ],
    keywords: ["image cropper", "crop photo online", "16:9 image cropper"],
  },

  // ── 4. PDF TOOLS ──────────────────────────────────────────────────────────
  {
    slug: "merge-pdf",
    name: "Merge PDF",
    category: "pdf",
    shortDesc: "Combine multiple PDF files in your exact order locally using browser memory.",
    popular: true,
    acceptsFiles: "pdf",
    engine: "Local PDF-Lib Engine",
    limit: "0 bytes uploaded · Unlimited pages",
    quickFact: "Copies pages across multiple PDFs directly in browser RAM via pdf-lib without uploading confidential contracts or statements.",
    whenToUse: [
      "Combining invoices, bank statements, offer letters, or scanned PDFs into one file.",
    ],
    whenNotToUse: [
      "Encrypted PDFs whose owner/user password hasn't been unlocked first.",
    ],
    howToUse: [
      "Select or drop 2 or more PDF files.",
      "Reorder files up or down as needed.",
      "Click Merge PDFs to download the combined document.",
    ],
    keywords: ["merge pdf", "combine pdf offline", "join pdf files locally"],
  },
  {
    slug: "split-pdf",
    name: "Split PDF",
    category: "pdf",
    shortDesc: "Extract specific page ranges (e.g. 1-3, 5) or split every page into separate PDFs locally.",
    popular: true,
    acceptsFiles: "pdf",
    engine: "Local PDF-Lib Engine",
    limit: "Custom page ranges",
    quickFact: "Reads total page count locally and extracts exact page ranges into a new clean PDF in milliseconds.",
    whenToUse: [
      "Extracting a single signed page or chapter from a large PDF report.",
    ],
    whenNotToUse: [
      "Password-locked PDFs that restrict page extraction.",
    ],
    howToUse: [
      "Upload a PDF file to see its total page count.",
      "Enter the page range (e.g., `1-3, 5, 8-10`).",
      "Click Extract Pages to download the new PDF.",
    ],
    keywords: ["split pdf", "extract pdf pages", "pdf page remover"],
  },
  {
    slug: "compress-pdf",
    name: "Compress PDF",
    category: "pdf",
    shortDesc: "Optimize PDF structure, strip unused objects, and reduce file size locally.",
    popular: true,
    acceptsFiles: "pdf",
    engine: "Local PDF-Lib Optimizer",
    limit: "Object-stream compression",
    quickFact: "Re-serializes PDFs using compressed object streams and metadata stripping in browser RAM with zero server upload.",
    whenToUse: [
      "Reducing PDF bloat and stripping unused metadata before emailing or uploading.",
    ],
    whenNotToUse: [
      "Downsampling high-DPI scanned photos inside PDFs (for heavy photo scans, re-export images with Image Compressor + Image to PDF).",
    ],
    howToUse: [
      "Drop or select your PDF file.",
      "Optionally check 'Strip metadata' for extra savings.",
      "Click Compress & Download and compare before/after KB.",
    ],
    keywords: ["compress pdf", "reduce pdf file size locally", "optimize pdf"],
  },
  {
    slug: "pdf-to-word",
    name: "PDF to Word",
    category: "pdf",
    shortDesc: "Extract readable text from PDF files and export as a clean Word (.doc) document locally.",
    acceptsFiles: "pdf",
    engine: "Local PDF Text Stream Extractor",
    limit: "Text-based PDFs",
    quickFact: "Decompresses FlateDecode text streams locally using the browser's built-in DecompressionStream API and wraps extracted text into a Word-compatible `.doc` file.",
    whenToUse: [
      "Quickly pulling editable text out of resumes, articles, or digital PDFs into Microsoft Word / Google Docs.",
    ],
    whenNotToUse: [
      "Scanned image-only PDFs or complex multi-column magazine layouts requiring OCR.",
    ],
    howToUse: [
      "Upload a text-based PDF file.",
      "Review and edit the extracted text in the preview box.",
      "Click Download Word (.doc) or Copy Text.",
    ],
    keywords: ["pdf to word", "extract text from pdf", "pdf to doc locally"],
  },
  {
    slug: "word-to-pdf",
    name: "Word to PDF",
    category: "pdf",
    shortDesc: "Convert `.docx` files or formatted text into a clean, downloadable PDF locally.",
    acceptsFiles: "docx",
    engine: "Local DOCX XML + PDF-Lib",
    limit: "A4 pagination · Zero upload",
    quickFact: "Reads `.docx` XML paragraphs locally in browser memory (or lets you type/paste) and generates a multi-page A4 PDF using pdf-lib.",
    whenToUse: [
      "Converting resumes, cover letters, or `.docx` drafts into PDF without Microsoft Word installed.",
    ],
    whenNotToUse: [
      "Complex `.docx` files with embedded charts, floating tables, or custom fonts.",
    ],
    howToUse: [
      "Upload a `.docx` / `.txt` file or paste your document text.",
      "Preview and optionally edit title/body.",
      "Click Convert to PDF to download.",
    ],
    keywords: ["word to pdf", "docx to pdf offline", "text to pdf converter"],
  },
  {
    slug: "pdf-to-jpg",
    name: "PDF to JPG",
    category: "pdf",
    shortDesc: "Inspect PDF pages, extract embedded JPEG images, or export page previews locally.",
    acceptsFiles: "pdf",
    engine: "Local PDF Binary & Canvas",
    limit: "Zero server uploads",
    quickFact: "Scans local PDF binary streams to extract embedded JPEG images directly and lets you preview/render pages in browser.",
    whenToUse: [
      "Recovering embedded photos from a PDF or converting single-page PDFs into shareable JPGs.",
    ],
    whenNotToUse: [
      "High-DPI rasterization of complex vector-only PDFs (best handled by native print/PDF viewer).",
    ],
    howToUse: [
      "Upload your PDF file.",
      "View extracted embedded images or page metadata.",
      "Download any extracted JPG directly.",
    ],
    keywords: ["pdf to jpg", "extract images from pdf", "pdf image extractor"],
  },

  // ── 5. STUDENT & CAREER TOOLS ─────────────────────────────────────────────
  {
    slug: "resume-builder",
    name: "Resume Builder",
    category: "career",
    shortDesc: "Build a clean, ATS-friendly single-page resume and export it to PDF locally.",
    popular: true,
    engine: "Local ATS Template + PDF Export",
    limit: "100% Private · Saved in browser",
    quickFact: "Formats your experience, skills, and education into a clean ATS-friendly layout and generates a real PDF using pdf-lib or Print-to-PDF.",
    whenToUse: [
      "Creating or updating a clean developer, marketer, or fresher resume without paywalls or watermarks.",
    ],
    whenNotToUse: [
      "Heavily illustrated 2-column graphic portfolios (which often fail ATS parsers anyway).",
    ],
    howToUse: [
      "Fill in your Name, Role, Contact, Summary, Experience, Education, and Skills.",
      "Preview the clean ATS-friendly resume live.",
      "Click Download PDF or Print.",
    ],
    keywords: ["ats resume builder free", "resume maker no watermark", "developer resume builder"],
  },
  {
    slug: "cover-letter-generator",
    name: "Cover Letter Generator",
    category: "career",
    shortDesc: "Generate tailored, high-impact cover letters for tech, marketing, and fresher roles locally.",
    engine: "Local Role-Based Template Engine",
    limit: "Multiple tone presets",
    quickFact: "Assembles structured, quantified cover letters tailored to job title, company, and key achievements without sending personal info to external AI.",
    whenToUse: [
      "Drafting personalized cover letters quickly for LinkedIn, Naukri, or direct founder emails.",
    ],
    whenNotToUse: [
      "Sending unedited templates—always tweak one company-specific sentence.",
    ],
    howToUse: [
      "Enter your Name, Target Role, Company Name, Years of Experience, and Top Skills.",
      "Choose Tone (Confident, Concise, or Fresher/Entry-Level).",
      "Copy or download the generated cover letter.",
    ],
    keywords: ["cover letter generator", "job application letter maker", "fresher cover letter"],
  },
  {
    slug: "cgpa-percentage-converter",
    name: "CGPA / Percentage Converter",
    category: "career",
    shortDesc: "Convert CGPA (10-point or 4-point) to Percentage and vice versa using CBSE, Anna Univ, and VTU formulas.",
    engine: "Indian University Formula Engine",
    limit: "9.5x, 10x & custom multipliers",
    quickFact: "Supports CBSE (CGPA × 9.5), Anna University / Engineering (CGPA × 10), and custom university conversion factors.",
    whenToUse: [
      "Filling campus placement forms, GATE/CAT applications, or overseas university portals.",
    ],
    whenNotToUse: [
      "Official transcripts where your university specifies a unique lookup table.",
    ],
    howToUse: [
      "Choose CGPA → Percentage or Percentage → CGPA.",
      "Select University Scale (CBSE × 9.5, Standard × 10, or 4.0 GPA).",
      "Enter your score to view the exact converted grade.",
    ],
    keywords: ["cgpa to percentage calculator", "cbse cgpa converter", "anna university cgpa to percentage"],
  },
  {
    slug: "typing-speed-test",
    name: "Typing Speed Test (WPM)",
    category: "career",
    shortDesc: "Measure your real-time typing speed in WPM, CPM, and accuracy percentage offline.",
    popular: true,
    engine: "Local Keystroke Timer",
    limit: "15s / 30s / 60s modes",
    quickFact: "Tracks net Words Per Minute (WPM), keystroke accuracy %, and error count locally with zero network latency.",
    whenToUse: [
      "Practicing speed for SSC/TNPSC typing exams, coding, or content writing.",
    ],
    whenNotToUse: [
      "Official proctored government typing certifications.",
    ],
    howToUse: [
      "Pick a test duration (30s or 60s) and passage.",
      "Start typing—the timer starts automatically on your first keystroke.",
      "Review WPM, accuracy %, and restart anytime.",
    ],
    keywords: ["typing speed test", "wpm test online", "typing accuracy test"],
  },
  {
    slug: "biodata-maker",
    name: "Biodata Maker",
    category: "career",
    shortDesc: "Create a clean Indian Job or Marriage Biodata and export it to PDF locally.",
    engine: "Local Biodata Template + PDF",
    limit: "Job & Personal formats",
    quickFact: "Formats personal, family, education, and career details into a clean printable PDF strictly in your browser.",
    whenToUse: [
      "Creating a neat Indian biodata PDF for job applications or family sharing privately.",
    ],
    whenNotToUse: [
      "Complex multi-page corporate CVs (use Resume Builder instead).",
    ],
    howToUse: [
      "Select Biodata Type (Job or Personal/Family) and fill in details.",
      "Preview the formatted card.",
      "Click Download PDF or Print.",
    ],
    keywords: ["biodata maker", "indian biodata pdf", "free biodata format"],
  },

  // ── 6. DEVELOPER & SEO TOOLS ──────────────────────────────────────────────
  {
    slug: "json-formatter",
    name: "JSON Formatter & Validator",
    category: "dev-seo",
    shortDesc: "Beautify, minify, validate, and inspect JSON payloads with exact line error reporting.",
    popular: true,
    acceptsFiles: "text",
    engine: "Native JS JSON Parser",
    limit: "Multi-MB payloads locally",
    quickFact: "Parses, pretty-prints (2 or 4 spaces), minifies, and validates JSON syntax locally so API secrets never touch external formatters.",
    whenToUse: [
      "Debugging REST API responses, `package.json`, or Supabase/Firebase configs.",
    ],
    whenNotToUse: [
      "Editing 100MB+ NDJSON log files (use `jq` in CLI).",
    ],
    howToUse: [
      "Paste raw or minified JSON.",
      "Click Format (2 spaces / 4 spaces) or Minify.",
      "Copy the validated JSON or inspect syntax errors.",
    ],
    keywords: ["json formatter", "json validator online", "json beautifier"],
  },
  {
    slug: "password-generator",
    name: "Password Generator",
    category: "dev-seo",
    shortDesc: "Generate cryptographically secure passwords using `window.crypto.getRandomValues()`.",
    popular: true,
    engine: "Web Crypto CSPRNG",
    limit: "8 to 64 characters",
    quickFact: "Uses your browser's hardware-backed CSPRNG (`crypto.getRandomValues`)—passwords are never logged or transmitted.",
    whenToUse: [
      "Creating strong unique passwords for WordPress admin, hosting, banking, and API keys.",
    ],
    whenNotToUse: [
      "Replacing a password manager for long-term storage.",
    ],
    howToUse: [
      "Choose length (16+ recommended) and character sets (Uppercase, Lowercase, Numbers, Symbols).",
      "Click Generate Password.",
      "Check the entropy strength meter and click Copy.",
    ],
    keywords: ["password generator", "strong random password", "crypto password maker"],
  },
  {
    slug: "meta-tag-generator",
    name: "Meta Tag Generator",
    category: "dev-seo",
    shortDesc: "Generate SEO title, description, canonical, Open Graph, and Twitter Card HTML tags with Google SERP preview.",
    popular: true,
    engine: "Local HTML & SERP Preview",
    limit: "Live Google snippet length check",
    quickFact: "Previews how your title (≤60 chars) and meta description (≤160 chars) look in Google Search and outputs copy-ready HTML.",
    whenToUse: [
      "Setting up SEO & social sharing meta tags for new landing pages, WordPress posts, or React apps.",
    ],
    whenNotToUse: [
      "Generating dynamic per-product server tags (wire these fields into your CMS/SSR head).",
    ],
    howToUse: [
      "Enter Page Title, Description, Canonical URL, and OG Image URL.",
      "Check the live Google Search snippet preview.",
      "Copy the generated `<meta>` HTML block.",
    ],
    keywords: ["meta tag generator", "open graph generator", "google serp preview tool"],
  },
  {
    slug: "keyword-density-checker",
    name: "Keyword Density Checker",
    category: "dev-seo",
    shortDesc: "Analyze 1-word, 2-word, and 3-word phrase density in your article for natural SEO optimization.",
    acceptsFiles: "text",
    engine: "Local N-Gram Tokenizer",
    limit: "1-gram, 2-gram, 3-gram",
    quickFact: "Tokenizes your content locally (filtering common English stop-words) to flag keyword stuffing (>3%) or missing target phrases.",
    whenToUse: [
      "Auditing blog posts and service pages before publishing to hit natural 1–2% keyword density.",
    ],
    whenNotToUse: [
      "Fetching live competitor URLs (paste their visible copy instead due to browser CORS).",
    ],
    howToUse: [
      "Paste your article or page copy.",
      "Optionally enter a Target Keyword to highlight its exact count and %.",
      "Inspect Top 1-word, 2-word, and 3-word phrases.",
    ],
    keywords: ["keyword density checker", "seo keyword counter", "n-gram analyzer"],
  },
  {
    slug: "base64-encoder-decoder",
    name: "Base64 Encode / Decode",
    category: "dev-seo",
    shortDesc: "Encode and decode UTF-8 text or files to/from Base64 strings safely in your browser.",
    acceptsFiles: "text",
    engine: "Local TextEncoder + Base64",
    limit: "Full UTF-8 & Unicode support",
    quickFact: "Properly handles Unicode/emoji/Tamil text using `TextEncoder`/`TextDecoder` instead of broken `btoa()` calls.",
    whenToUse: [
      "Encoding API basic-auth headers, SVG data URIs, or debugging JWT/config payloads.",
    ],
    whenNotToUse: [
      "Encrypting sensitive secrets—Base64 is encoding, not encryption.",
    ],
    howToUse: [
      "Paste plain text or a Base64 string.",
      "Click Encode to Base64 or Decode from Base64.",
      "Copy the result.",
    ],
    keywords: ["base64 encode decode", "utf8 base64 converter", "base64 decoder online"],
  },
  {
    slug: "color-picker-hex-rgb",
    name: "Color Picker / HEX ↔ RGB ↔ HSL",
    category: "dev-seo",
    shortDesc: "Convert HEX, RGB, HSL, and OKLCH colors with live WCAG contrast ratio checker.",
    engine: "Local Color Space Math",
    limit: "Includes WCAG AA/AAA check",
    quickFact: "Converts between HEX, RGB, and HSL while computing WCAG 2.1 contrast ratios against white and dark text.",
    whenToUse: [
      "Picking accessible brand colors for UI/UX design, Tailwind CSS, or Figma tokens.",
    ],
    whenNotToUse: [
      "Pantone spot-color print matching.",
    ],
    howToUse: [
      "Pick a color visually or paste a HEX/RGB value.",
      "Copy HEX, RGB, or HSL CSS values.",
      "Check WCAG AA/AAA text contrast scores.",
    ],
    keywords: ["hex to rgb converter", "color picker online", "wcag contrast checker"],
  },
  {
    slug: "utm-link-builder",
    name: "UTM Link Builder",
    category: "dev-seo",
    shortDesc: "Build clean, GA4-ready campaign tracking URLs with `utm_source`, `utm_medium`, and `utm_campaign`.",
    engine: "Local URLSearchParams",
    limit: "Instant validation",
    quickFact: "Constructs properly encoded UTM tracking URLs for Meta Ads, Google Ads, WhatsApp broadcasts, and email campaigns.",
    whenToUse: [
      "Tagging paid ad links, Instagram bio links, or newsletter CTAs for Google Analytics 4.",
    ],
    whenNotToUse: [
      "Internal links on your own website (never put UTMs on internal links—it breaks GA4 sessions).",
    ],
    howToUse: [
      "Enter your Destination URL.",
      "Fill in Source (e.g. `instagram`), Medium (e.g. `social`), and Campaign (e.g. `launch`).",
      "Copy the generated UTM URL.",
    ],
    keywords: ["utm link builder", "ga4 campaign url builder", "utm tag generator"],
  },
  {
    slug: "robots-txt-generator",
    name: "Robots.txt Generator",
    category: "dev-seo",
    shortDesc: "Generate a clean `robots.txt` with Googlebot, AI crawler rules (GPTBot, ClaudeBot), Disallow paths, and Sitemap URL.",
    engine: "Local Config Generator",
    limit: "SEO + GEO/AI crawler presets",
    quickFact: "Outputs ready-to-deploy `robots.txt` rules including AI search crawlers (GPTBot, PerplexityBot, ClaudeBot) and admin disallows.",
    whenToUse: [
      "Configuring crawl permissions for WordPress, Next.js, TanStack, or Shopify sites.",
    ],
    whenNotToUse: [
      "Hiding sensitive pages from Google—use `noindex` meta or authentication, not just `robots.txt`.",
    ],
    howToUse: [
      "Enter your Sitemap URL and any paths to disallow (e.g. `/admin/`).",
      "Toggle AI crawler permissions (Allow or Block GPTBot/ClaudeBot).",
      "Copy or download `robots.txt`.",
    ],
    keywords: ["robots.txt generator", "ai crawler robots.txt", "seo robots generator"],
  },

  // ── 7. CONVERTERS ─────────────────────────────────────────────────────────
  {
    slug: "unit-converter",
    name: "Unit Converter",
    category: "converters",
    shortDesc: "Convert Length, Weight, Area (including Sq.Ft ↔ Cent ↔ Acre), Temperature, Data, and Speed.",
    engine: "Local Conversion Matrix",
    limit: "Includes Indian land units",
    quickFact: "Converts standard metric/imperial units plus Indian real-estate units like Square Feet, Cent, Ground, and Acre.",
    whenToUse: [
      "Converting Coimbatore/Tamil Nadu plot sizes (Cent ↔ Sq.Ft) or everyday engineering units.",
    ],
    whenNotToUse: [
      "Regional land units outside standard metric/South-Indian definitions without verifying local revenue records.",
    ],
    howToUse: [
      "Select Category (Length, Weight, Area, Temperature, Data).",
      "Enter value and pick From / To units.",
      "Read the instant converted result.",
    ],
    keywords: ["unit converter", "cent to square feet converter", "acre to sq ft"],
  },
  {
    slug: "currency-converter",
    name: "Currency Converter",
    category: "converters",
    shortDesc: "Convert INR, USD, EUR, GBP, AED, SGD, and more locally with editable exchange rates.",
    engine: "Local Rate Converter",
    limit: "Offline-ready + custom rate override",
    quickFact: "Comes preloaded with reference FX rates for INR, USD, AED, GBP, EUR, SGD, AUD, CAD—plus you can edit the rate to match your exact bank/Wise quote.",
    whenToUse: [
      "Estimating international freelance invoices in USD/AED/GBP to INR.",
    ],
    whenNotToUse: [
      "Live forex trading execution—always confirm exact spot rates with your bank or Wise/PayPal.",
    ],
    howToUse: [
      "Enter the amount and select From / To currencies (e.g. USD → INR).",
      "Optionally adjust the exchange rate to match your bank's quote.",
      "View the converted amount immediately.",
    ],
    keywords: ["currency converter", "usd to inr converter", "aed to inr calculator"],
  },
  {
    slug: "tamil-font-converter",
    name: "Tamil Unicode ↔ Legacy Font Converter",
    category: "converters",
    shortDesc: "Convert between Tamil Unicode and Bamini / TSCII legacy encodings locally in your browser.",
    popular: true,
    acceptsFiles: "text",
    engine: "Local Tamil Character Mapper",
    limit: "Unicode ↔ Bamini & TSCII",
    quickFact: "Maps Tamil Unicode vowels, consonants, and uyirmei combinations to/from Bamini and TSCII encodings strictly offline.",
    whenToUse: [
      "Converting legacy DTP / Photoshop / PageMaker Bamini Tamil text into modern web-ready Tamil Unicode (or vice versa).",
    ],
    whenNotToUse: [
      "Non-standard proprietary fonts outside Bamini/TSCII layouts.",
    ],
    howToUse: [
      "Choose conversion direction (Bamini → Unicode, Unicode → Bamini, or TSCII ↔ Unicode).",
      "Paste your Tamil text.",
      "Copy the converted output.",
    ],
    keywords: ["tamil unicode to bamini converter", "bamini to unicode online", "tamil font converter"],
  },
  {
    slug: "time-zone-converter",
    name: "Time Zone Converter",
    category: "converters",
    shortDesc: "Convert meeting times across IST (India), GST (Dubai), EST/PST (USA), GMT/BST (UK), and SGT.",
    engine: "Browser Intl.DateTimeFormat",
    limit: "DST-aware automatically",
    quickFact: "Uses your browser's native IANA timezone database (`Intl.DateTimeFormat`) so Daylight Saving Time shifts are always accurate.",
    whenToUse: [
      "Scheduling client calls between Coimbatore (IST), Dubai (GST), London (UK), and New York/SF.",
    ],
    whenNotToUse: [
      "Historical pre-1970 timezone offsets.",
    ],
    howToUse: [
      "Pick a date and time in your source timezone.",
      "Select Target Timezone (or view the global city board).",
      "Copy the formatted meeting time.",
    ],
    keywords: ["time zone converter", "ist to est converter", "ist to dubai time"],
  },

  // ── POPULAR BONUS DEV/AI TOOLS (from Jellykit Most Popular) ───────────────
  {
    slug: "ai-token-counter",
    name: "AI Token Counter & Cost Estimator",
    category: "dev-seo",
    shortDesc: "Estimate LLM token counts and API costs for GPT, Claude, and Gemini prompts locally.",
    popular: true,
    acceptsFiles: "text",
    engine: "Local BPE-Heuristic Tokenizer",
    limit: "Instant · Zero prompt logging",
    quickFact: "Estimates token count (~4 chars / word-piece heuristic) and input/output API cost across major models without sending prompts anywhere.",
    whenToUse: [
      "Checking prompt length and API budget before running batch LLM workflows.",
    ],
    whenNotToUse: [
      "Exact billing reconciliation—always check your provider dashboard for exact token counts.",
    ],
    howToUse: [
      "Paste your prompt or system instructions.",
      "Select model tier to compare estimated input/output cost.",
      "Review words, characters, and estimated tokens.",
    ],
    keywords: ["ai token counter", "llm cost estimator", "gpt claude gemini token calculator"],
  },
  {
    slug: "jwt-decoder",
    name: "JWT Decoder",
    category: "dev-seo",
    shortDesc: "Inspect JSON Web Token (JWT) header, payload, and expiration timestamp locally.",
    acceptsFiles: "text",
    engine: "Local Base64Url Parser",
    limit: "Zero token transmission",
    quickFact: "Decodes JWT header and payload claims in browser RAM and checks `exp`/`iat` timestamps—never paste production JWTs into cloud tools.",
    whenToUse: [
      "Debugging Supabase, Firebase, Auth0, or custom OAuth JWT claims and expiry times.",
    ],
    whenNotToUse: [
      "Cryptographic signature verification without your server's public/secret key.",
    ],
    howToUse: [
      "Paste your `eyJ...` JWT string.",
      "Inspect the decoded Header, Payload JSON, and Expiry status.",
    ],
    keywords: ["jwt decoder", "decode jwt locally", "jwt token inspector"],
  },

  // ── 8. SEO KEYWORD PLANNER ────────────────────────────────────────────────
  {
    slug: "keyword-planner",
    name: "Keyword Planner",
    category: "dev-seo",
    popular: true,
    shortDesc:
      "Generate commercial, local SEO, long-tail, and AEO question keywords from any seed topic with CSV export.",
    engine: "Local SEO Intent & Combinator Engine",
    limit: "Unlimited keywords · CSV Export",
    quickFact:
      "Combines seed keywords, target cities, and audience modifiers into structured buyer, local, comparison, and AEO question clusters.",
    whenToUse: [
      "Planning blog articles, local service landing pages, or Google Ads keyword groups.",
      "Combining modifier × core service × city lists cleanly with 1-click CSV export.",
    ],
    whenNotToUse: [
      "Fetching live Google Ads monthly search volume bids (which require a paid Google Ads account).",
    ],
    howToUse: [
      "Enter your seed keyword, target city, and audience modifier.",
      "Filter by Commercial, Local SEO, AEO Question, or switch to Keyword Mixer mode.",
      "Select keywords and click Copy or Export CSV.",
    ],
    keywords: ["keyword planner", "seo keyword generator", "aeo questions", "local seo keywords", "keyword combinator"],
  },

  // ── 9. BUSINESS, E-COMMERCE & MARKETING SUITE ──────────────────────────────
  {
    slug: "invoice-generator",
    name: "Invoice Generator",
    category: "business-marketing",
    popular: true,
    shortDesc:
      "Create GST, CGST/SGST, VAT, and international PDF invoices with live A4 preview and WhatsApp summary copy.",
    engine: "Client A4 Print & Tax Engine",
    limit: "Unlimited invoices · 0 watermarks",
    quickFact:
      "Calculates item-level GST/tax, discounts, and currency formatting locally and prints crisp A4 PDFs straight from your browser.",
    whenToUse: [
      "Sending instant GST or international client invoices as a freelancer, agency, or SME.",
      "Copying clean invoice totals directly into WhatsApp or email follow-ups.",
    ],
    whenNotToUse: [
      "Automated GSTN e-Invoicing IRN generation for enterprises above mandatory turnover thresholds.",
    ],
    howToUse: [
      "Fill in your business details, client info, currency (INR/USD/AED/GBP/EUR), and line items.",
      "Click Print / Save PDF to export an A4 PDF or copy the WhatsApp summary.",
    ],
    keywords: ["invoice generator", "free gst invoice", "pdf invoice maker", "freelancer invoice india"],
  },
  {
    slug: "widget-builder",
    name: "Website Widget Copy & Embed (Powered by VelzX)",
    category: "business-marketing",
    popular: true,
    shortDesc:
      "Customize WhatsApp chat buttons, promo announcement bars, review badges & callback popups — copy & paste onto any website.",
    engine: "Zero-Dependency HTML/JS Generator",
    limit: "Works on WordPress, Shopify, Webflow & HTML",
    quickFact:
      "Generates lightweight, self-contained HTML+CSS+JS embed snippets with Powered by VelzX branding that work on any website in 10 seconds.",
    whenToUse: [
      "Adding a floating WhatsApp chat widget, promo top bar, 4.9★ trust badge, or callback popup without heavy WordPress plugins.",
      "Previewing widget colors and placement live before pasting into your footer.",
    ],
    whenNotToUse: [
      "Multi-agent enterprise helpdesk ticketing that requires backend database routing.",
    ],
    howToUse: [
      "Choose a widget style (WhatsApp, Promo Bar, Review Badge, or Callback Popup).",
      "Customize brand name, colors, phone number, and text in the live preview.",
      "Click Copy Code and paste before </body> on your website.",
    ],
    keywords: ["website widget generator", "whatsapp chat widget html", "powered by velzx widget", "copy paste website widget"],
  },
  {
    slug: "review-collector",
    name: "Review Collector",
    category: "business-marketing",
    popular: true,
    shortDesc:
      "Build Google Place ID review links, test an interactive 5-star smart feedback gate, and copy WhatsApp/Email review invites.",
    engine: "Local Review Link & Template Engine",
    limit: "Unlimited templates & embed cards",
    quickFact:
      "Routes 4–5★ customers straight to your Google Review form while capturing 1–3★ issues privately for your support team.",
    whenToUse: [
      "Asking happy clients for 5-star Google reviews via WhatsApp, SMS, or Email.",
      "Embedding a clean Google Review call-to-action card on your thank-you page.",
    ],
    whenNotToUse: [
      "Violating platform rules by gating or incentivizing fake reviews — always welcome honest feedback.",
    ],
    howToUse: [
      "Enter your Business Name and Google Place ID (or direct g.page review URL).",
      "Test the 1–5 star interactive preview and copy your WhatsApp/Email invite or HTML card.",
    ],
    keywords: ["review collector", "google review link generator", "5 star review whatsapp template", "review widget"],
  },
  {
    slug: "social-generator",
    name: "Insta, YT, X & TikTok — Name, Description & Hashtag Generator",
    category: "business-marketing",
    popular: true,
    shortDesc:
      "Generate brandable handles, SEO bios, YouTube descriptions, viral hooks, captions, and hashtag sets for IG, YT, X & TikTok.",
    engine: "Platform Character & Hook Engine",
    limit: "4 platforms · Live char counters",
    quickFact:
      "Enforces platform character limits (X 280, IG Bio 150, TikTok Bio 80, YT 5000) while tailoring hooks and hashtag sets per channel.",
    whenToUse: [
      "Launching a new Instagram, YouTube, X, or TikTok channel and picking clean handles + SEO bios.",
      "Writing scroll-stopping hooks, structured captions, and niche hashtag clusters fast.",
    ],
    whenNotToUse: [
      "Automated auto-posting to social APIs.",
    ],
    howToUse: [
      "Select Instagram, YouTube, X (Twitter), or TikTok.",
      "Enter your brand/topic, niche, audience, and keywords, then copy names, bios, hooks, and hashtags.",
    ],
    keywords: ["instagram bio generator", "youtube description generator", "hashtag generator", "tiktok caption generator", "x twitter post generator"],
  },
  {
    slug: "marketplace-listing-helper",
    name: "Amazon, Flipkart & Meesho — Product Listing Helper",
    category: "business-marketing",
    popular: true,
    shortDesc:
      "Create marketplace-compliant SEO titles, 5 benefit bullets, HTML descriptions, 250-byte backend tags & net profit calculations.",
    engine: "Catalog SEO & Seller Margin Engine",
    limit: "250-byte Amazon term gauge · Profit calculator",
    quickFact:
      "Deduplicates your backend keywords automatically under Amazon's strict 250-byte limit and computes exact net profit after commission, shipping & GST.",
    whenToUse: [
      "Publishing or optimizing product catalogs on Amazon India, Flipkart Seller Hub, or Meesho Supplier Panel.",
      "Checking net profit margin and cost ROI before setting discounts.",
    ],
    whenNotToUse: [
      "Trademarked brand registry enforcement or live Seller Central inventory sync.",
    ],
    howToUse: [
      "Select Amazon, Flipkart, or Meesho and enter brand, material, specs, features, and keywords.",
      "Copy the SEO title, 5 bullet points, HTML description, and <250B backend search terms.",
      "Enter selling price, product cost, referral fee, and shipping to verify net profit.",
    ],
    keywords: ["amazon listing helper", "flipkart product title generator", "meesho seller helper", "amazon backend search terms 250 bytes", "ecommerce profit calculator"],
  },
  {
    slug: "meta-ads-helper",
    name: "Meta Ads Helper",
    category: "business-marketing",
    popular: true,
    shortDesc:
      "Write PAS & direct-offer Facebook/Instagram ad copy, preview live mobile feed mockups, plan targeting & forecast ROAS.",
    engine: "Meta Creative & ROAS Forecaster",
    limit: "3 ad frameworks · Break-even ROAS check",
    quickFact:
      "Checks Meta's 40-character headline sweet spot, renders a live Sponsored Mobile Feed mockup, and calculates break-even ROAS before you launch.",
    whenToUse: [
      "Drafting Facebook & Instagram ad variations across TOF, MOF, and BOF funnel stages.",
      "Estimating monthly clicks, CPA, and return on ad spend from your daily budget.",
    ],
    whenNotToUse: [
      "Managing live Meta Ads Manager pixel events or billing.",
    ],
    howToUse: [
      "Enter your brand, offer, audience pain point, and incentive.",
      "Switch between V1/V2/V3 copy frameworks, inspect the Mobile Feed preview, and test your ROAS forecast.",
    ],
    keywords: ["meta ads helper", "facebook ad copy generator", "instagram ad mockup", "roas calculator", "meta targeting ideas"],
  },

  // ── 10. GOVT TOOLS (INDIA) ────────────────────────────────────────────────
  {
    slug: "govt-tools",
    name: "Govt Tools — PF, Aadhaar, PAN & Schemes Status",
    category: "govt",
    popular: true,
    shortDesc:
      "Direct links to official EPFO PF, UIDAI Aadhaar, PAN & Govt Schemes status portals plus offline EPF corpus & format validators.",
    engine: "Official .gov.in Hub & Verhoeff Validator",
    limit: "Zero PII stored · 100% private offline checks",
    quickFact:
      "Runs Aadhaar 12-digit Verhoeff checksums and PAN structure checks locally in browser RAM without sending digits anywhere, and links only to authentic .gov.in portals.",
    whenToUse: [
      "Opening official EPFO PF passbook, myAadhaar update status, Income Tax PAN-Aadhaar link, or JanSamarth/Udyam portals safely.",
      "Calculating your tax-free EPF retirement corpus or catching typos in Aadhaar/PAN numbers offline.",
    ],
    whenNotToUse: [
      "Submitting official KYC forms on third-party sites — always complete KYC on official .gov.in portals opened via the verified links.",
    ],
    howToUse: [
      "Filter by PF / EPFO, Aadhaar, PAN Card, or Govt Schemes to open the official .gov.in status page.",
      "Use the EPF Retirement Calculator or Private Offline Aadhaar/PAN Validators right below.",
    ],
    keywords: ["pf balance check", "epfo passbook status", "aadhaar status check", "pan aadhaar link status", "govt schemes status india", "epf calculator"],
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS_CATALOG.find((t) => t.slug === slug);
}

export function getCategoryById(id: ToolCategoryId): ToolCategory | undefined {
  return TOOL_CATEGORIES.find((c) => c.id === id);
}

export function getToolsByCategory(id: ToolCategoryId): ToolDefinition[] {
  return TOOLS_CATALOG.filter((t) => t.category === id);
}

export function getPopularTools(): ToolDefinition[] {
  return TOOLS_CATALOG.filter((t) => t.popular);
}

export function getRelatedTools(tool: ToolDefinition, limit = 4): ToolDefinition[] {
  const sameCategory = TOOLS_CATALOG.filter(
    (t) => t.category === tool.category && t.slug !== tool.slug
  );
  const others = TOOLS_CATALOG.filter(
    (t) => t.category !== tool.category && t.popular
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function getToolComparison(tool: ToolDefinition): ToolComparisonRow[] {
  if (tool.comparison) return tool.comparison;
  return [
    {
      feature: "Privacy & Data Upload",
      local: "100% local in browser RAM (0 bytes uploaded)",
      cloud: "Files/inputs uploaded to third-party servers",
    },
    {
      feature: "Cost & Limits",
      local: "Free forever · No daily caps or watermarks",
      cloud: "Freemium paywalls, file caps, or watermarks",
    },
    {
      feature: "Sign-Up & Ads",
      local: "Zero login · Zero banner ads",
      cloud: "Account prompts, popups, and ad trackers",
    },
    {
      feature: "Speed & Offline Use",
      local: "Instant execution · Works offline after load",
      cloud: "Depends on upload bandwidth & server queue",
    },
  ];
}

export function getToolFaqs(tool: ToolDefinition): ToolFaq[] {
  if (tool.faqs) return tool.faqs;
  return [
    {
      question: `Is ${tool.name} completely free to use?`,
      answer: `Yes. ${tool.name} on VelzX is 100% free with no login, no watermarks, and no daily usage limits.`,
    },
    {
      question: `Are my files or inputs uploaded when using ${tool.name}?`,
      answer: `No. ${tool.name} runs strictly in your browser using ${tool.engine}. Zero bytes are sent to any server.`,
    },
    {
      question: `Does ${tool.name} work on mobile (iPhone & Android)?`,
      answer: `Yes. All tools are responsive and run smoothly on Chrome, Safari, Firefox, and Edge across desktop and mobile devices.`,
    },
    {
      question: `Can I use ${tool.name} without an internet connection?`,
      answer: `Once the page has loaded in your browser, all calculations and file processing run locally without requiring server round-trips.`,
    },
  ];
}
