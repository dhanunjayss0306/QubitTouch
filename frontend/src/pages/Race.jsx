import { useEffect, useRef, useState } from "react";

// Step counts are the textbook complexities evaluated at N, so the
// race is honest about growth rates, not a fake benchmark.
const ALGORITHMS = [
  {
    id: "grover", name: "Grover search",
    classicalLabel: "O(N)", quantumLabel: "O(sqrt N)",
    classical: (n) => n / 2, quantum: (n) => Math.sqrt(n),
    note: "Finding one marked item in an unsorted list. Quantum needs the square root of the classical checks.",
  },
  {
    id: "shor", name: "Shor factoring",
    classicalLabel: "sub-exponential", quantumLabel: "O((log N)^3)",
    classical: (n) =>
      Math.exp(1.9 * Math.cbrt(Math.log(n)) * Math.cbrt(Math.log(Math.log(n))) ** 2),
    quantum: (n) => Math.log2(n) ** 3,
    note: "Factoring the number behind RSA keys. Classical cost explodes; quantum grows gently.",
  },
  {
    id: "deutsch-jozsa", name: "Deutsch-Jozsa",
    classicalLabel: "O(N)", quantumLabel: "O(1)",
    classical: (n) => n / 2 + 1, quantum: () => 1,
    note: "Constant or balanced function? One quantum query settles it, classical may check half the inputs.",
  },
  {
    id: "simon", name: "Simon problem",
    classicalLabel: "O(2^(n/2))", quantumLabel: "O(n)",
    classical: (n) => 2 ** (Math.log2(n) / 2), quantum: (n) => Math.log2(n),
    note: "Finding a hidden period. Exponential classical cost, linear quantum cost.",
  },
  {
    id: "hhl", name: "HHL linear systems",
    classicalLabel: "O(N^3)", quantumLabel: "O((log N)^2)",
    classical: (n) => n ** 3, quantum: (n) => Math.log2(n) ** 2,
    note: "Solving Ax = b for sparse, well-conditioned systems, with caveats about reading the answer out.",
  },
  {
    id: "qft", name: "Quantum Fourier transform",
    classicalLabel: "O(N log N)", quantumLabel: "O((log N)^2)",
    classical: (n) => n * Math.log2(n), quantum: (n) => Math.log2(n) ** 2,
    note: "The transform inside Shor and phase estimation, exponentially cheaper on amplitudes.",
  },
];

const SIZES = [16, 64, 256, 1024, 4096, 16384, 65536, 262144, 1048576];

function formatSteps(value) {
  if (value >= 1e12) return value.toExponential(2);
  return Math.round(value).toLocaleString("en-IN");
}

export default function Race({ onEvent }) {
  const [algorithmId, setAlgorithmId] = useState("grover");
  const [sizeIndex, setSizeIndex] = useState(4);
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const frame = useRef(null);

  const algorithm = ALGORITHMS.find((a) => a.id === algorithmId);
  const n = SIZES[sizeIndex];
  const classicalSteps = algorithm.classical(n);
  const quantumSteps = algorithm.quantum(n);
  const maxLog = Math.log10(Math.max(classicalSteps, quantumSteps, 10));

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const run = () => {
    cancelAnimationFrame(frame.current);
    setRunning(true);
    setProgress(0);
    onEvent("race", algorithm.id);
    const started = performance.now();
    const tick = (now) => {
      const fraction = Math.min(1, (now - started) / 3000);
      setProgress(fraction);
      if (fraction < 1) frame.current = requestAnimationFrame(tick);
      else setRunning(false);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const lane = (label, steps, className) => {
    const shown = steps * progress;
    const width = Math.max(2, (Math.log10(Math.max(shown, 1)) / maxLog) * 100);
    return (
      <div className="race-lane">
        <div className="row between">
          <strong>{label}</strong>
          <span className="mono">{formatSteps(shown)} steps</span>
        </div>
        <div className="bar-track race-track">
          <div
            className={`bar-fill ${className}`}
            style={{ width: `${progress === 0 ? 0 : width}%` }}
          />
        </div>
        <p className="muted">Total needed: {formatSteps(steps)} steps</p>
      </div>
    );
  };

  return (
    <div>
      <section className="card">
        <h2>Classical vs quantum race</h2>
        <p className="muted">
          Six algorithms, real complexity formulas evaluated at your
          problem size. Bars use a log scale, because at large N the
          classical bar would not fit on any screen.
        </p>
        <div className="row">
          <label>
            Algorithm
            <select
              value={algorithmId}
              onChange={(e) => {
                setAlgorithmId(e.target.value);
                setProgress(0);
              }}
            >
              {ALGORITHMS.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </label>
          <label>
            Problem size N = {n.toLocaleString("en-IN")}
            <input
              type="range"
              min="0"
              max={SIZES.length - 1}
              value={sizeIndex}
              onChange={(e) => {
                setSizeIndex(Number(e.target.value));
                setProgress(0);
              }}
            />
          </label>
          <button className="primary" onClick={run} disabled={running}>
            {running ? "Racing..." : "Run race"}
          </button>
        </div>

        {lane(`Classical ${algorithm.classicalLabel}`, classicalSteps, "classical")}
        {lane(`Quantum ${algorithm.quantumLabel}`, quantumSteps, "")}
        <p>{algorithm.note}</p>
        <p>
          At N = {n.toLocaleString("en-IN")}, quantum needs about{" "}
          <strong>
            {formatSteps(classicalSteps / Math.max(quantumSteps, 1))}x
          </strong>{" "}
          fewer steps.
        </p>
      </section>

      <section className="card">
        <h2>Complexity table at N = {n.toLocaleString("en-IN")}</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Algorithm</th><th>Classical</th><th>Quantum</th>
                <th>Classical steps</th><th>Quantum steps</th>
              </tr>
            </thead>
            <tbody>
              {ALGORITHMS.map((a) => (
                <tr key={a.id} className={a.id === algorithmId ? "highlight" : ""}>
                  <td>{a.name}</td>
                  <td>{a.classicalLabel}</td>
                  <td>{a.quantumLabel}</td>
                  <td>{formatSteps(a.classical(n))}</td>
                  <td>{formatSteps(a.quantum(n))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
