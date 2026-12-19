import { useEffect, useRef, useState } from "react";
import { ALGORITHMS, SIZES, formatSteps } from "../data/algorithms.js";

export default function Race({ onEvent, progress: userProgress, update }) {
  const [algorithmId, setAlgorithmId] = useState("grover");
  const [sizeIndex, setSizeIndex] = useState(4);
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const [guess, setGuess] = useState("");
  const [betResult, setBetResult] = useState(null);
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
    const actual = classicalSteps / Math.max(quantumSteps, 1);
    const guessed = Number(guess);
    if (guessed > 0) {
      const won = guessed >= actual / 3 && guessed <= actual * 3;
      setBetResult({ won, actual });
      update?.((next) => {
        next.raceBets = next.raceBets || { played: 0, won: 0 };
        next.raceBets.played += 1;
        if (won) next.raceBets.won += 1;
        return next;
      }, { type: "race-bet", detail: algorithm.id });
    } else setBetResult(null);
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
                setProgress(0); setBetResult(null);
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
          <label>
            Guess the speedup (x fewer steps)
            <input type="number" min="1" value={guess} placeholder="e.g. 100"
              onChange={(e) => setGuess(e.target.value)} />
          </label>
          <button className="primary" onClick={run} disabled={running}>
            {running ? "Racing..." : "Run race"}
          </button>
        </div>

        {betResult ? (
          <p className={betResult.won ? "pass" : "fail"}>
            {betResult.won ? "Good guess. " : "Not close. "}
            Actual speedup about {formatSteps(betResult.actual)}x.
            {userProgress?.raceBets ? ` Bets won ${progress.raceBets.won}/${progress.raceBets.played}.` : ""}
          </p>
        ) : null}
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
