import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "./api.js";
import Bars from "./Bars.jsx";
import Bloch from "./Bloch.jsx";

const SINGLE = ["H", "X", "Y", "Z", "S", "T"];
const ROTATION = ["RX", "RY", "RZ"];
const TWO = ["CNOT", "CZ", "SWAP"];
const PRESETS = {
  Bell: [
    { name: "H", target: 0 },
    { name: "CNOT", control: 0, target: 1 },
  ],
  Superposition: [{ name: "H", target: 0 }],
  "Bit flip": [{ name: "X", target: 0 }],
};

function gatesFromUrl() {
  try {
    const raw = new URLSearchParams(window.location.search).get("circuit");
    return raw ? JSON.parse(atob(raw)) : PRESETS.Bell;
  } catch {
    return PRESETS.Bell;
  }
}

export default function App() {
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

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth(null));
    api
      .challenges()
      .then((body) => setChallenges(body.challenges))
      .catch(() => setChallenges([]));
  }, []);

  const runAll = useCallback(async () => {
    try {
      const [ideal, noisy, shots] = await Promise.all([
        api.simulate(numQubits, gates, "ideal"),
        api.simulate(numQubits, gates, "noisy"),
        api.simulate(numQubits, gates, "shots"),
      ]);
      setResults({ ideal, noisy, shots });
      setError("");
    } catch (err) {
      setError(
        `Backend not reachable. Start it on port 8000, then add a gate. (${err.message})`,
      );
    }
  }, [numQubits, gates]);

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
    if (TWO.includes(selected)) {
      gate.control = Number(control);
      if (gate.control === gate.target) {
        setError("Control and target must be different qubits.");
        return;
      }
    }
    if (ROTATION.includes(selected)) {
      gate.angle = (Number(angle) * Math.PI) / 180;
    }
    setGates((current) => [...current, gate]);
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
      setNumQubits(2);
      setGates(body.gates);
    } catch (err) {
      setError(err.message);
    }
  };

  const checkChallenge = async (challenge) => {
    try {
      setChallengeResult(
        await api.checkChallenge(challenge.id, numQubits, gates),
      );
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
    <div className="page">
      <header>
        <div>
          <h1>QubitTouch Studio</h1>
          <p>Build circuits. Compare simulators. Learn quantum by touch.</p>
        </div>
        <span className="status">
          {health
            ? `IBM Qiskit ${health.qiskit_version} connected`
            : "Backend offline, start port 8000"}
        </span>
      </header>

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
          {TWO.includes(selected) ? (
            <label>
              Control
              <select value={control} onChange={(e) => setControl(e.target.value)}>
                {qubitOptions.map((q) => (
                  <option key={q} value={q}>q{q}</option>
                ))}
              </select>
            </label>
          ) : null}
          {ROTATION.includes(selected) ? (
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

        <div className="palette">
          {[...SINGLE, ...ROTATION, ...TWO].map((name) => (
            <button
              key={name}
              className={selected === name ? "gate selected" : "gate"}
              onClick={() => explainGate(name)}
            >
              {name}
            </button>
          ))}
        </div>

        <div className="circuit">
          {qubitOptions.map((qubit) => (
            <div className="wire" key={qubit}>
              <span className="wire-label">q{qubit}</span>
              {gates.map((gate, index) => {
                const here =
                  gate.target === qubit || gate.control === qubit;
                return (
                  <span
                    key={index}
                    className={here ? "cell filled" : "cell"}
                    title={`Step ${index + 1}: ${gate.name}`}
                  >
                    {gate.target === qubit
                      ? gate.name
                      : gate.control === qubit
                        ? "●"
                        : ""}
                  </span>
                );
              })}
              {gates.length === 0 ? (
                <span className="muted">empty, add a gate above</span>
              ) : null}
            </div>
          ))}
        </div>
        <p className="muted">
          Steps: {gates.map((g) => g.name).join(" then ") || "none yet"}.
          Labels read q0 first, so |10&gt; means q0 is 1.
        </p>
      </section>

      <section className="grid">
        <div className="card">
          <h2>Multi-simulator studio</h2>
          <p className="muted">
            Same circuit, three Qiskit Aer runs. Ideal is exact, noisy adds
            10% depolarising error, shots samples 1024 measurements.
          </p>
          <Bars title="Ideal statevector" probabilities={results.ideal?.probabilities} />
          <Bars title="Noisy hardware model" probabilities={results.noisy?.probabilities} />
          <Bars title="Shots, 1024 samples" probabilities={results.shots?.probabilities} />
        </div>
        <div className="card">
          <Bloch vector={results.ideal?.bloch_q0} />
          <h3>State vector</h3>
          {(results.ideal?.amplitudes || []).map((amp) => (
            <p className="mono" key={amp.label}>
              |{amp.label}&gt; {amp.real.toFixed(3)}
              {amp.imag >= 0 ? " + " : " - "}
              {Math.abs(amp.imag).toFixed(3)}i
            </p>
          ))}
        </div>
      </section>

      <section className="grid">
        <div className="card">
          <h2>Algorithm studio</h2>
          <div className="row">
            <label>
              Grover marked state
              <select value={marked} onChange={(e) => setMarked(e.target.value)}>
                {["00", "01", "10", "11"].map((state) => (
                  <option key={state} value={state}>|{state}&gt;</option>
                ))}
              </select>
            </label>
            <button className="primary" onClick={() => runAlgorithm("grover")}>
              Run Grover
            </button>
            <button onClick={() => runAlgorithm("balanced")}>
              Deutsch-Jozsa balanced
            </button>
            <button onClick={() => runAlgorithm("constant")}>
              Deutsch-Jozsa constant
            </button>
          </div>
          {algorithm ? (
            <>
              <p>{algorithm.note}</p>
              <Bars probabilities={algorithm.probabilities} />
            </>
          ) : (
            <p className="muted">
              Grover finds a marked state. Deutsch-Jozsa tells constant from
              balanced in one query. Running one loads its gates above.
            </p>
          )}
        </div>

        <div className="card">
          <h2>AI tutor</h2>
          <p>{tutorText}</p>
          <div className="row">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && askTutor()}
              placeholder="Ask about entanglement, noise, Grover..."
            />
            <button onClick={askTutor}>Ask</button>
          </div>
          <p className="muted">
            Works offline with checked explanations. A Groq key can be added
            later through the backend environment.
          </p>
        </div>
      </section>

      <section className="card">
        <h2>Challenges</h2>
        <div className="challenge-grid">
          {challenges.map((challenge) => (
            <div className="challenge" key={challenge.id}>
              <strong>{challenge.title}</strong>
              <p>{challenge.goal}</p>
              <button onClick={() => checkChallenge(challenge)}>
                Check my circuit
              </button>
              {challengeResult?.challenge_id === challenge.id ? (
                <p className={challengeResult.passed ? "pass" : "fail"}>
                  {challengeResult.passed
                    ? "Passed. Circuit matches the target."
                    : `Not yet. Hint: ${challengeResult.hint}`}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <footer>
        QubitTouch Studio, CH-68. Every simulation runs on IBM Qiskit and
        Qiskit Aer in the backend. No circuit is simulated in the browser.
      </footer>
    </div>
  );
}
