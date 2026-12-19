import { useState } from "react";
import { api } from "../services/api.js";
import ProbabilityBars from "../components/charts/ProbabilityBars.jsx";
import { PUZZLES, PUZZLE_GATES } from "../data/puzzles.js";
import { MAX_GATES } from "../circuitUrl.js";

export default function Puzzles({ progress, update }) {
  const [activeId, setActiveId] = useState(PUZZLES[0].id);
  const [gates, setGates] = useState([]);
  const [selected, setSelected] = useState("H");
  const [target, setTarget] = useState(0);
  const [control, setControl] = useState(0);
  const [result, setResult] = useState(null);
  const [hintsShown, setHintsShown] = useState(0);
  const [error, setError] = useState("");

  const puzzle = PUZZLES.find((p) => p.id === activeId);
  const solved = new Set(progress.puzzlesSolved);

  const open = (id) => {
    setActiveId(id);
    setGates([]);
    setResult(null);
    setHintsShown(0);
    setError("");
  };

  const addGate = () => {
    if (gates.length >= MAX_GATES) {
      setError(`Circuits are limited to ${MAX_GATES} gates.`);
      return;
    }
    const gate = { name: selected, target: Number(target) };
    if (selected === "CNOT" || selected === "CZ") {
      gate.control = Number(control);
      if (gate.control === gate.target) {
        setError("Control and target must differ.");
        return;
      }
    }
    setError("");
    setGates((g) => [...g, gate]);
  };

  const check = async () => {
    try {
      const body = await api.simulate(2, gates, "ideal");
      const probabilities = body.probabilities || {};
      const labels = ["00", "01", "10", "11"];
      const passed = labels.every(
        (label) =>
          Math.abs((probabilities[label] || 0) - (puzzle.target[label] || 0)) <
          0.02,
      );
      setResult({ passed, probabilities });
      setError("");
      if (passed && !solved.has(puzzle.id)) {
        update(
          (next) => {
            next.puzzlesSolved.push(puzzle.id);
            next.skills.gates = Math.min(100, (next.skills.gates || 0) + 8);
            return next;
          },
          { type: "puzzle", detail: puzzle.id },
        );
      }
    } catch (err) {
      setError(`Backend not reachable on port 8000. (${err.message})`);
    }
  };

  return (
    <div>
      <section className="card">
        <h2>Circuit puzzles</h2>
        <p className="muted">
          Six levels, checked against the real Qiskit simulation. Any
          circuit that reaches the target state passes.{" "}
          {solved.size}/{PUZZLES.length} solved.
        </p>
        <div className="puzzle-levels">
          {PUZZLES.map((p) => (
            <button
              key={p.id}
              type="button"
              className={p.id === activeId ? "puzzle-level-btn selected" : "puzzle-level-btn"}
              onClick={() => open(p.id)}
            >
              <span className="muted" style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)" }}>
                Level {p.level}{solved.has(p.id) ? " · Solved" : ""}
              </span>
              <strong>{p.title}</strong>
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Level {puzzle.level}: {puzzle.title}</h2>
        <p>{puzzle.goal}</p>
        <ProbabilityBars title="Target" probabilities={puzzle.target} />

        <div className="palette">
          {PUZZLE_GATES.map((name) => (
            <button
              key={name}
              className={selected === name ? "gate selected" : "gate"}
              onClick={() => setSelected(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="row">
          <label>
            Target
            <select value={target} onChange={(e) => setTarget(e.target.value)}>
              <option value={0}>q0</option>
              <option value={1}>q1</option>
            </select>
          </label>
          {selected === "CNOT" || selected === "CZ" ? (
            <label>
              Control
              <select value={control} onChange={(e) => setControl(e.target.value)}>
                <option value={0}>q0</option>
                <option value={1}>q1</option>
              </select>
            </label>
          ) : null}
          <button className="primary" onClick={addGate} disabled={gates.length >= MAX_GATES}>Add {selected}</button>
          <button onClick={() => setGates((g) => g.slice(0, -1))}>Undo</button>
          <button onClick={() => setGates([])}>Clear</button>
          <button
            onClick={() => setHintsShown((h) => Math.min(h + 1, puzzle.hints.length))}
          >
            Hint
          </button>
          <button className="primary" onClick={check}>Check with Qiskit</button>
        </div>

        <p className="mono">
          Your circuit:{" "}
          {gates
            .map((g) =>
              g.control !== undefined
                ? `${g.name}(q${g.control} to q${g.target})`
                : `${g.name}(q${g.target})`,
            )
            .join(" then ") || "empty"}
        </p>
        {puzzle.hints.slice(0, hintsShown).map((hint) => (
          <p className="muted" key={hint}>Hint: {hint}</p>
        ))}
        {error ? <p className="fail">{error}</p> : null}
        {result ? (
          <>
            <ProbabilityBars title="Your result" probabilities={result.probabilities} />
            <p className={result.passed ? "pass" : "fail"}>
              {result.passed
                ? "Solved. The Qiskit result matches the target."
                : "Not yet. Compare your bars with the target and adjust."}
            </p>
          </>
        ) : null}
      </section>
    </div>
  );
}
