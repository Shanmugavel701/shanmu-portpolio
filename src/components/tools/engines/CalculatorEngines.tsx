import { useState, useMemo } from "react";

const fmtINR = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? n : 0);

const fmtNum = (n: number, digits = 2) =>
  Number.isFinite(n) ? n.toLocaleString("en-IN", { maximumFractionDigits: digits }) : "0";

function Field({
  label,
  value,
  onChange,
  type = "number",
  min,
  max,
  step,
  suffix,
}: {
  label: string;
  value: string | number;
  onChange: (val: string) => void;
  type?: string;
  min?: number;
  max?: number;
  step?: number | string;
  suffix?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="relative flex items-center">
        <input
          type={type}
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none"
        />
        {suffix && (
          <span className="absolute right-3 text-xs font-medium text-muted-foreground">
            {suffix}
          </span>
        )}
      </div>
    </label>
  );
}

function StatBox({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        highlight
          ? "border-gold/50 bg-gold/10"
          : "border-border bg-background/70"
      }`}
    >
      <p className="text-[0.7rem] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p
        className={`mt-1 font-sans text-2xl font-semibold ${
          highlight ? "text-primary" : "text-foreground"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

// ── 1. EMI Calculator ───────────────────────────────────────────────────────
export function EmiCalculator() {
  const [principal, setPrincipal] = useState(1000000);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(10);

  const res = useMemo(() => {
    const P = Math.max(0, principal);
    const r = Math.max(0, rate) / 12 / 100;
    const n = Math.max(1, Math.round(years * 12));
    if (r === 0) {
      const emi = P / n;
      return { emi, total: P, interest: 0 };
    }
    const pow = Math.pow(1 + r, n);
    const emi = (P * r * pow) / (pow - 1);
    const total = emi * n;
    return { emi, total, interest: total - P };
  }, [principal, rate, years]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Loan Amount (₹)" value={principal} min={1000} step={10000} onChange={(v) => setPrincipal(+v || 0)} />
        <Field label="Interest Rate (% p.a.)" value={rate} min={0.1} max={40} step={0.1} suffix="%" onChange={(v) => setRate(+v || 0)} />
        <Field label="Tenure (Years)" value={years} min={1} max={40} step={1} suffix="yrs" onChange={(v) => setYears(+v || 1)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatBox label="Monthly EMI" value={fmtINR(res.emi)} highlight />
        <StatBox label="Total Interest" value={fmtINR(res.interest)} />
        <StatBox label="Total Payable" value={fmtINR(res.total)} />
      </div>
    </div>
  );
}

// ── 2. GST Calculator ───────────────────────────────────────────────────────
export function GstCalculator() {
  const [amount, setAmount] = useState(10000);
  const [slab, setSlab] = useState(18);
  const [mode, setMode] = useState<"exclusive" | "inclusive">("exclusive");

  const res = useMemo(() => {
    const a = Math.max(0, amount);
    const r = slab / 100;
    if (mode === "exclusive") {
      const gst = a * r;
      return { net: a, gst, cgst: gst / 2, sgst: gst / 2, gross: a + gst };
    }
    const net = a / (1 + r);
    const gst = a - net;
    return { net, gst, cgst: gst / 2, sgst: gst / 2, gross: a };
  }, [amount, slab, mode]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {(["exclusive", "inclusive"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              mode === m
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-background text-foreground hover:border-gold"
            }`}
          >
            {m === "exclusive" ? "Add GST (Exclusive)" : "Remove GST (Inclusive)"}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Amount (₹)" value={amount} min={0} onChange={(v) => setAmount(+v || 0)} />
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">GST Slab</span>
          <div className="flex flex-wrap gap-2">
            {[5, 12, 18, 28].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSlab(s)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
                  slab === s
                    ? "bg-gold text-ink"
                    : "border border-border bg-background text-foreground"
                }`}
              >
                {s}%
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        <StatBox label="Net Amount" value={fmtINR(res.net)} />
        <StatBox label={`CGST (${slab / 2}%)`} value={fmtINR(res.cgst)} />
        <StatBox label={`SGST (${slab / 2}%)`} value={fmtINR(res.sgst)} />
        <StatBox label="Total (with GST)" value={fmtINR(res.gross)} highlight />
      </div>
    </div>
  );
}

// ── 3. SIP Calculator ───────────────────────────────────────────────────────
export function SipCalculator() {
  const [mode, setMode] = useState<"sip" | "lumpsum">("sip");
  const [amount, setAmount] = useState(10000);
  const [rate, setRate] = useState(12);
  const [years, setYears] = useState(10);

  const res = useMemo(() => {
    const P = Math.max(0, amount);
    const yrs = Math.max(1, years);
    if (mode === "lumpsum") {
      const total = P * Math.pow(1 + rate / 100, yrs);
      return { invested: P, returns: total - P, total };
    }
    const i = rate / 12 / 100;
    const n = yrs * 12;
    const total = i === 0 ? P * n : P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    const invested = P * n;
    return { invested, returns: total - invested, total };
  }, [mode, amount, rate, years]);

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {(["sip", "lumpsum"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold ${
              mode === m
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-background text-foreground"
            }`}
          >
            {m === "sip" ? "Monthly SIP" : "One-Time Lumpsum"}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label={mode === "sip" ? "Monthly Investment (₹)" : "Lumpsum Amount (₹)"} value={amount} min={500} step={500} onChange={(v) => setAmount(+v || 0)} />
        <Field label="Expected Return (% p.a.)" value={rate} min={1} max={35} step={0.5} suffix="%" onChange={(v) => setRate(+v || 0)} />
        <Field label="Duration (Years)" value={years} min={1} max={40} suffix="yrs" onChange={(v) => setYears(+v || 1)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatBox label="Total Invested" value={fmtINR(res.invested)} />
        <StatBox label="Est. Returns" value={fmtINR(res.returns)} />
        <StatBox label="Total Wealth" value={fmtINR(res.total)} highlight />
      </div>
    </div>
  );
}

// ── 4. Income Tax Calculator (India) ────────────────────────────────────────
function calcNewRegimeTax(gross: number) {
  const taxable = Math.max(0, gross - 75000);
  if (taxable <= 1200000) return 0; // 87A rebate up to 12L under new slabs
  const slabs: [number, number][] = [
    [400000, 0],
    [400000, 0.05],
    [400000, 0.1],
    [400000, 0.15],
    [400000, 0.2],
    [400000, 0.25],
    [Infinity, 0.3],
  ];
  let rem = taxable;
  let tax = 0;
  for (const [limit, pct] of slabs) {
    const chunk = Math.min(rem, limit);
    tax += chunk * pct;
    rem -= chunk;
    if (rem <= 0) break;
  }
  return tax * 1.04;
}

function calcOldRegimeTax(gross: number, deductions: number) {
  const taxable = Math.max(0, gross - 50000 - deductions);
  if (taxable <= 500000) return 0;
  let tax = 0;
  if (taxable > 250000) tax += Math.min(taxable - 250000, 250000) * 0.05;
  if (taxable > 500000) tax += Math.min(taxable - 500000, 500000) * 0.2;
  if (taxable > 1000000) tax += (taxable - 1000000) * 0.3;
  return tax * 1.04;
}

export function IncomeTaxCalculator() {
  const [income, setIncome] = useState(1400000);
  const [deductions, setDeductions] = useState(200000);

  const newTax = useMemo(() => calcNewRegimeTax(income), [income]);
  const oldTax = useMemo(() => calcOldRegimeTax(income, deductions), [income, deductions]);
  const better = newTax <= oldTax ? "New Regime" : "Old Regime";
  const savings = Math.abs(newTax - oldTax);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Gross Annual Income (₹)" value={income} min={0} step={25000} onChange={(v) => setIncome(+v || 0)} />
        <Field label="Old Regime Deductions (80C + 80D + HRA)" value={deductions} min={0} step={10000} onChange={(v) => setDeductions(+v || 0)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatBox label="New Regime Tax (incl. 4% cess)" value={fmtINR(newTax)} highlight={newTax <= oldTax} />
        <StatBox label="Old Regime Tax (incl. 4% cess)" value={fmtINR(oldTax)} highlight={oldTax < newTax} />
        <StatBox label={`Recommended: ${better}`} value={`Saves ${fmtINR(savings)}`} />
      </div>
    </div>
  );
}

// ── 5. Percentage Calculator ────────────────────────────────────────────────
export function PercentageCalculator() {
  const [p1, setP1] = useState(18);
  const [v1, setV1] = useState(2500);
  const [x2, setX2] = useState(45);
  const [y2, setY2] = useState(180);
  const [from, setFrom] = useState(1000);
  const [to, setTo] = useState(1250);

  const change = from === 0 ? 0 : ((to - from) / Math.abs(from)) * 100;

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-border bg-background/60 p-4 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-gold">1. What is X% of Y?</p>
        <div className="grid gap-3 sm:grid-cols-3 items-end">
          <Field label="Percentage (%)" value={p1} onChange={(v) => setP1(+v || 0)} />
          <Field label="Value" value={v1} onChange={(v) => setV1(+v || 0)} />
          <StatBox label="Result" value={fmtNum((p1 / 100) * v1)} highlight />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-background/60 p-4 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-gold">2. X is what % of Y?</p>
        <div className="grid gap-3 sm:grid-cols-3 items-end">
          <Field label="Part (X)" value={x2} onChange={(v) => setX2(+v || 0)} />
          <Field label="Total (Y)" value={y2} onChange={(v) => setY2(+v || 0)} />
          <StatBox label="Share" value={`${fmtNum(y2 === 0 ? 0 : (x2 / y2) * 100)}%`} highlight />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-background/60 p-4 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-gold">3. Percentage Change</p>
        <div className="grid gap-3 sm:grid-cols-3 items-end">
          <Field label="From" value={from} onChange={(v) => setFrom(+v || 0)} />
          <Field label="To" value={to} onChange={(v) => setTo(+v || 0)} />
          <StatBox label="Change" value={`${change >= 0 ? "+" : ""}${fmtNum(change)}%`} highlight />
        </div>
      </div>
    </div>
  );
}

// ── 6. Age Calculator ───────────────────────────────────────────────────────
export function AgeCalculator() {
  const [dob, setDob] = useState("1999-05-15");
  const [atDate, setAtDate] = useState(() => new Date().toISOString().slice(0, 10));

  const res = useMemo(() => {
    const start = new Date(dob);
    const end = new Date(atDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
      return null;
    }
    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonth = new Date(end.getFullYear(), end.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const totalDays = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    const nextBday = new Date(end.getFullYear(), start.getMonth(), start.getDate());
    if (nextBday < end) nextBday.setFullYear(end.getFullYear() + 1);
    const daysToBday = Math.ceil((nextBday.getTime() - end.getTime()) / (1000 * 60 * 60 * 24));

    return { years, months, days, totalDays, daysToBday };
  }, [dob, atDate]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date of Birth" type="date" value={dob} onChange={setDob} />
        <Field label="Age at Date" type="date" value={atDate} onChange={setAtDate} />
      </div>
      {res ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatBox label="Exact Age" value={`${res.years}y ${res.months}m ${res.days}d`} highlight />
          <StatBox label="Total Days Lived" value={res.totalDays.toLocaleString("en-IN")} />
          <StatBox label="Next Birthday In" value={`${res.daysToBday} days`} />
        </div>
      ) : (
        <p className="text-sm text-destructive">Please select a Date of Birth earlier than the target date.</p>
      )}
    </div>
  );
}

// ── 7. BMI Calculator ───────────────────────────────────────────────────────
export function BmiCalculator() {
  const [cm, setCm] = useState(172);
  const [kg, setKg] = useState(68);

  const res = useMemo(() => {
    const m = Math.max(0.5, cm / 100);
    const bmi = kg / (m * m);
    let category = "Normal";
    if (bmi < 18.5) category = "Underweight";
    else if (bmi < 25) category = "Normal";
    else if (bmi < 30) category = "Overweight";
    else category = "Obese";
    const minKg = 18.5 * m * m;
    const maxKg = 24.9 * m * m;
    return { bmi, category, minKg, maxKg };
  }, [cm, kg]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Height (cm)" value={cm} min={50} max={250} suffix="cm" onChange={(v) => setCm(+v || 100)} />
        <Field label="Weight (kg)" value={kg} min={10} max={300} suffix="kg" onChange={(v) => setKg(+v || 50)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatBox label="Your BMI" value={fmtNum(res.bmi, 1)} highlight />
        <StatBox label="Category" value={res.category} />
        <StatBox label="Healthy Weight Range" value={`${fmtNum(res.minKg, 0)}–${fmtNum(res.maxKg, 0)} kg`} />
      </div>
    </div>
  );
}

// ── 8. Compound Interest Calculator ─────────────────────────────────────────
export function CompoundInterestCalculator() {
  const [principal, setPrincipal] = useState(100000);
  const [rate, setRate] = useState(10);
  const [years, setYears] = useState(5);
  const [freq, setFreq] = useState(4);

  const res = useMemo(() => {
    const total = principal * Math.pow(1 + rate / 100 / freq, freq * years);
    return { total, interest: total - principal };
  }, [principal, rate, years, freq]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Principal (₹)" value={principal} min={0} onChange={(v) => setPrincipal(+v || 0)} />
        <Field label="Rate (% p.a.)" value={rate} min={0} step={0.25} onChange={(v) => setRate(+v || 0)} />
        <Field label="Time (Years)" value={years} min={1} onChange={(v) => setYears(+v || 1)} />
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">Compounding</span>
          <select
            value={freq}
            onChange={(e) => setFreq(+e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground"
          >
            <option value={1}>Yearly</option>
            <option value={2}>Half-Yearly</option>
            <option value={4}>Quarterly</option>
            <option value={12}>Monthly</option>
          </select>
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatBox label="Principal" value={fmtINR(principal)} />
        <StatBox label="Compound Interest" value={fmtINR(res.interest)} />
        <StatBox label="Maturity Amount" value={fmtINR(res.total)} highlight />
      </div>
    </div>
  );
}

// ── 9. Salary / In-Hand Calculator ──────────────────────────────────────────
export function SalaryCalculator() {
  const [ctc, setCtc] = useState(1200000);
  const [basicPct, setBasicPct] = useState(40);
  const [pfRate, setPfRate] = useState(12);
  const [profTax, setProfTax] = useState(200);

  const res = useMemo(() => {
    const basicAnnual = ctc * (basicPct / 100);
    const empPfAnnual = basicAnnual * (pfRate / 100);
    const employerPfAnnual = empPfAnnual;
    const grossAnnual = Math.max(0, ctc - employerPfAnnual);
    const annualTax = calcNewRegimeTax(grossAnnual);
    const annualPt = profTax * 12;
    const netAnnual = Math.max(0, grossAnnual - empPfAnnual - annualTax - annualPt);
    return {
      monthlyInHand: netAnnual / 12,
      monthlyPf: empPfAnnual / 12,
      monthlyTax: annualTax / 12,
    };
  }, [ctc, basicPct, pfRate, profTax]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Annual CTC (₹)" value={ctc} min={100000} step={50000} onChange={(v) => setCtc(+v || 0)} />
        <Field label="Basic (% of CTC)" value={basicPct} min={20} max={70} suffix="%" onChange={(v) => setBasicPct(+v || 40)} />
        <Field label="PF Rate (%)" value={pfRate} min={0} max={24} suffix="%" onChange={(v) => setPfRate(+v || 0)} />
        <Field label="Prof. Tax / mo (₹)" value={profTax} min={0} onChange={(v) => setProfTax(+v || 0)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatBox label="Monthly In-Hand" value={fmtINR(res.monthlyInHand)} highlight />
        <StatBox label="Monthly Employee PF" value={fmtINR(res.monthlyPf)} />
        <StatBox label="Est. Monthly TDS" value={fmtINR(res.monthlyTax)} />
      </div>
    </div>
  );
}

// ── 10. FD / RD Calculator ──────────────────────────────────────────────────
export function FdRdCalculator() {
  const [type, setType] = useState<"fd" | "rd">("fd");
  const [amount, setAmount] = useState(100000);
  const [rate, setRate] = useState(7.2);
  const [months, setMonths] = useState(24);

  const res = useMemo(() => {
    const yrs = months / 12;
    if (type === "fd") {
      const total = amount * Math.pow(1 + rate / 100 / 4, 4 * yrs);
      return { invested: amount, interest: total - amount, total };
    }
    const i = rate / 400;
    let total = 0;
    for (let m = 0; m < months; m++) {
      const quarters = (months - m) / 3;
      total += amount * Math.pow(1 + i, quarters);
    }
    const invested = amount * months;
    return { invested, interest: total - invested, total };
  }, [type, amount, rate, months]);

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {(["fd", "rd"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setType(t);
              setAmount(t === "fd" ? 100000 : 5000);
            }}
            className={`rounded-lg px-4 py-2 text-xs font-semibold ${
              type === t
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-background text-foreground"
            }`}
          >
            {t === "fd" ? "Fixed Deposit (FD)" : "Recurring Deposit (RD)"}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label={type === "fd" ? "Deposit Amount (₹)" : "Monthly Deposit (₹)"} value={amount} min={500} onChange={(v) => setAmount(+v || 0)} />
        <Field label="Interest Rate (% p.a.)" value={rate} min={1} max={15} step={0.1} suffix="%" onChange={(v) => setRate(+v || 0)} />
        <Field label="Tenure (Months)" value={months} min={3} max={120} suffix="mo" onChange={(v) => setMonths(+v || 3)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatBox label="Total Invested" value={fmtINR(res.invested)} />
        <StatBox label="Interest Earned" value={fmtINR(res.interest)} />
        <StatBox label="Maturity Value" value={fmtINR(res.total)} highlight />
      </div>
    </div>
  );
}

// ── 11. Date Difference Calculator ──────────────────────────────────────────
export function DateDifferenceCalculator() {
  const [start, setStart] = useState(() => new Date().toISOString().slice(0, 10));
  const [end, setEnd] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  });

  const res = useMemo(() => {
    const d1 = new Date(start);
    const d2 = new Date(end);
    if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return null;
    const [a, b] = d1 <= d2 ? [d1, d2] : [d2, d1];
    const totalDays = Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
    let weekdays = 0;
    const cur = new Date(a);
    while (cur < b) {
      const day = cur.getDay();
      if (day !== 0 && day !== 6) weekdays++;
      cur.setDate(cur.getDate() + 1);
    }
    return { totalDays, weeks: (totalDays / 7).toFixed(1), weekdays };
  }, [start, end]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Start Date" type="date" value={start} onChange={setStart} />
        <Field label="End Date" type="date" value={end} onChange={setEnd} />
      </div>
      {res && (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatBox label="Total Calendar Days" value={`${res.totalDays} days`} highlight />
          <StatBox label="Total Weeks" value={`${res.weeks} weeks`} />
          <StatBox label="Working Weekdays (Mon–Fri)" value={`${res.weekdays} days`} />
        </div>
      )}
    </div>
  );
}

// ── 12. Discount Calculator ─────────────────────────────────────────────────
export function DiscountCalculator() {
  const [price, setPrice] = useState(2999);
  const [disc1, setDisc1] = useState(25);
  const [disc2, setDisc2] = useState(10);

  const after1 = price * (1 - disc1 / 100);
  const finalPrice = after1 * (1 - disc2 / 100);
  const saved = price - finalPrice;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Original Price (₹)" value={price} min={0} onChange={(v) => setPrice(+v || 0)} />
        <Field label="Discount (%)" value={disc1} min={0} max={100} suffix="%" onChange={(v) => setDisc1(+v || 0)} />
        <Field label="Extra Coupon (%)" value={disc2} min={0} max={100} suffix="%" onChange={(v) => setDisc2(+v || 0)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatBox label="Final Price" value={fmtINR(finalPrice)} highlight />
        <StatBox label="Total You Save" value={fmtINR(saved)} />
        <StatBox label="Effective Discount" value={`${price > 0 ? fmtNum((saved / price) * 100, 1) : 0}%`} />
      </div>
    </div>
  );
}
