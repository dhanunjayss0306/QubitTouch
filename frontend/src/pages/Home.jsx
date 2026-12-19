import { useScrollReveal } from "../hooks/useScrollReveal.js";
import {
  IconArrowRight,
  IconBook,
  IconCircuit,
  IconCpu,
  IconPuzzle,
  IconRadar,
  IconZap,
} from "../components/ui/Icons.jsx";

const SCROLL_ITEMS = [
  "IBM Qiskit Statevector",
  "Qiskit Aer Depolarising Noise",
  "1024 Sampled Shots",
  "Interactive 3D Bloch Sphere",
  "Grover 2-Qubit Search",
  "Deutsch-Jozsa Oracle",
  "24 Structured Modules",
  "Offline Curated Tutor",
  "6 Circuit Puzzles",
  "Classical vs Quantum Race",
  "Qiskit-backed simulation",
];

const WORKSPACES = [
  {
    id: "studio",
    Icon: IconCircuit,
    tone: "",
    title: "Circuit Studio",
    desc: "Build 1-4 qubit circuits with 12 gates, share URLs, and compare ideal, noisy, and 1024-shot runs live.",
    cta: "Open builder",
  },
  {
    id: "algorithms",
    Icon: IconCpu,
    tone: "blue",
    title: "Algorithms Lab",
    desc: "Run 2-qubit Grover search for any marked state and compare constant vs. balanced Deutsch-Jozsa.",
    cta: "Run algorithms",
  },
  {
    id: "learn",
    Icon: IconBook,
    tone: "green",
    title: "24-Module Curriculum",
    desc: "Progress from math foundations to error correction with filters, confidence ratings, and topic tracking.",
    cta: "Browse modules",
  },
  {
    id: "puzzles",
    Icon: IconPuzzle,
    tone: "",
    title: "Circuit Puzzles",
    desc: "Six hands-on levels with progressive hints, automatically verified against real Qiskit simulation output.",
    cta: "Solve puzzles",
  },
  {
    id: "race",
    Icon: IconZap,
    tone: "blue",
    title: "Quantum Race",
    desc: "Animate log-scale complexity races across Grover, Shor, Deutsch-Jozsa, Simon, HHL, and QFT.",
    cta: "Start race",
  },
  {
    id: "skills",
    Icon: IconRadar,
    tone: "green",
    title: "Skill Map & Badges",
    desc: "Track 14 quantum competencies with a live radar chart, module history, and 12 earned milestones.",
    cta: "View progress",
  },
];

export default function Home({ goTab, progress, health }) {
  useScrollReveal("home");

  const doneCount = progress.completedModules.length;
  const totalGates = Object.values(progress.gateUsage || {}).reduce((a, b) => a + b, 0);

  return (
    <div className="page-enter">
      {/* Hero Section */}
      <section className="hero-card">
        <div className="hero-grid">
          <div>
            <div className="hero-eyebrow">
              <span className="status-dot" />
              <span>
                {health
                  ? `QISKIT ${health.qiskit_version} LIVE · CH-68`
                  : "CH-68 · INTERACTIVE QUANTUM STUDIO"}
              </span>
            </div>
            <h1>
              Build circuits.<br />
              <span className="accent-text">Compare simulators.</span>
            </h1>
            <p className="hero-sub">
              Every circuit runs in Python on IBM Qiskit and Qiskit Aer.
              Compare exact statevectors, depolarising noise, and 1024 sampled
              shots side by side across dedicated lab views.
            </p>
            <div className="hero-actions">
              <button className="primary" onClick={() => goTab("studio")}>
                <span>Launch Circuit Studio</span>
                <IconArrowRight width={16} height={16} />
              </button>
              <button onClick={() => goTab("roadmap")}>
                Take 14-Skill Assessment
              </button>
              <button className="ghost" onClick={() => goTab("algorithms")}>
                Explore Algorithms
              </button>
            </div>
          </div>

          <div className="hero-orb-stage" aria-hidden="true">
            <div className="hero-orbit o1">
              <span className="orbit-electron" />
            </div>
            <div className="hero-orbit o2">
              <span className="orbit-electron" />
            </div>
            <div className="hero-orbit o3" />
            <div className="hero-orb-core" />
          </div>
        </div>
      </section>

      {/* Capability summary */}
      <div className="marquee-wrap" role="group" aria-label="Studio capabilities">
        <div className="marquee-track" role="list">
          {SCROLL_ITEMS.map((item) => (
            <span className="marquee-item" key={item} role="listitem">
              <span className="marquee-dot" />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Live Snapshot Stats */}
      <section className="stat-grid reveal" style={{ marginBottom: 22 }}>
        <div className="stat">
          <strong>24</strong>
          <span>Structured modules ({doneCount} done)</span>
        </div>
        <div className="stat">
          <strong>3</strong>
          <span>Simulation modes (ideal · noisy · shots)</span>
        </div>
        <div className="stat">
          <strong>12</strong>
          <span>Quantum gates ({totalGates} placed)</span>
        </div>
        <div className="stat">
        <strong>{Array.isArray(progress.puzzlesSolved) ? progress.puzzlesSolved.length : 0}/6</strong>
          <span>Circuit puzzles solved</span>
        </div>
      </section>

      {/* Divided Workspace Cards */}
      <div className="reveal" style={{ marginBottom: 12 }}>
        <div className="card-eyebrow">Divided Workspace</div>
        <h2>Jump straight into any dedicated lab</h2>
      </div>
      <section className="grid-3 reveal">
        {WORKSPACES.map(({ id, Icon, tone, title, desc, cta }) => (
          <article
            key={id}
            className="card interactive"
            style={{ marginBottom: 0, display: "flex", flexDirection: "column" }}
            role="button"
            tabIndex={0}
            aria-label={`Open ${title}`}
            onClick={() => goTab(id)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                goTab(id);
              }
            }}
          >
            <div className={`feature-icon-box ${tone}`}>
              <Icon width={20} height={20} />
            </div>
            <h3 style={{ marginTop: 0 }}>{title}</h3>
            <p className="muted" style={{ flex: 1, fontSize: "0.88rem" }}>{desc}</p>
            <div
              className="row center"
              style={{
                marginBottom: 0,
                marginTop: 8,
                color: "var(--accent)",
                fontSize: "0.84rem",
                fontWeight: 600,
              }}
            >
              <span>{cta}</span>
              <IconArrowRight width={14} height={14} />
            </div>
          </article>
        ))}
      </section>

      {/* Honest Scope Callout */}
      <section className="card reveal" style={{ marginTop: 22 }}>
        <div className="row between" style={{ marginBottom: 0 }}>
          <div>
            <div className="card-eyebrow">Current Engine & Scope</div>
            <h3 style={{ margin: "2px 0 4px" }}>
              Honest backend simulation with zero placeholder math
            </h3>
            <p className="muted" style={{ margin: 0, fontSize: "0.86rem" }}>
              Exact statevectors run on Qiskit; noisy and shot-sampled runs use
              Qiskit Aer. Demo profiles persist locally in this browser.
            </p>
          </div>
          <span className="tag amber">Future: PennyLane · Cirq · hosted profiles</span>
        </div>
      </section>
    </div>
  );
}
