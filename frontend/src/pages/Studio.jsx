import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../services/api.js";
import GatePalette, {
  ROTATION_GATES,
  TWO_QUBIT_GATES,
} from "../components/studio/GatePalette.jsx";
import CircuitGrid from "../components/studio/CircuitGrid.jsx";
import MultiSimulator from "../components/studio/MultiSimulator.jsx";
import AlgorithmStudio from "../components/studio/AlgorithmStudio.jsx";
import ChallengeGrid from "../components/studio/ChallengeGrid.jsx";
import TutorPanel from "../components/tutor/TutorPanel.jsx";
import { PRESETS, gatesFromUrl } from "../data/presets.js";

export default function Studio({ onEvent = () => {}, progress, update }) {
  const [numQubits, setNumQubits] = useState(2);
  const [gates, setGates] = useState(gatesFromUrl);
  const [selected, setSelected] = useState("H");
  const [target, setTarget] = useState(0);
  const [control, setControl] = useState(0);
  const [angle, setAngle] = useState(90);
  const [results, setResults] = useState({});
  const [error, setError] = useState("");
  const [health, setHealth] = useState(null);
  const [tutorText, setTutorText] = useState(
    "Pick a gate. The tutor explains what it does before you add it.",
  );
  const [question, setQuestion] = useState("");
  const [algorithm, setAlgorithm] = useState(null);
  const [marked, setMarked] = useState("11");
  const [challenges, setChallenges] = useState([]);
  const [challengeResult, setChallengeResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [qasmCopied, setQasmCopied] = useState(false);
  const [noise, setNoise] = useState(10);
  const [shots, setShots] = useState(1024);
  const [step, setStep] = useState(null);

  useEffect(() => {
    setTarget((v) => Math.min(Number(v), numQubits - 1));
    setControl((v) => Math.min(Number(v), numQubits - 1));
  }, [numQubits]);

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth(null));
    api
      .challenges()
      .then((body) => setChallenges(body.challenges))
      .catch(() => setChallenges([]));
  }, []);

  const runAll = useCallback(async () => {
    try {
      const visible = step === null ? gates : gates.slice(0, step);
      const body = await api.simulate(numQubits, visible, "all", shots, noise / 100);
      setResults({ ...body.modes, qasm: body.qasm });
      setError("");
    } catch (err) {
      setError(
        `Backend not reachable. Start it on port 8000, then add a gate. (${err.message})`,
      );
    }
  }, [numQubits, gates, noise, shots, step]);

  useEffect(() => {
    const timer = setTimeout(runAll, 250);
    return () => clearTimeout(timer);
  }, [runAll]);

  const explainGate = async (name) => {
    setSelected(name);
    try {
      const body = await api.tutor(name, null);
      setTutorText(body.explanation);
    } catch {
      setTutorText("Tutor needs the backend running on port 8000.");
    }
  };

  const addGate = () => {
    const gate = { name: selected, target: Number(target) };
    if (TWO_QUBIT_GATES.includes(selected)) {
      gate.control = Number(control);
      if (gate.control === gate.target) {
        setError("Control and target must be different qubits.");
        return;
      }
    }
    if (ROTATION_GATES.includes(selected)) {
      gate.angle = (Number(angle) * Math.PI) / 180;
    }
    setStep(null);
    setGates((current) => [...current, gate]);
    onEvent("gate", selected);
  };

  const loadPreset = (name) => {
    setNumQubits(2);
    setGates(PRESETS[name]);
    setChallengeResult(null);
  };

  const share = async () => {
    const encoded = btoa(JSON.stringify(gates));
    const url = `${window.location.origin}${window.location.pathname}?circuit=${encoded}`;
    await navigator.clipboard.writeText(url).catch(() => {});
    window.history.replaceState(null, "", url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const runAlgorithm = async (kind) => {
    try {
      const body =
        kind === "grover"
          ? await api.grover(marked)
          : await api.deutschJozsa(kind);
      setAlgorithm(body);
      onEvent("algorithm", kind);
      setNumQubits(2);
      setGates(body.gates);
    } catch (err) {
      setError(err.message);
    }
  };

  const checkChallenge = async (challenge) => {
    try {
      const result = await api.checkChallenge(challenge.id, numQubits, gates);
      const stars = result.passed
        ? gates.length <= result.optimal_gates ? 3 : gates.length <= result.optimal_gates + 2 ? 2 : 1
        : 0;
      setChallengeResult({ ...result, stars });
      if (result.passed) {
        onEvent("challenge", challenge.id);
        update?.((next) => {
          next.challengeStars = next.challengeStars || {};
          next.challengeStars[challenge.id] = Math.max(next.challengeStars[challenge.id] || 0, stars);
          return next;
        });
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const askTutor = async () => {
    if (!question.trim()) return;
    const body = await api.tutor(null, question).catch(() => null);
    if (body) setTutorText(body.explanation);
  };

  const qubitOptions = useMemo(
    () => Array.from({ length: numQubits }, (_, i) => i),
    [numQubits],
  );

  return (
    <div>
      <p className="row between">
        <span className="muted">Build circuits. Compare simulators. Learn quantum by touch.</span>
        <span className="status">
          {health
            ? `IBM Qiskit ${health.qiskit_version} connected`
            : "Backend offline, start port 8000"}
        </span>
      </p>

      {error ? <div className="error">{error}</div> : null}

      <section className="card">
        <div className="row between">
          <h2>Circuit builder</h2>
          <div className="row">
            {Object.keys(PRESETS).map((name) => (
              <button key={name} onClick={() => loadPreset(name)}>
                {name}
              </button>
            ))}
            <button onClick={share}>{copied ? "Link copied" : "Share link"}</button>
          </div>
        </div>

        <div className="row">
          <label>
            Qubits
            <select
              value={numQubits}
              onChange={(event) => {
                setNumQubits(Number(event.target.value));
                setGates([]);
              }}
            >
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            Target
            <select value={target} onChange={(e) => setTarget(e.target.value)}>
              {qubitOptions.map((q) => (
                <option key={q} value={q}>q{q}</option>
              ))}
            </select>
          </label>
          {TWO_QUBIT_GATES.includes(selected) ? (
            <label>
              Control
              <select value={control} onChange={(e) => setControl(e.target.value)}>
                {qubitOptions.map((q) => (
                  <option key={q} value={q}>q{q}</option>
                ))}
              </select>
            </label>
          ) : null}
          {ROTATION_GATES.includes(selected) ? (
            <label>
              Angle degrees
              <input
                type="number"
                value={angle}
                onChange={(e) => setAngle(e.target.value)}
              />
            </label>
          ) : null}
          <button className="primary" onClick={addGate}>
            Add {selected}
          </button>
          <button onClick={() => setGates((g) => g.slice(0, -1))}>Undo</button>
          <button onClick={() => setGates([])}>Clear</button>
        </div>

        <GatePalette selected={selected} onSelect={explainGate} />

        <CircuitGrid qubitOptions={qubitOptions} gates={gates} />
        <div className="row">
          <label>Noise {noise}%
            <input type="range" min="0" max="50" value={noise} onChange={(e) => setNoise(Number(e.target.value))} />
          </label>
          <label>Shots {shots}
            <input type="range" min="16" max="8192" step="16" value={shots} onChange={(e) => setShots(Number(e.target.value))} />
          </label>
          <label>Step {step === null ? gates.length : step}/{gates.length}
            <input type="range" min="0" max={gates.length} value={step === null ? gates.length : step}
              onChange={(e) => setStep(Number(e.target.value) >= gates.length ? null : Number(e.target.value))} />
          </label>
          <button disabled={!results.qasm} onClick={async () => {
            await navigator.clipboard.writeText(results.qasm || "").catch(() => {});
            setQasmCopied(true); setTimeout(() => setQasmCopied(false), 2000);
          }}>{qasmCopied ? "QASM copied" : "Copy OpenQASM"}</button>
          <button disabled={!results.qasm} onClick={() => {
            const url = URL.createObjectURL(new Blob([results.qasm], { type: "text/plain" }));
            const a = document.createElement("a"); a.href = url; a.download = "qubittouch.qasm"; a.click();
            URL.revokeObjectURL(url);
          }}>Export QASM</button>
        </div>
      </section>

      <MultiSimulator results={results} />

      <section className="grid">
        <AlgorithmStudio
          marked={marked}
          setMarked={setMarked}
          algorithm={algorithm}
          onRun={runAlgorithm}
        />
        <TutorPanel
          text={tutorText}
          question={question}
          setQuestion={setQuestion}
          onAsk={askTutor}
        />
      </section>

      <ChallengeGrid
        stars={progress?.challengeStars || {}}
        challenges={challenges}
        result={challengeResult}
        onCheck={checkChallenge}
      />

    </div>
  );
}
