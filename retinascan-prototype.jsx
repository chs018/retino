import React, { useState } from "react";
import {
  ArrowRight,
  ChevronRight,
  Check,
  AlertTriangle,
  Download,
  RotateCcw,
  Database,
  Cpu,
  Activity,
  ShieldCheck,
  FileText,
  Upload as UploadIcon,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

const heroStats = [
  { value: "96.0%", label: "2-class detection accuracy" },
  { value: "82.1%", label: "5-class severity grading" },
  { value: "5,462", label: "fundus images evaluated" },
];

const processSteps = [
  {
    n: "01",
    title: "Capture",
    desc: "A 45° macula-centered fundus photograph is captured with a standard retinal camera.",
  },
  {
    n: "02",
    title: "Feature extraction",
    desc: "Frozen ShuffleNet and ResNet-18 backbones pool average features into one concatenated vector.",
  },
  {
    n: "03",
    title: "Joint optimization",
    desc: "Adaptive Differential Evolution tunes feature weights and classifier parameters together.",
  },
  {
    n: "04",
    title: "Classification",
    desc: "An ECOC-SVM ensemble maps the optimized feature vector to a 0–4 severity grade.",
  },
];

const severityLevels = [
  { grade: 0, label: "No DR", color: "var(--sev-0)" },
  { grade: 1, label: "Mild NPDR", color: "var(--sev-1)" },
  { grade: 2, label: "Moderate NPDR", color: "var(--sev-2)" },
  { grade: 3, label: "Severe NPDR", color: "var(--sev-3)" },
  { grade: 4, label: "Proliferative DR", color: "var(--sev-4)" },
];

const datasets = [
  {
    name: "APTOS 2019",
    count: "3,662",
    classes: "5 severity classes",
    desc: "Single-field fundus photographs labelled by clinical severity grade.",
  },
  {
    name: "EyePACS + Messidor-2",
    count: "1,800",
    classes: "3 balanced classes",
    desc: "Merged and balanced benchmark used for cross-dataset validation.",
  },
];

const confidenceBreakdown = [
  { grade: 0, label: "No DR", pct: 4 },
  { grade: 1, label: "Mild", pct: 9 },
  { grade: 2, label: "Moderate", pct: 71 },
  { grade: 3, label: "Severe", pct: 14 },
  { grade: 4, label: "Proliferative", pct: 2 },
];

const comparisonChartData = [
  { name: "Fire-board Dense Set", acc: 66.37 },
  { name: "ECOC + TL (baseline)", acc: 77.83 },
  { name: "Proposed (Fitness 12)", acc: 82.1 },
  { name: "Proposed v2 (Fitness 12)", acc: 82.11 },
];

const comparisonTable = [
  { approach: "Xception", dataset: "APTOS", acc: "66.97" },
  { approach: "Blended multi-model", dataset: "APTOS", acc: "66.77" },
  { approach: "Proposed method", dataset: "APTOS", acc: "82.10", highlight: true },
  { approach: "Xception (variant)", dataset: "APTOS", acc: "67.34" },
  { approach: "Blended DenseNet", dataset: "APTOS", acc: "72.30" },
  { approach: "Proposed method", dataset: "APTOS", acc: "82.17", highlight: true },
  { approach: "DenseNet", dataset: "Messidor-2", acc: "75.38" },
  { approach: "Other + TL", dataset: "APTOS", acc: "87.14" },
];

const pipelineStages = [
  { title: "Input image", desc: "Fundus photograph" },
  { title: "Transfer learning networks", desc: "ShuffleNet & ResNet-18, frozen layers" },
  { title: "Pooled features (g)", desc: "Concatenated average-pooling vector" },
  { title: "ADE optimization", desc: "Joint tuning of feature weights + λ, C" },
  { title: "ECOC-SVM classifier", desc: "Error-correcting output codes ensemble" },
  { title: "Grade output", desc: "Severity class 0–4" },
];

/* ------------------------------------------------------------------ */
/* Small reusable pieces                                              */
/* ------------------------------------------------------------------ */

function GlobalStyle() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700&family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

      :root {
        --ink: #0B1220;
        --muted: #5B6B76;
        --paper: #F6F8F9;
        --surface: #FFFFFF;
        --line: #DCE3E7;
        --primary: #17495F;
        --primary-dark: #0F3345;
        --sev-0: #2F9E6E;
        --sev-1: #8CB43E;
        --sev-2: #E0A62E;
        --sev-3: #E2792F;
        --sev-4: #C13F30;
      }
      .rs-root { background: var(--paper); font-family: 'IBM Plex Sans', sans-serif; }
      .rs-display { font-family: 'Source Serif 4', serif; }
      .rs-mono { font-family: 'IBM Plex Mono', monospace; }
      .rs-eyebrow {
        font-family: 'IBM Plex Mono', monospace;
        font-size: 11px;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: var(--primary);
        font-weight: 500;
      }
      .rs-card { background: var(--surface); border: 1px solid var(--line); border-radius: 10px; }
      .rs-hairline-t { border-top: 1px solid var(--line); }
      .rs-hairline-b { border-bottom: 1px solid var(--line); }
      .rs-btn-primary { background: var(--primary); color: #fff; border: none; transition: background 0.15s ease; cursor: pointer; }
      .rs-btn-primary:hover { background: var(--primary-dark); }
      .rs-btn-secondary { background: transparent; border: 1px solid var(--line); transition: border-color 0.15s ease; cursor: pointer; }
      .rs-btn-secondary:hover { border-color: var(--primary); }
      .rs-nav-link { cursor: pointer; background: none; border: none; }
      .rs-scanline {
        position: absolute; left: 6%; right: 6%; height: 2px; top: 4%;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.9), transparent);
        animation: rs-scan 3.4s ease-in-out infinite;
        mix-blend-mode: screen;
      }
      @keyframes rs-scan {
        0% { top: 4%; opacity: 0; }
        12% { opacity: 1; }
        50% { top: 92%; opacity: 1; }
        62% { opacity: 0; }
        100% { top: 4%; opacity: 0; }
      }
      .rs-fade { animation: rs-fade-in 0.35s ease both; }
      @keyframes rs-fade-in {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @media (prefers-reduced-motion: reduce) {
        .rs-scanline { animation: none; opacity: 0.5; }
        .rs-fade { animation: none; }
      }
    `}</style>
  );
}

function FundusArt({ size = 320, dense = false, annotated = false }) {
  const dots = dense
    ? [
        [120, 150],
        [200, 90],
        [260, 180],
        [150, 230],
        [230, 260],
        [180, 140],
        [100, 200],
      ]
    : [
        [150, 120],
        [220, 200],
      ];
  return (
    <div
      className="relative overflow-hidden rounded-full"
      style={{ width: size, height: size, flexShrink: 0 }}
    >
      <svg viewBox="0 0 380 380" width="100%" height="100%">
        <defs>
          <radialGradient id="fundusGrad" cx="45%" cy="42%" r="65%">
            <stop offset="0%" stopColor="#7A2A1E" />
            <stop offset="55%" stopColor="#8F3420" />
            <stop offset="100%" stopColor="#4E1B12" />
          </radialGradient>
        </defs>
        <circle cx="190" cy="190" r="190" fill="url(#fundusGrad)" />
        <circle cx="130" cy="170" r="34" fill="#E8B98A" opacity="0.85" />
        <circle cx="130" cy="170" r="34" fill="none" stroke="#C98D57" strokeWidth="2" />
        <ellipse cx="230" cy="210" rx="26" ry="20" fill="#3A120C" opacity="0.55" />
        <path d="M130 170 C 90 140, 40 150, 20 120" stroke="#B5573B" strokeWidth="3" fill="none" opacity="0.7" />
        <path d="M130 170 C 100 200, 70 230, 40 260" stroke="#B5573B" strokeWidth="3" fill="none" opacity="0.7" />
        <path d="M130 170 C 170 130, 210 110, 250 80" stroke="#B5573B" strokeWidth="2.5" fill="none" opacity="0.65" />
        <path d="M130 170 C 180 190, 230 190, 290 190" stroke="#B5573B" strokeWidth="2.5" fill="none" opacity="0.65" />
        <path d="M130 170 C 160 220, 190 260, 210 310" stroke="#B5573B" strokeWidth="2.5" fill="none" opacity="0.6" />
        {dots.map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={dense ? 4 : 3} fill="#28100A" opacity="0.75" />
        ))}
        {annotated && (
          <>
            <circle cx="205" cy="150" r="7" fill="none" stroke="#0B1220" strokeWidth="1.5" />
            <circle cx="245" cy="225" r="7" fill="none" stroke="#0B1220" strokeWidth="1.5" />
            <circle cx="150" cy="235" r="7" fill="none" stroke="#0B1220" strokeWidth="1.5" />
          </>
        )}
      </svg>
      <div className="rs-scanline" />
    </div>
  );
}

function StatReadout({ value, label }) {
  return (
    <div>
      <div className="rs-mono text-2xl font-semibold" style={{ color: "var(--primary)" }}>
        {value}
      </div>
      <div className="text-xs mt-1" style={{ color: "var(--muted)" }}>
        {label}
      </div>
    </div>
  );
}

function SeverityScale({ active = null, compact = false }) {
  return (
    <div>
      <div className="flex w-full rounded-md overflow-hidden" style={{ height: compact ? 8 : 12 }}>
        {severityLevels.map((s) => (
          <div
            key={s.grade}
            style={{
              flex: 1,
              background: s.color,
              opacity: active === null || active === s.grade ? 1 : 0.25,
            }}
          />
        ))}
      </div>
      <div className="flex w-full mt-2">
        {severityLevels.map((s) => (
          <div key={s.grade} style={{ flex: 1 }} className="text-center">
            <div
              className="rs-mono text-xs"
              style={{ color: active === s.grade ? "var(--ink)" : "var(--muted)", fontWeight: active === s.grade ? 700 : 400 }}
            >
              {s.grade}
            </div>
            {!compact && (
              <div className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
                {s.label}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ConfusionMatrix({ title, rowLabels, colLabels, data, accent }) {
  return (
    <div className="rs-card p-5">
      <div className="text-sm font-semibold mb-4" style={{ color: "var(--ink)" }}>
        {title}
      </div>
      <div className="overflow-x-auto">
        <table className="rs-mono text-xs" style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th></th>
              {colLabels.map((c, i) => (
                <th key={i} className="px-3 py-2 text-center" style={{ color: "var(--muted)", fontWeight: 500 }}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, ri) => (
              <tr key={ri}>
                <td className="px-3 py-2" style={{ color: "var(--muted)" }}>
                  {rowLabels[ri]}
                </td>
                {row.map((val, ci) => (
                  <td
                    key={ci}
                    className="px-3 py-2 text-center"
                    style={{
                      background: ri === ci ? accent : "transparent",
                      color: ri === ci ? "#fff" : "var(--ink)",
                      borderRadius: 4,
                      fontWeight: ri === ci ? 700 : 400,
                    }}
                  >
                    {val}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ComparisonChart() {
  return (
    <div style={{ width: "100%", height: 260 }}>
      <ResponsiveContainer>
        <BarChart data={comparisonChartData} margin={{ top: 10, right: 10, left: -10, bottom: 40 }}>
          <CartesianGrid vertical={false} stroke="#DCE3E7" />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#5B6B76" }} angle={-20} textAnchor="end" interval={0} height={60} />
          <YAxis domain={[0, 90]} tick={{ fontSize: 11, fill: "#5B6B76" }} />
          <Tooltip formatter={(v) => `${v}%`} />
          <Bar dataKey="acc" radius={[4, 4, 0, 0]}>
            {comparisonChartData.map((d, i) => (
              <Cell key={i} fill={i >= 2 ? "#17495F" : "#B7C2C7"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Layout chrome                                                      */
/* ------------------------------------------------------------------ */

function DisclaimerStrip() {
  return (
    <div className="rs-hairline-b" style={{ background: "#EFF3F4" }}>
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-2 flex items-center gap-2">
        <ShieldCheck size={14} style={{ color: "var(--muted)", flexShrink: 0 }} />
        <p className="rs-mono text-xs" style={{ color: "var(--muted)" }}>
          Research prototype for demonstration purposes — not a certified diagnostic device.
        </p>
      </div>
    </div>
  );
}

function TopNav({ page, setPage }) {
  const links = [
    { id: "home", label: "Home" },
    { id: "methodology", label: "How it works" },
    { id: "upload", label: "Analyze" },
    { id: "dashboard", label: "Performance" },
  ];
  return (
    <header
      className="rs-hairline-b sticky top-0 z-30"
      style={{ background: "rgba(246,248,249,0.92)", backdropFilter: "blur(6px)" }}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between">
        <button onClick={() => setPage("home")} className="rs-nav-link flex items-baseline gap-2">
          <span className="rs-display text-xl font-semibold tracking-tight" style={{ color: "var(--ink)" }}>
            RetinaScan
          </span>
          <span className="rs-mono text-xs uppercase tracking-widest" style={{ color: "var(--muted)" }}>
            Clinical AI
          </span>
        </button>
        <nav className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <button
              key={l.id}
              onClick={() => setPage(l.id)}
              className="rs-nav-link text-sm"
              style={{ color: page === l.id ? "var(--ink)" : "var(--muted)", fontWeight: page === l.id ? 600 : 500 }}
            >
              {l.label}
            </button>
          ))}
        </nav>
        <button onClick={() => setPage("upload")} className="rs-btn-primary text-sm font-medium px-4 py-2 rounded-md">
          Analyze image
        </button>
      </div>
    </header>
  );
}

function Footer({ setPage }) {
  return (
    <footer className="rs-hairline-t mt-10" style={{ background: "var(--surface)" }}>
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-14 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2">
          <div className="rs-display text-lg font-semibold mb-2" style={{ color: "var(--ink)" }}>
            RetinaScan
          </div>
          <p className="text-sm max-w-xs" style={{ color: "var(--muted)" }}>
            A transfer-learning and ensemble-based framework for automated diabetic retinopathy detection and grading.
          </p>
        </div>
        <div>
          <div className="rs-mono text-xs mb-3" style={{ color: "var(--muted)" }}>
            PRODUCT
          </div>
          <ul className="space-y-2 text-sm">
            {[
              ["home", "Home"],
              ["upload", "Analyze"],
              ["results", "Results"],
              ["dashboard", "Performance"],
            ].map(([id, label]) => (
              <li key={id}>
                <button onClick={() => setPage(id)} className="rs-nav-link" style={{ color: "var(--ink)" }}>
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="rs-mono text-xs mb-3" style={{ color: "var(--muted)" }}>
            RESEARCH TEAM
          </div>
          <ul className="space-y-2 text-sm" style={{ color: "var(--muted)" }}>
            <li>Harshini Shree C</li>
            <li>Vunnava Dhatri Sree</li>
            <li>Srikesh Praveen</li>
            <li>Mukunth Gopi</li>
          </ul>
        </div>
      </div>
      <div className="rs-hairline-t">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-5 text-xs" style={{ color: "var(--muted)" }}>
          Research prototype — not a certified diagnostic device. Not for clinical use.
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* Pages                                                               */
/* ------------------------------------------------------------------ */

function HomePage({ setPage }) {
  return (
    <div>
      <section className="max-w-7xl mx-auto px-6 md:px-10 pt-16 pb-20 grid grid-cols-1 md:grid-cols-2 gap-14 items-center">
        <div>
          <p className="rs-eyebrow mb-4">Clinical decision support · research prototype</p>
          <h1 className="rs-display text-4xl md:text-5xl leading-tight" style={{ color: "var(--ink)" }}>
            See diabetic retinopathy before it becomes irreversible.
          </h1>
          <p className="mt-6 text-base leading-relaxed max-w-md" style={{ color: "var(--muted)" }}>
            RetinaScan grades diabetic retinopathy from a single fundus photograph using a dual
            transfer-learning backbone and an ECOC-SVM ensemble, jointly optimized with adaptive
            differential evolution.
          </p>
          <div className="mt-8 flex items-center gap-6 flex-wrap">
            <button
              onClick={() => setPage("upload")}
              className="rs-btn-primary rounded-md px-6 py-3 text-sm font-medium flex items-center gap-2"
            >
              Analyze a fundus image <ArrowRight size={16} />
            </button>
            <button onClick={() => setPage("methodology")} className="rs-nav-link text-sm font-medium" style={{ color: "var(--ink)" }}>
              View methodology
            </button>
          </div>
          <div className="mt-12 flex gap-10 rs-hairline-t pt-6 flex-wrap">
            {heroStats.map((s, i) => (
              <StatReadout key={i} value={s.value} label={s.label} />
            ))}
          </div>
        </div>
        <div className="flex justify-center md:justify-end">
          <FundusArt size={340} />
        </div>
      </section>

      <section className="rs-hairline-t rs-hairline-b" style={{ background: "var(--surface)" }}>
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-16">
          <p className="rs-eyebrow mb-3">How screening works</p>
          <h2 className="rs-display text-2xl md:text-3xl mb-10" style={{ color: "var(--ink)" }}>
            From photograph to graded result in four stages
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {processSteps.map((s) => (
              <div key={s.n}>
                <div className="rs-mono text-xs mb-3" style={{ color: "var(--primary)" }}>
                  {s.n}
                </div>
                <div className="text-base font-semibold mb-2" style={{ color: "var(--ink)" }}>
                  {s.title}
                </div>
                <p className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
          <button
            onClick={() => setPage("methodology")}
            className="rs-nav-link mt-10 text-sm font-medium flex items-center gap-1"
            style={{ color: "var(--primary)" }}
          >
            See full methodology <ChevronRight size={14} />
          </button>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 md:px-10 py-16">
        <p className="rs-eyebrow mb-3">Severity scale</p>
        <h2 className="rs-display text-2xl md:text-3xl mb-8" style={{ color: "var(--ink)" }}>
          Every case is graded on a five-point clinical scale
        </h2>
        <div className="rs-card p-8 max-w-3xl">
          <SeverityScale />
        </div>
      </section>

      <section className="rs-hairline-t" style={{ background: "var(--surface)" }}>
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-16">
          <p className="rs-eyebrow mb-3">Evidence base</p>
          <h2 className="rs-display text-2xl md:text-3xl mb-10" style={{ color: "var(--ink)" }}>
            Validated across two independent public benchmarks
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {datasets.map((d) => (
              <div key={d.name} className="rs-card p-6">
                <div className="flex items-baseline justify-between mb-3 flex-wrap gap-2">
                  <div className="font-semibold" style={{ color: "var(--ink)" }}>
                    {d.name}
                  </div>
                  <div className="rs-mono text-sm" style={{ color: "var(--primary)" }}>
                    {d.count} images
                  </div>
                </div>
                <div className="text-xs rs-mono mb-3" style={{ color: "var(--muted)" }}>
                  {d.classes}
                </div>
                <p className="text-sm" style={{ color: "var(--muted)" }}>
                  {d.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 md:px-10 py-16">
        <div
          className="rs-card p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
          style={{ background: "var(--primary)", border: "none" }}
        >
          <div>
            <h3 className="rs-display text-2xl text-white mb-2">Try the screening pipeline</h3>
            <p className="text-sm" style={{ color: "rgba(255,255,255,0.75)" }}>
              Upload a fundus photograph — or use a sample image — to see the model in action.
            </p>
          </div>
          <button
            onClick={() => setPage("upload")}
            className="rounded-md px-6 py-3 text-sm font-medium flex items-center gap-2 flex-shrink-0"
            style={{ background: "white", color: "var(--primary)", border: "none", cursor: "pointer" }}
          >
            Get started <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </div>
  );
}

function UploadPage({ setPage }) {
  const [selected, setSelected] = useState(null);
  const samples = [
    { id: "normal", label: "No DR", dense: false },
    { id: "moderate", label: "Moderate NPDR", dense: true },
    { id: "severe", label: "Proliferative DR", dense: true },
  ];
  return (
    <div className="max-w-7xl mx-auto px-6 md:px-10 py-14">
      <p className="rs-eyebrow mb-3">Step 1 of 2</p>
      <h1 className="rs-display text-3xl md:text-4xl mb-3" style={{ color: "var(--ink)" }}>
        Upload a retinal fundus image
      </h1>
      <p className="text-sm max-w-xl mb-10" style={{ color: "var(--muted)" }}>
        For best results, use a macula-centered 45° fundus photograph with even illumination and
        minimal glare.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="md:col-span-2">
          <div
            className="rs-card flex flex-col items-center justify-center text-center py-20 px-8"
            style={{ borderStyle: "dashed", borderWidth: 2, cursor: "pointer" }}
            onClick={() => setSelected("uploaded")}
          >
            <div className="rounded-full p-4 mb-4" style={{ background: "#EFF3F4" }}>
              <UploadIcon size={26} style={{ color: "var(--primary)" }} />
            </div>
            <div className="font-medium mb-1" style={{ color: "var(--ink)" }}>
              Drag and drop an image, or click to browse
            </div>
            <p className="rs-mono text-xs" style={{ color: "var(--muted)" }}>
              JPG, PNG, TIFF · max 10MB
            </p>
          </div>

          <div className="mt-10">
            <p className="rs-mono text-xs mb-4" style={{ color: "var(--muted)" }}>
              OR TRY A SAMPLE IMAGE
            </p>
            <div className="grid grid-cols-3 gap-4">
              {samples.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelected(s.id)}
                  className="rs-card p-4 text-left"
                  style={{
                    borderColor: selected === s.id ? "var(--primary)" : "var(--line)",
                    borderWidth: selected === s.id ? 2 : 1,
                    cursor: "pointer",
                  }}
                >
                  <FundusArt size={100} dense={s.dense} />
                  <div className="text-xs font-medium mt-3" style={{ color: "var(--ink)" }}>
                    {s.label}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => selected && setPage("results")}
            disabled={!selected}
            className="mt-10 rounded-md px-6 py-3 text-sm font-medium flex items-center gap-2"
            style={{
              background: selected ? "var(--primary)" : "#B7C2C7",
              color: "white",
              border: "none",
              cursor: selected ? "pointer" : "not-allowed",
            }}
          >
            Analyze image <ArrowRight size={16} />
          </button>
        </div>

        <div className="space-y-6">
          <div className="rs-card p-6">
            <div className="text-sm font-semibold mb-4" style={{ color: "var(--ink)" }}>
              Tips for best results
            </div>
            <ul className="space-y-3">
              {["Even illumination, minimal glare", "Macula centered in frame", "Sharp focus on vessels", "45° field of view"].map((t) => (
                <li key={t} className="flex items-start gap-2 text-sm" style={{ color: "var(--muted)" }}>
                  <Check size={14} style={{ color: "var(--primary)", marginTop: 2, flexShrink: 0 }} /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rs-card p-6">
            <div className="text-sm font-semibold mb-2" style={{ color: "var(--ink)" }}>
              Privacy
            </div>
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              Images are processed in-session for this demonstration and are not stored.
            </p>
          </div>
          <div className="rs-card p-6">
            <div className="text-sm font-semibold mb-2" style={{ color: "var(--ink)" }}>
              Model
            </div>
            <p className="rs-mono text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
              ShuffleNet + ResNet-18 · ADE-optimized · ECOC-SVM
              <br />
              v1.0 · validated on APTOS &amp; EyePACS
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ResultsPage({ setPage }) {
  return (
    <div className="max-w-7xl mx-auto px-6 md:px-10 py-14">
      <p className="rs-eyebrow mb-3">Analysis complete</p>
      <div className="flex items-baseline justify-between mb-10 flex-wrap gap-2">
        <h1 className="rs-display text-3xl md:text-4xl" style={{ color: "var(--ink)" }}>
          Screening result
        </h1>
        <p className="rs-mono text-xs" style={{ color: "var(--muted)" }}>
          fundus_0417.jpg · analyzed in 1.8s
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
        <div className="md:col-span-2">
          <div className="rs-card p-6">
            <div className="flex justify-center mb-4">
              <FundusArt size={260} dense annotated />
            </div>
            <div className="space-y-2">
              {[
                ["A", "Microaneurysm cluster"],
                ["B", "Dot-blot hemorrhage"],
                ["C", "Hard exudate region"],
              ].map(([tag, label]) => (
                <div key={tag} className="flex items-center gap-2 text-xs" style={{ color: "var(--muted)" }}>
                  <span
                    className="rs-mono rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ width: 16, height: 16, background: "var(--primary)", color: "white", fontSize: 10 }}
                  >
                    {tag}
                  </span>
                  {label}
                </div>
              ))}
            </div>
            <p className="text-xs mt-4" style={{ color: "var(--muted)" }}>
              Overlay markers illustrate regions weighted heavily in the model's grading decision.
            </p>
          </div>
        </div>

        <div className="md:col-span-3 space-y-8">
          <div className="rs-card p-8">
            <div className="flex items-end gap-4 mb-6">
              <div className="rs-display rs-mono text-6xl font-semibold" style={{ color: "var(--ink)" }}>
                2
              </div>
              <div className="pb-2">
                <div className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
                  Moderate NPDR
                </div>
                <div className="rs-mono text-xs" style={{ color: "var(--muted)" }}>
                  Non-proliferative diabetic retinopathy
                </div>
              </div>
            </div>
            <SeverityScale active={2} />
          </div>

          <div className="rs-card p-8">
            <div className="text-sm font-semibold mb-4" style={{ color: "var(--ink)" }}>
              Confidence breakdown
            </div>
            <div className="space-y-3">
              {confidenceBreakdown.map((c) => (
                <div key={c.grade} className="flex items-center gap-3">
                  <div className="rs-mono text-xs w-6" style={{ color: "var(--muted)" }}>
                    {c.grade}
                  </div>
                  <div className="text-xs w-24" style={{ color: "var(--muted)" }}>
                    {c.label}
                  </div>
                  <div className="flex-1 rounded-full overflow-hidden" style={{ height: 8, background: "#EFF3F4" }}>
                    <div
                      style={{
                        width: `${c.pct}%`,
                        height: "100%",
                        background: c.grade === 2 ? "var(--primary)" : "#B7C2C7",
                      }}
                    />
                  </div>
                  <div className="rs-mono text-xs w-10 text-right" style={{ color: "var(--ink)" }}>
                    {c.pct}%
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rs-card p-6 flex gap-4" style={{ background: "#FBF3E7", borderColor: "#E0A62E" }}>
            <AlertTriangle size={20} style={{ color: "#B4791C", flexShrink: 0, marginTop: 2 }} />
            <div>
              <div className="text-sm font-semibold mb-1" style={{ color: "var(--ink)" }}>
                Referral recommended
              </div>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                Findings are consistent with moderate NPDR. Recommend referral to an ophthalmologist
                for a confirmatory dilated exam within 3 months.
              </p>
            </div>
          </div>

          <div className="flex gap-4 flex-wrap">
            <button className="rs-btn-primary rounded-md px-6 py-3 text-sm font-medium flex items-center gap-2">
              <Download size={16} /> Download report
            </button>
            <button
              onClick={() => setPage("upload")}
              className="rs-btn-secondary rounded-md px-6 py-3 text-sm font-medium flex items-center gap-2"
              style={{ color: "var(--ink)" }}
            >
              <RotateCcw size={16} /> Analyze another image
            </button>
          </div>
        </div>
      </div>

      <div className="rs-card mt-14 p-6 flex gap-3" style={{ background: "#EFF3F4" }}>
        <FileText size={18} style={{ color: "var(--muted)", flexShrink: 0, marginTop: 2 }} />
        <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
          This output is generated by a research prototype and is not a substitute for professional
          medical diagnosis. Always confirm findings with a qualified eye-care professional before
          making clinical decisions.
        </p>
      </div>
    </div>
  );
}

function MethodologyPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 md:px-10 py-14">
      <p className="rs-eyebrow mb-3">Methodology</p>
      <h1 className="rs-display text-3xl md:text-4xl mb-4 max-w-2xl" style={{ color: "var(--ink)" }}>
        A transfer-learning and ensemble-based framework
      </h1>
      <p className="text-sm max-w-2xl mb-14" style={{ color: "var(--muted)" }}>
        RetinaScan combines features from two frozen transfer-learning backbones with an ECOC-SVM
        classifier, whose weights and hyperparameters are tuned together — rather than in separate
        stages — using Adaptive Differential Evolution.
      </p>

      <p className="rs-eyebrow mb-6">Pipeline</p>
      <div className="flex flex-wrap items-stretch gap-3 mb-16">
        {pipelineStages.map((s, i) => (
          <React.Fragment key={s.title}>
            <div className="rs-card p-5" style={{ width: 190 }}>
              <div className="rs-mono text-xs mb-2" style={{ color: "var(--primary)" }}>
                {String(i + 1).padStart(2, "0")}
              </div>
              <div className="text-sm font-semibold mb-1" style={{ color: "var(--ink)" }}>
                {s.title}
              </div>
              <p className="text-xs" style={{ color: "var(--muted)" }}>
                {s.desc}
              </p>
            </div>
            {i < pipelineStages.length - 1 && (
              <div className="hidden md:flex items-center">
                <ChevronRight size={18} style={{ color: "var(--muted)" }} />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-16">
        <div className="rs-card p-8">
          <div className="flex items-center gap-2 mb-3">
            <Cpu size={18} style={{ color: "var(--primary)" }} />
            <div className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
              Adaptive Differential Evolution
            </div>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
            ADE performs stochastic, simultaneous optimization of feature weights and classifier
            parameters (λ, C), rather than tuning them in separate stages. This joint search resists
            overfitting and outperforms sequential tuning across both benchmark datasets.
          </p>
        </div>
        <div className="rs-card p-8">
          <div className="flex items-center gap-2 mb-3">
            <Activity size={18} style={{ color: "var(--primary)" }} />
            <div className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
              ECOC-SVM ensemble
            </div>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
            Error-Correcting Output Codes wrap a bank of binary SVM classifiers into a single
            multi-class ensemble, giving the model redundancy against individual classifier error
            when separating five severity grades.
          </p>
        </div>
      </div>

      <p className="rs-eyebrow mb-6">Evidence base</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {datasets.map((d) => (
          <div key={d.name} className="rs-card p-6 flex gap-5 items-start">
            <Database size={20} style={{ color: "var(--primary)", flexShrink: 0, marginTop: 2 }} />
            <div>
              <div className="flex items-baseline gap-3 mb-1 flex-wrap">
                <div className="font-semibold" style={{ color: "var(--ink)" }}>
                  {d.name}
                </div>
                <div className="rs-mono text-xs" style={{ color: "var(--primary)" }}>
                  {d.count} images
                </div>
              </div>
              <div className="rs-mono text-xs mb-2" style={{ color: "var(--muted)" }}>
                {d.classes}
              </div>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                {d.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DashboardPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 md:px-10 py-14">
      <p className="rs-eyebrow mb-3">Performance</p>
      <h1 className="rs-display text-3xl md:text-4xl mb-10" style={{ color: "var(--ink)" }}>
        Model performance &amp; benchmarks
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
        <div className="rs-card p-8">
          <div className="rs-mono text-4xl font-semibold mb-2" style={{ color: "var(--primary)" }}>
            96.0%
          </div>
          <div className="text-sm" style={{ color: "var(--muted)" }}>
            Binary DR detection accuracy — APTOS
          </div>
        </div>
        <div className="rs-card p-8">
          <div className="rs-mono text-4xl font-semibold mb-2" style={{ color: "var(--primary)" }}>
            82.1%
          </div>
          <div className="text-sm" style={{ color: "var(--muted)" }}>
            5-class severity grading accuracy — APTOS
          </div>
        </div>
      </div>

      <p className="rs-eyebrow mb-6">Confusion matrices</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
        <ConfusionMatrix
          title="DR detection (96% accuracy)"
          rowLabels={["0", "1", "2"]}
          colLabels={["0", "1", "2"]}
          data={[
            [96, 3, 0],
            [0, 93, 2],
            [0, 3, 78],
          ]}
          accent="var(--primary)"
        />
        <ConfusionMatrix
          title="Severity grading (82% accuracy)"
          rowLabels={["0", "1", "2", "3"]}
          colLabels={["1", "2", "3", "4"]}
          data={[
            [32, 4, 6, 0],
            [5, 76, 14, 0],
            [0, 15, 52, 20],
            [0, 12, 16, 70],
          ]}
          accent="var(--primary)"
        />
      </div>

      <p className="rs-eyebrow mb-6">Ablation — accuracy by configuration</p>
      <div className="rs-card p-8 mb-16">
        <ComparisonChart />
      </div>

      <p className="rs-eyebrow mb-6">Comparison with published approaches</p>
      <div className="rs-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="rs-hairline-b">
              <th className="text-left px-6 py-3 font-medium" style={{ color: "var(--muted)" }}>
                Approach
              </th>
              <th className="text-left px-6 py-3 font-medium" style={{ color: "var(--muted)" }}>
                Dataset
              </th>
              <th className="text-right px-6 py-3 font-medium" style={{ color: "var(--muted)" }}>
                Accuracy
              </th>
            </tr>
          </thead>
          <tbody>
            {comparisonTable.map((r, i) => (
              <tr
                key={i}
                className={i < comparisonTable.length - 1 ? "rs-hairline-b" : ""}
                style={{ background: r.highlight ? "#EFF3F4" : "transparent" }}
              >
                <td className="px-6 py-3" style={{ color: "var(--ink)", fontWeight: r.highlight ? 600 : 400 }}>
                  {r.approach}
                </td>
                <td className="px-6 py-3 rs-mono text-xs" style={{ color: "var(--muted)" }}>
                  {r.dataset}
                </td>
                <td
                  className="px-6 py-3 text-right rs-mono"
                  style={{ color: r.highlight ? "var(--primary)" : "var(--ink)", fontWeight: r.highlight ? 700 : 400 }}
                >
                  {r.acc}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */

export default function App() {
  const [page, setPage] = useState("home");

  return (
    <div className="rs-root min-h-screen w-full flex flex-col">
      <GlobalStyle />
      <DisclaimerStrip />
      <TopNav page={page} setPage={setPage} />
      <main className="flex-1">
        <div key={page} className="rs-fade">
          {page === "home" && <HomePage setPage={setPage} />}
          {page === "upload" && <UploadPage setPage={setPage} />}
          {page === "results" && <ResultsPage setPage={setPage} />}
          {page === "methodology" && <MethodologyPage setPage={setPage} />}
          {page === "dashboard" && <DashboardPage setPage={setPage} />}
        </div>
      </main>
      <Footer setPage={setPage} />
    </div>
  );
}
