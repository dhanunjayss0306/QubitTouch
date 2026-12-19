import { useState } from "react";
import { api } from "../services/api.js";
import ProbabilityBars from "../components/charts/ProbabilityBars.jsx";
import { IconArrowRight } from "../components/ui/Icons.jsx";
import { useScrollReveal } from "../hooks/useScrollReveal.js";

/* Dedicated Algorithms Lab page — Grover search & Deutsch-Jozsa. */
export default function Algorithms({ onLoadIntoStudio }) {
  useScrollReveal("algorithms");
  const [marked, setMarked] = useState("11");
  const [algorithm, setAlgorithm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (kind) => {
    setBusy(true);
    setError("");
    try {
      const body =
        kind === "grover"
          ? await api.grover(marked)
          : await api.deutschJozsa(kind);
      setAlgorithm({ kind, ...body });
    } catch (err) {
      setError(`Qiskit API request failed. (${err.message})`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-enter">
      <section className="card">
        <div className="card-eyebrow">Algorithms Lab</div>
        <h2>Run canonical quantum algorithms on IBM Qiskit</h2>
        <p className="muted">
          Inspect the exact output probabilities from the Python backend, then
          load the generated gate sequence directly into the Circuit Studio to
          experiment with noise and sampled shots.
        </p>

        {error ? <div className="error">{error}</div> : null}

        <div className="grid" style={{ marginTop: 18 }}>
          <div className="card" style={{ marginBottom: 0, background: "var(--bg-muted)" }}>
            <span className="tag" style={{ marginBottom: 10 }}>2-Qubit Search</span>
            <h3>Grover&apos;s Algorithm</h3>
            <p className="muted" style={{ fontSize: "0.86rem" }}>
              Marks one target basis state with a phase oracle and amplifies its
              amplitude to near 100% probability in one iteration.
            </p>
            <div className="row" style={{ marginBottom: 0 }}>
              <label>
                Marked state
                <select value={marked} onChange={(e) => setMarked(e.target.value)}>
                  {["00", "01", "10", "11"].map((s) => (
                    <option key={s} value={s}>|{s}⟩</option>
                  ))}
                </select>
              </label>
              <button className="primary" disabled={busy} onClick={() => run("grover")}>
                {busy ? "Running..." : "Run Grover"}
              </button>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 0, background: "var(--bg-muted)" }}>
            <span className="tag amber" style={{ marginBottom: 10 }}>Oracle Test</span>
            <h3>Deutsch-Jozsa Algorithm</h3>
            <p className="muted" style={{ fontSize: "0.86rem" }}>
              Determines whether a hidden Boolean oracle is constant or balanced
              using a single quantum query via interference.
            </p>
            <div className="row" style={{ marginBottom: 0 }}>
              <button className="primary" disabled={busy} onClick={() => run("balanced")}>
                Run Balanced
              </button>
              <button disabled={busy} onClick={() => run("constant")}>
                Run Constant
              </button>
            </div>
          </div>
        </div>
      </section>

      {algorithm ? (
        <section className="card reveal is-visible">
          <div className="row between">
            <div>
              <div className="card-eyebrow">Latest Backend Output</div>
              <h2 style={{ marginBottom: 4 }}>
                {algorithm.kind === "grover"
                  ? `Grover search · target |${marked}⟩`
                  : `Deutsch-Jozsa · ${algorithm.kind} oracle`}
              </h2>
            </div>
            <button
              className="primary"
              onClick={() => onLoadIntoStudio(algorithm.gates)}
            >
              <span>Load in Circuit Studio</span>
              <IconArrowRight width={15} height={15} />
            </button>
          </div>
          <p>{algorithm.note}</p>
          <ProbabilityBars
            title="Exact Qiskit statevector probabilities"
            probabilities={algorithm.probabilities}
          />
          <p className="mono" style={{ marginTop: 12 }}>
            Gates: {(algorithm.gates || []).map((g) => g.name).join(" → ")}
          </p>
        </section>
      ) : null}
    </div>
  );
}
