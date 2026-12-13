import { useState, useMemo } from "react";
import {
  Landmark,
  ExternalLink,
  ShieldCheck,
  Calculator,
  CheckCircle2,
  AlertCircle,
  Search,
  Lock,
} from "lucide-react";

type GovtTab = "all" | "pf" | "aadhaar" | "pan" | "schemes";

// Official UIDAI Verhoeff Checksum Tables for 100% private client-side Aadhaar syntax check
const D_TABLE = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const P_TABLE = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

function validateVerhoeff(numStr: string): boolean {
  const clean = numStr.replace(/\s|-/g, "");
  if (!/^[2-9][0-9]{11}$/.test(clean)) return false;
  let c = 0;
  const digits = clean.split("").reverse().map(Number);
  for (let i = 0; i < digits.length; i++) {
    c = D_TABLE[c]![P_TABLE[i % 8]![digits[i]!]!]!;
  }
  return c === 0;
}

const PAN_ENTITY_TYPES: Record<string, string> = {
  P: "Individual / Person",
  C: "Company",
  H: "Hindu Undivided Family (HUF)",
  F: "Partnership Firm / LLP",
  A: "Association of Persons (AOP)",
  T: "Trust",
  B: "Body of Individuals (BOI)",
  L: "Local Authority",
  J: "Artificial Juridical Person",
  G: "Government Agency",
};

const OFFICIAL_PORTALS = [
  {
    category: "pf" as const,
    title: "EPFO Member Passbook & PF Balance",
    desc: "Check live EPF balance, employee/employer contributions, and download PF passbook using UAN.",
    url: "https://passbook.epfindia.gov.in/MemberPassBook/login",
    badge: "EPFO Official",
    steps: "Enter UAN + Password + Captcha ➔ View Member ID Passbook",
  },
  {
    category: "pf" as const,
    title: "EPFO UAN Portal & Claim Status",
    desc: "Activate UAN, track PF withdrawal/transfer claims, update KYC, and download UAN card.",
    url: "https://unifiedportal-mem.epfindia.gov.in/memberinterface/",
    badge: "UAN & Claims",
    steps: "Sign in with UAN ➔ Online Services ➔ Track Claim Status",
  },
  {
    category: "aadhaar" as const,
    title: "myAadhaar — Check Enrolment & Update Status",
    desc: "Track Aadhaar PVC card order, address update request (SRN/URN), or download e-Aadhaar.",
    url: "https://myaadhaar.uidai.gov.in/CheckAadhaarStatus",
    badge: "UIDAI Official",
    steps: "Enter 14/28-digit Enrolment ID or SRN + Captcha ➔ Submit",
  },
  {
    category: "aadhaar" as const,
    title: "UIDAI Verify Aadhaar & Mobile Link Check",
    desc: "Check if your Aadhaar is active and verify which mobile number/email is linked to Aadhaar.",
    url: "https://myaadhaar.uidai.gov.in/verifyAadhaar",
    badge: "UIDAI Verify",
    steps: "Enter 12-digit Aadhaar Number ➔ Check validity & masked mobile",
  },
  {
    category: "pan" as const,
    title: "Income Tax — Link Aadhaar Status & Verify PAN",
    desc: "Check PAN-Aadhaar link status or verify whether a PAN is active under Income Tax e-Filing.",
    url: "https://eportal.incometax.gov.in/iec/foservices/#/pre-login/link-aadhaar-status",
    badge: "Income Tax",
    steps: "Enter 10-char PAN + 12-digit Aadhaar ➔ View Link Status",
  },
  {
    category: "pan" as const,
    title: "Protean (NSDL) / UTIITSL PAN Card Track",
    desc: "Track new PAN application or reprint dispatch status using your 15-digit Acknowledgement Number.",
    url: "https://tin.tin.nsdl.com/pantan/StatusTrack.html",
    badge: "NSDL Track",
    steps: "Select PAN-New/Change Request ➔ Enter 15-digit Ack Number",
  },
  {
    category: "schemes" as const,
    title: "JanSamarth — National Portal for Govt Credit Schemes",
    desc: "Check eligibility & apply online for 15+ central schemes: Mudra Loan, PMEGP, Education & Agri loans.",
    url: "https://www.jansamarth.in/",
    badge: "15+ Schemes",
    steps: "Check Eligibility ➔ Select Loan/Subsidy Scheme ➔ Track Application",
  },
  {
    category: "schemes" as const,
    title: "myScheme — Central & State Welfare Finder",
    desc: "Official Government of India single platform to discover schemes by age, state, income & occupation.",
    url: "https://www.myscheme.gov.in/",
    badge: "myScheme.gov.in",
    steps: "Enter profile filters ➔ View eligible scholarships, subsidies & pensions",
  },
  {
    category: "schemes" as const,
    title: "Udyam Registration (MSME Certificate & Status)",
    desc: "Free official MSME registration & verification portal for Indian freelancers, startups & small businesses.",
    url: "https://udyamregistration.gov.in/",
    badge: "MSME / Business",
    steps: "Verify Udyam Registration Number or register free with Aadhaar",
  },
  {
    category: "schemes" as const,
    title: "PM-KISAN Beneficiary Status",
    desc: "Check PM-KISAN installment payment status and eKYC completion via registration number.",
    url: "https://pmkisan.gov.in/",
    badge: "Agriculture",
    steps: "Farmers Corner ➔ Know Your Status ➔ Enter Registration No.",
  },
];

