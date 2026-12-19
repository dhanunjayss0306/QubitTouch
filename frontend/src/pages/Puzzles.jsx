import { useState } from "react";
import { api } from "../api.js";
import Bars from "../Bars.jsx";

// Targets are probability distributions checked against the real
// Qiskit result, so any circuit that reaches the state passes.
const PUZZLES = [
  {
    id: "p1", level: 1, title: "Flip it",
    goal: "Make |10> with 100% probability. Labels read q0 first.",
    target: { "10": 1 },
    hints: ["One gate flips a qubit.", "X on q0."],
  },
  {
    id: "p2", level: 2, title: "Coin toss",
    goal: "Put q0 in superposition: 50% |00> and 50% |10>.",
    target: { "00": 0.5, "10": 0.5 },
    hints: ["One gate creates superposition.", "H on q0."],
  },
  {
    id: "p3", level: 3, title: "Bell pair",
    goal: "Entangle both qubits: 50% |00> and 50% |11>, nothing else.",
    target: { "00": 0.5, "11": 0.5 },
    hints: [
      "Superposition first, then link the qubits.",
      "H on q0, then CNOT with control q0 and target q1.",
    ],
  },
  {
    id: "p4", level: 4, title: "Anti-Bell",
    goal: "50% |01> and 50% |10>: the qubits always disagree.",
    target: { "01": 0.5, "10": 0.5 },
    hints: [
      "Build a Bell pair, then flip one qubit.",
      "H q0, CNOT q0 to q1, then X on q1.",
    ],
  },
  {
    id: "p5", level: 5, title: "Both coins",
    goal: "Every outcome equally likely: 25% each.",
    target: { "00": 0.25, "01": 0.25, "10": 0.25, "11": 0.25 },
    hints: [
      "Each qubit needs its own superposition.",
      "H on q0 and H on q1. No CNOT.",
    ],
  },
  {
    id: "p6", level: 6, title: "Grover's answer",
    goal: "Make |11> certain using superposition and entanglement ideas: 100% |11>.",
    target: { "11": 1 },
    hints: [
      "Two flips, or one flip plus a CNOT.",
      "X on q0, then CNOT control q0 target q1.",
    ],
  },
];

const GATES = ["H", "X", "Z", "CNOT", "CZ"];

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
        <div className="row">
          {PUZZLES.map((p) => (
            <button
              key={p.id}
              className={p.id === activeId ? "gate selected" : "gate"}
              onClick={() => open(p.id)}
            >
              Level {p.level}: {p.title}
              {solved.has(p.id) ? " (solved)" : ""}
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Level {puzzle.level}: {puzzle.title}</h2>
        <p>{puzzle.goal}</p>
        <Bars title="Target" probabilities={puzzle.target} />

        <div className="palette">
          {GATES.map((name) => (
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
          <button className="primary" onClick={addGate}>Add {selected}</button>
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
            <Bars title="Your result" probabilities={result.probabilities} />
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
