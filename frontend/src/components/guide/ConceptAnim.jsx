import { useState } from "react";

/* Small, tactile interactive concept demos inside Learn Mode.
   Matches the #010000 / #171413 / #483C35 / #EBEAE9 / #D1671F palette. */
export default function ConceptAnim({ type }) {
  if (type === "grover") return <GroverCardsDemo />;
  if (type === "dice") return <LinkedPairDemo />;
  if (type === "speed") return <SpeedScaleDemo />;
  return <SpinningCoinDemo />;
}

function SpinningCoinDemo() {
  const [spinning, setSpinning] = useState(true);
  const [result, setResult] = useState(null);
  const [counts, setCounts] = useState({ 0: 0, 1: 0 });

  const measure = () => {
    const bit = Math.random() < 0.5 ? 0 : 1;
    setSpinning(false);
    setResult(bit);
    setCounts((c) => ({ ...c, [bit]: c[bit] + 1 }));
  };

  const resetSpin = () => {
    setSpinning(true);
    setResult(null);
  };

  const total = counts[0] + counts[1];

  return (
    <div className="mini-demo">
      <div className="mini-demo-title">Try it: Superposition coin</div>
      <div className="mini-demo-stage">
        <div className={`demo-coin ${spinning ? "spinning" : "stopped"}`}>
          {spinning ? "|0⟩+|1⟩" : `|${result}⟩`}
        </div>
        <div className="mini-demo-controls">
          {spinning ? (
            <button className="primary" onClick={measure}>Measure</button>
          ) : (
            <button onClick={resetSpin}>Apply H (spin again)</button>
          )}
          <span className="muted" style={{ fontSize: "0.76rem", fontFamily: "var(--font-mono)" }}>
            0s: {counts[0]} · 1s: {counts[1]} {total > 0 ? `(${Math.round((counts[0] / total) * 100)}% / ${Math.round((counts[1] / total) * 100)}%)` : ""}
          </span>
        </div>
      </div>
    </div>
  );
}

function GroverCardsDemo() {
  const [mode, setMode] = useState("idle"); // idle | classical | quantum
  const [checked, setChecked] = useState([]);
  const target = 2;

  const runClassical = () => {
    setMode("classical");
    setChecked([]);
    [0, 1, 2].forEach((idx, step) => {
      setTimeout(() => setChecked((prev) => [...prev, idx]), step * 420 + 120);
    });
  };

  const runQuantum = () => {
    setMode("quantum");
    setChecked([2]);
  };

  return (
    <div className="mini-demo">
      <div className="mini-demo-title">Try it: Find the hidden card</div>
      <div className="demo-cards">
        {["00", "01", "10", "11"].map((lbl, i) => {
          const hit = checked.includes(i) && i === target;
          const miss = checked.includes(i) && i !== target;
          return (
            <div
              key={lbl}
              className={`demo-card ${hit ? "hit" : miss ? "miss" : mode === "quantum" ? "dim" : ""}`}
            >
              <span>|{lbl}⟩</span>
              <small>{hit ? "Found" : miss ? "No" : mode === "quantum" ? "Low" : "?"}</small>
            </div>
          );
        })}
      </div>
      <div className="row" style={{ marginBottom: 0, gap: 8 }}>
        <button onClick={runClassical}>Classical scan (3 checks)</button>
        <button className="primary" onClick={runQuantum}>Grover boost (1 step)</button>
      </div>
    </div>
  );
}

function LinkedPairDemo() {
  const [pair, setPair] = useState(null);

  const measurePair = () => {
    const bit = Math.random() < 0.5 ? 0 : 1;
    setPair(bit);
  };

  return (
    <div className="mini-demo">
      <div className="mini-demo-title">Try it: Entangled Bell pair</div>
      <div className="demo-pair">
        <div className={`demo-qubit ${pair !== null ? "linked" : ""}`}>
          <small>q0</small>
          <strong>{pair === null ? "?" : `|${pair}⟩`}</strong>
        </div>
        <span className="demo-link-line" />
        <div className={`demo-qubit ${pair !== null ? "linked" : ""}`}>
          <small>q1</small>
          <strong>{pair === null ? "?" : `|${pair}⟩`}</strong>
        </div>
        <button className="primary" onClick={measurePair}>
          Measure pair
        </button>
      </div>
      <span className="muted" style={{ fontSize: "0.76rem" }}>
        Random each time, yet q0 and q1 always agree.
      </span>
    </div>
  );
}

function SpeedScaleDemo() {
  const [size, setSize] = useState(1024);
  const classic = size / 2;
  const quantum = Math.round(Math.sqrt(size));

  return (
    <div className="mini-demo">
      <div className="mini-demo-title">Quick feel: Classical vs √N checks</div>
      <div className="row center" style={{ marginBottom: 6 }}>
        {[64, 1024, 1000000].map((val) => (
          <button
            key={val}
            className={size === val ? "primary" : ""}
            style={{ padding: "5px 10px", fontSize: "0.76rem" }}
            onClick={() => setSize(val)}
          >
            N={val.toLocaleString("en-IN")}
          </button>
        ))}
      </div>
      <div className="muted" style={{ fontSize: "0.8rem", fontFamily: "var(--font-mono)" }}>
        Classical: ~{classic.toLocaleString("en-IN")} checks  vs  Grover: ~{quantum.toLocaleString("en-IN")} checks
      </div>
    </div>
  );
}