export function GovtToolsHub() {
  const [activeTab, setActiveTab] = useState<GovtTab>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // 1. EPF Corpus Calculator
  const [basicSalary, setBasicSalary] = useState(35000);
  const [currentAge, setCurrentAge] = useState(26);
  const [retireAge, setRetireAge] = useState(58);
  const [currentPfBalance, setCurrentPfBalance] = useState(120000);
  const [epfRate, setEpfRate] = useState(8.25);

  // 2. Private Offline Aadhaar Validator
  const [aadhaarInput, setAadhaarInput] = useState("");

  // 3. Private Offline PAN Analyzer
  const [panInput, setPanInput] = useState("");

  const epfProjection = useMemo(() => {
    const years = Math.max(1, retireAge - currentAge);
    const months = years * 12;
    const empMonthly = basicSalary * 0.12;
    // Employer puts 3.67% to EPF and 8.33% (capped at ₹15k wage = ₹1,250) to EPS
    const epsMonthly = Math.min(basicSalary, 15000) * 0.0833;
    const erEpfMonthly = Math.max(0, basicSalary * 0.12 - epsMonthly);
    const totalMonthlyEpf = empMonthly + erEpfMonthly;
    const monthlyRate = epfRate / 100 / 12;

    let balance = currentPfBalance;
    for (let m = 0; m < months; m++) {
      balance = (balance + totalMonthlyEpf) * (1 + monthlyRate);
    }

    const totalInvested = currentPfBalance + totalMonthlyEpf * months;
    const totalInterest = Math.max(0, balance - totalInvested);

    return {
      empMonthly,
      erEpfMonthly,
      epsMonthly,
      totalMonthlyEpf,
      projectedCorpus: balance,
      totalInvested,
      totalInterest,
      years,
    };
  }, [basicSalary, currentAge, retireAge, currentPfBalance, epfRate]);

  const aadhaarStatus = useMemo(() => {
    const clean = aadhaarInput.replace(/\s|-/g, "");
    if (!clean) return null;
    if (!/^\d{12}$/.test(clean)) {
      return { valid: false, message: "Enter exact 12 digits (cannot start with 0 or 1)." };
    }
    const ok = validateVerhoeff(clean);
    return ok
      ? { valid: true, message: "Valid 12-digit Aadhaar checksum (UIDAI Verhoeff verified locally)." }
      : { valid: false, message: "Invalid Aadhaar checksum — double-check for a typo in digits." };
  }, [aadhaarInput]);

  const panStatus = useMemo(() => {
    const clean = panInput.trim().toUpperCase();
    if (!clean) return null;
    const match = /^[A-Z]{3}([PCHFATBLJG])[A-Z][0-9]{4}[A-Z]$/.exec(clean);
    if (!match) {
      return {
        valid: false,
        message: "Invalid PAN structure. Expected 10 chars like ABCDE1234F.",
      };
    }
    const code = match[1]!;
    return {
      valid: true,
      entity: PAN_ENTITY_TYPES[code] || "Valid Entity",
      message: `Valid PAN Structure — Category (${code}): ${PAN_ENTITY_TYPES[code] || "Registered"}`,
    };
  }, [panInput]);

  const filteredPortals = useMemo(() => {
    return OFFICIAL_PORTALS.filter((p) => {
      const catOk = activeTab === "all" || p.category === activeTab;
      const q = searchQuery.trim().toLowerCase();
      const qOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        p.badge.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [activeTab, searchQuery]);

  const inputCls =
    "w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none";

  return (
    <div className="space-y-8">
      {/* Security Disclaimer Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs">
        <div className="flex items-start gap-2.5">
          <Lock className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <p className="text-foreground leading-relaxed">
            <strong>100% Privacy Guarantee:</strong> Offline validators &amp; calculators run strictly inside your browser — we never store or transmit your Aadhaar, PAN, or salary data. Official status links open authentic <strong>.gov.in</strong> portals directly.
          </p>
        </div>
      </div>

      {/* Category Filter + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: "All Govt Services" },
            { id: "pf", label: "PF / EPFO" },
            { id: "aadhaar", label: "Aadhaar" },
            { id: "pan", label: "PAN Card" },
            { id: "schemes", label: "Govt Schemes" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as GovtTab)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground border border-gold shadow-sm"
                  : "border border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-2.5" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search PF, PVC, PAN, Udyam, PM Kisan..."
            className={`${inputCls} pl-8`}
          />
        </div>
      </div>

      {/* Official Portals Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {filteredPortals.map((portal) => (
          <a
            key={portal.title}
            href={portal.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-2.5 py-0.5 text-[10px] font-bold text-gold">
                  <Landmark className="h-3 w-3" />
                  {portal.badge}
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-gold transition-colors" />
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground group-hover:text-gold transition-colors">
                {portal.title}
              </h3>
              <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">{portal.desc}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-border/60 text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
              How to check: {portal.steps}
            </div>
          </a>
        ))}
      </div>

      {/* Interactive Offline Tools Section */}
      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] items-start pt-4 border-t border-border">
        {/* EPF / PF Corpus Calculator */}
        <div className="rounded-2xl border border-border bg-card p-6 space-y-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
              <Calculator className="h-5 w-5 text-gold" />
              EPF / PF Retirement Corpus Calculator
            </h2>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
              FY Interest {epfRate}%
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">
                Monthly Basic + DA (₹)
              </label>
              <input
                type="number"
                value={basicSalary}
                onChange={(e) => setBasicSalary(Number(e.target.value) || 0)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">
                Current PF Balance (₹)
              </label>
              <input
                type="number"
                value={currentPfBalance}
                onChange={(e) => setCurrentPfBalance(Number(e.target.value) || 0)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">
                Interest Rate (% p.a.)
              </label>
              <input
                type="number"
                step="0.05"
                value={epfRate}
                onChange={(e) => setEpfRate(Number(e.target.value) || 0)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">
                Current Age
              </label>
              <input
                type="number"
                value={currentAge}
                onChange={(e) => setCurrentAge(Number(e.target.value) || 18)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">
                Retirement Age
              </label>
              <input
                type="number"
                value={retireAge}
                onChange={(e) => setRetireAge(Number(e.target.value) || 58)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 rounded-xl border border-gold/30 bg-gold/5 p-4 text-center">
            <div>
              <p className="text-[10px] uppercase text-muted-foreground">Monthly EPF Deposit</p>
              <p className="text-base font-extrabold text-foreground">
                ₹{Math.round(epfProjection.totalMonthlyEpf).toLocaleString("en-IN")}
              </p>
              <p className="text-[10px] text-muted-foreground">
                You: ₹{Math.round(epfProjection.empMonthly)} + Co: ₹{Math.round(epfProjection.erEpfMonthly)}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-muted-foreground">Total Interest Earned</p>
              <p className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                ₹{Math.round(epfProjection.totalInterest).toLocaleString("en-IN")}
              </p>
              <p className="text-[10px] text-muted-foreground">Over {epfProjection.years} years</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-muted-foreground">Est. Retirement Corpus</p>
              <p className="text-lg font-extrabold text-gold">
                ₹{Math.round(epfProjection.projectedCorpus).toLocaleString("en-IN")}
              </p>
              <p className="text-[10px] text-muted-foreground">Tax-free EPF estimate</p>
            </div>
          </div>
        </div>

        {/* Offline Private Validators (Aadhaar Verhoeff + PAN Format) */}
        <div className="space-y-5">
          {/* Aadhaar Verhoeff Checker */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-3 shadow-sm">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-gold" />
              Private Offline Aadhaar Checksum Validator
            </h3>
            <input
              value={aadhaarInput}
              onChange={(e) => setAadhaarInput(e.target.value)}
              maxLength={14}
              placeholder="Enter 12-digit Aadhaar to check typo (e.g. 9999 4105 7010)"
              className={inputCls}
            />
            {aadhaarStatus && (
              <div
                className={`flex items-center gap-2 rounded-lg p-2.5 text-xs font-medium ${
                  aadhaarStatus.valid
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "bg-red-500/10 text-red-500"
                }`}
              >
                {aadhaarStatus.valid ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{aadhaarStatus.message}</span>
              </div>
            )}
          </div>

          {/* PAN Format & Entity Analyzer */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-3 shadow-sm">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-gold" />
              Private Offline PAN Format &amp; Entity Analyzer
            </h3>
            <input
              value={panInput}
              onChange={(e) => setPanInput(e.target.value.toUpperCase())}
              maxLength={10}
              placeholder="Enter 10-char PAN (e.g. ABCDE1234F)"
              className={`${inputCls} uppercase font-mono`}
            />
            {panStatus && (
              <div
                className={`flex items-center gap-2 rounded-lg p-2.5 text-xs font-medium ${
                  panStatus.valid
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "bg-red-500/10 text-red-500"
                }`}
              >
                {panStatus.valid ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{panStatus.message}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
