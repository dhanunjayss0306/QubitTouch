import { useEffect, useState } from "react";
import { api } from "../services/api.js";
import ProbabilityBars from "../components/charts/ProbabilityBars.jsx";
import CircuitGrid from "../components/studio/CircuitGrid.jsx";
import { PUZZLES, PUZZLE_GATES } from "../data/puzzles.js";
import { MAX_GATES } from "../circuitUrl.js";
import { recomputeSkills } from "../services/skills.js";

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
  useEffect(() => {
    setTarget((v) => Math.min(Number(v), 1));
    setControl((v) => Math.min(Number(v), 1));
  }, [activeId]);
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
      const stars = passed
        ? gates.length <= puzzle.optimal && hintsShown === 0 ? 3
          : gates.length <= puzzle.optimal + 2 && hintsShown <= 1 ? 2 : 1
        : 0;
      setResult({ passed, probabilities, stars });
      setError("");
      if (passed) {
        update(
          (next) => {
            if (!next.puzzlesSolved.includes(puzzle.id)) next.puzzlesSolved.push(puzzle.id);
            next.puzzleStars = next.puzzleStars || {};
            next.puzzleStars[puzzle.id] = Math.max(next.puzzleStars[puzzle.id] || 0, stars);
            return recomputeSkills(next);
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
                Level {p.level}
                {solved.has(p.id)
                  ? ` · ${"★".repeat(progress.puzzleStars?.[p.id] || 0)}`
                  : ""}
              </span>
              <strong>{p.title}</strong>
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Level {puzzle.level}: {puzzle.title}</h2>
        <p>{puzzle.goal}</p>
        <p className="muted">Optimal {puzzle.optimal} gates, no hints = 3 stars. Best {"★".repeat(progress.puzzleStars?.[puzzle.id] || 0)}{"☆".repeat(3 - (progress.puzzleStars?.[puzzle.id] || 0))}</p>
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

        <CircuitGrid qubitOptions={[0, 1]} gates={gates} />
        {puzzle.hints.slice(0, hintsShown).map((hint) => (
          <p className="muted" key={hint}>Hint: {hint}</p>
        ))}
        {error ? <p className="fail">{error}</p> : null}
        {result ? (
          <>
            <ProbabilityBars title="Your result" probabilities={result.probabilities} />
            <p className={result.passed ? "pass" : "fail"}>
              {result.passed
                ? `Solved with ${result.stars} star${result.stars === 1 ? "" : "s"} using ${gates.length} gates (optimal ${puzzle.optimal}).`
                : "Not yet. Compare your bars with the target and adjust."}
            </p>
          </>
        ) : null}
      </section>
    </div>
  );
}
