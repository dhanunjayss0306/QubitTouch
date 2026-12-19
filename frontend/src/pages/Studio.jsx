import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../services/api.js";
import GatePalette, {
  ROTATION_GATES,
  TWO_QUBIT_GATES,
} from "../components/studio/GatePalette.jsx";
import CircuitGrid from "../components/studio/CircuitGrid.jsx";
import MultiSimulator from "../components/studio/MultiSimulator.jsx";
import { PRESETS } from "../data/presets.js";
import { encodeCircuit, MAX_GATES } from "../circuitUrl.js";

/* Focused, spacious Circuit Studio: builder + multi-mode simulator + 3D Bloch.
   Algorithms Lab, Challenges, and Quantum Tutor live cleanly in dedicated views. */
export default function Studio({
  numQubits,
  setNumQubits,
  gates,
  setGates,
  onEvent = () => {},
  onTutorHint = () => {},
}) {
  const [selected, setSelected] = useState("H");
  const [target, setTarget] = useState(0);
  const [control, setControl] = useState(numQubits > 1 ? 1 : 0);
  const [angle, setAngle] = useState(90);
  const [results, setResults] = useState({});
  const [error, setError] = useState("");
  const [shareStatus, setShareStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const requestId = useRef(0);

  const runAll = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    setBusy(true);
    setResults({});
    setError("");
    try {
      const [ideal, noisy, shots] = await Promise.all([
        api.simulate(numQubits, gates, "ideal"),
        api.simulate(numQubits, gates, "noisy"),
        api.simulate(numQubits, gates, "shots"),
      ]);
      if (currentRequestId !== requestId.current) return;
      setResults({ ideal, noisy, shots });
    } catch (err) {
      if (currentRequestId !== requestId.current) return;
      setError(`Simulation request failed. Check the Qiskit API connection. (${err.message})`);
    } finally {
      if (currentRequestId === requestId.current) setBusy(false);
    }
  }, [numQubits, gates]);

  useEffect(() => {
    const timer = setTimeout(runAll, 220);
    return () => {
      clearTimeout(timer);
      requestId.current += 1;
    };
  }, [runAll]);

  useEffect(() => {
    const selectedTarget = Number(target);
    const selectedControl = Number(control);
    if (selectedTarget >= numQubits) setTarget(0);
    if (numQubits < 2) {
      if (selectedControl !== 0) setControl(0);
    } else if (
      selectedControl >= numQubits ||
      selectedControl === selectedTarget
    ) {
      setControl(selectedTarget === 0 ? 1 : 0);
    }
  }, [numQubits, target, control]);

  const explainGate = async (name) => {
    setSelected(name);
    try {
      const body = await api.tutor(name, null);
      onTutorHint(name, body.explanation);
    } catch {
      // Offline backend message shown via main error banner if needed
    }
  };

  const addGate = () => {
    if (gates.length >= MAX_GATES) {
      setError(`Circuits are limited to ${MAX_GATES} gates.`);
      return;
    }
    const gate = { name: selected, target: Number(target) };
    if (TWO_QUBIT_GATES.includes(selected)) {
      if (numQubits < 2) {
        setError("A two-qubit gate needs at least two qubits.");
        return;
      }
      gate.control = Number(control);
      if (gate.control === gate.target) {
        setError("Control and target must be different qubits.");
        return;
      }
    }
    if (ROTATION_GATES.includes(selected)) {
      gate.angle = (Number(angle) * Math.PI) / 180;
      if (!Number.isFinite(gate.angle)) {
        setError("Enter a finite rotation angle.");
        return;
      }
    }
    setError("");
    setGates((current) => [...current, gate]);
    onEvent("gate", selected);
  };

  const removeGate = (index) => {
    setGates((current) => current.filter((_, i) => i !== index));
  };

  const loadPreset = (name) => {
    setNumQubits(2);
    setTarget(0);
    setControl(1);
    setGates(PRESETS[name]);
    setError("");
  };

  const share = async () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("circuit", encodeCircuit(numQubits, gates));
      window.history.replaceState(null, "", url.href);
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(url.href);
      setShareStatus("Link copied");
    } catch {
      setShareStatus("Link ready in address bar");
    }
    setTimeout(() => setShareStatus(""), 2000);
  };

  const qubitOptions = useMemo(
    () => Array.from({ length: numQubits }, (_, i) => i),
    [numQubits],
  );

  return (
    <div className="page-enter">
      {error ? <div className="error">{error}</div> : null}

      <section className="card">
        <div className="card-head">
          <div>
            <div className="card-eyebrow">Interactive Builder</div>
            <h2 style={{ marginBottom: 0 }}>
              Quantum circuit editor {busy ? "· simulating..." : ""}
            </h2>
          </div>
          <div className="row" style={{ marginBottom: 0 }}>
            {Object.keys(PRESETS).map((name) => (
              <button key={name} onClick={() => loadPreset(name)}>
                {name}
              </button>
            ))}
            <button onClick={share}>{shareStatus || "Share URL"}</button>
          </div>
        </div>

        <div className="row">
          <label>
            Qubits
            <select
              value={numQubits}
              onChange={(event) => {
                const count = Number(event.target.value);
                setNumQubits(count);
                setGates([]);
                setTarget(0);
                setControl(count > 1 ? 1 : 0);
                setError("");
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
              Angle (deg)
              <input
                type="number"
                value={angle}
                onChange={(e) => setAngle(e.target.value)}
                style={{ width: 96 }}
              />
            </label>
          ) : null}
          <button
            className="primary"
            onClick={addGate}
            disabled={gates.length >= MAX_GATES || (TWO_QUBIT_GATES.includes(selected) && numQubits < 2)}
          >
            Add {selected}
          </button>
          <button onClick={() => setGates((g) => g.slice(0, -1))} disabled={!gates.length}>
            Undo
          </button>
          <button onClick={() => setGates([])} disabled={!gates.length}>
            Clear
          </button>
        </div>

        <GatePalette
          selected={selected}
          numQubits={numQubits}
          onSelect={explainGate}
        />

        <CircuitGrid
          qubitOptions={qubitOptions}
          gates={gates}
          onRemove={removeGate}
        />
      </section>

      <MultiSimulator results={results} />
    </div>
  );
}
