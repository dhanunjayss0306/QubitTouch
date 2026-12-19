import { useEffect, useRef, useState } from "react";
import { api } from "../services/api.js";
import CircuitGrid from "../components/studio/CircuitGrid.jsx";

/* Dedicated Challenges page — auto-checked against live Qiskit simulation. */
export default function Challenges({
  gates,
  numQubits,
  onEvent = () => {},
  onOpenStudio,
}) {
  const [challenges, setChallenges] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const requestId = useRef(0);

  useEffect(() => {
    api
      .challenges()
      .then((body) => {
        setChallenges(Array.isArray(body.challenges) ? body.challenges : []);
        setLoadFailed(false);
      })
      .catch(() => {
        setChallenges([]);
        setLoadFailed(true);
      });
  }, []);

  useEffect(() => {
    requestId.current += 1;
    setResult(null);
    setError("");
    setBusyId(null);
  }, [gates, numQubits]);

  const check = async (challenge) => {
    if (numQubits !== challenge.num_qubits) {
      setError(
        `This challenge expects ${challenge.num_qubits} qubits. Adjust your circuit in Circuit Studio before checking.`,
      );
      return;
    }
    const currentRequestId = ++requestId.current;
    setBusyId(challenge.id);
    setResult(null);
    try {
      const body = await api.checkChallenge(challenge.id, numQubits, gates);
      if (currentRequestId !== requestId.current) return;
      setResult(body);
      setError("");
      if (body.passed) onEvent("challenge", challenge.id);
    } catch (err) {
      if (currentRequestId === requestId.current) setError(err.message);
    } finally {
      if (currentRequestId === requestId.current) setBusyId(null);
    }
  };

  const qubitOptions = Array.from({ length: numQubits }, (_, i) => i);

  return (
    <div className="page-enter">
      <section className="card">
        <div className="row between">
          <div>
            <div className="card-eyebrow">Active Circuit</div>
            <h2 style={{ marginBottom: 4 }}>Current workspace circuit ({numQubits} qubits)</h2>
          </div>
          <button className="primary" onClick={onOpenStudio}>
            Edit in Circuit Studio
          </button>
        </div>
        <CircuitGrid qubitOptions={qubitOptions} gates={gates} />
      </section>

      {error ? <div className="error">{error}</div> : null}

      <section className="card">
        <div className="card-eyebrow">Qiskit Auto-Checker</div>
        <h2>Hands-on circuit challenges</h2>
        <p className="muted">
          Each submission runs against the FastAPI Qiskit verifier and checks
          the resulting quantum state.
        </p>
        <div className="challenge-grid">
          {challenges.map((challenge) => (
            <div className="challenge" key={challenge.id}>
              <div className="row between" style={{ marginBottom: 0 }}>
                <strong>{challenge.title}</strong>
                <span className="tag" style={{ fontSize: "0.68rem" }}>
                  {challenge.num_qubits}Q
                </span>
              </div>
              <p className="muted" style={{ margin: 0, fontSize: "0.86rem" }}>
                {challenge.goal}
              </p>
              <button
                className="primary"
                onClick={() => check(challenge)}
                disabled={busyId !== null}
              >
                {busyId === challenge.id ? "Checking…" : "Check my circuit"}
              </button>
              {result?.challenge_id === challenge.id ? (
                <p className={result.passed ? "pass" : "fail"} style={{ margin: 0, fontSize: "0.85rem" }}>
                  {result.passed
                    ? "Passed. Circuit matches the target state."
                    : `Not yet. Hint: ${result.hint}`}
                </p>
              ) : null}
            </div>
          ))}
        </div>
        {loadFailed ? (
          <p className="muted" style={{ marginTop: 12 }}>
            Could not load challenges. Check the Qiskit API connection and reload.
          </p>
        ) : null}
      </section>
    </div>
  );
}
