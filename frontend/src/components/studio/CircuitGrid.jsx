const gateCategory = (name) => {
  if (name === "H") return "cat-h";
  if (["S", "T", "RX", "RY", "RZ"].includes(name)) return "cat-phase";
  if (["CNOT", "CZ", "SWAP"].includes(name)) return "cat-two";
  return "cat-pauli";
};

/* Upgraded interactive circuit wire canvas with semantic gate colors,
   vertical two-qubit connectors, and click-to-remove individual gates. */
export default function CircuitGrid({ qubitOptions, gates, onRemove }) {
  const rowPitch = 58; // matches min-height + gap closely for vertical connectors

  return (
    <>
      <div className="circuit">
        {qubitOptions.map((qubit) => (
          <div className="wire" key={qubit}>
            <span className="wire-label">q{qubit}</span>
            {gates.map((gate, index) => {
              const isTarget = gate.target === qubit;
              const isControl = gate.control === qubit;
              const isTwo = gate.control !== undefined && gate.control !== null;
              const topQ = isTwo ? Math.min(gate.control, gate.target) : qubit;
              const botQ = isTwo ? Math.max(gate.control, gate.target) : qubit;
              const drawConnector = isTwo && qubit === topQ;
              const cat = gateCategory(gate.name);

              return (
                <div className="cell-wrap" key={`${qubit}-${index}`}>
                  {drawConnector ? (
                    <span
                      className="wire-connector"
                      style={{
                        top: "50%",
                        height: `${(botQ - topQ) * rowPitch}px`,
                      }}
                    />
                  ) : null}

                  {isTarget ? (
                    <button
                      type="button"
                      className={`cell filled ${cat}`}
                      onClick={() => onRemove?.(index)}
                      title={`Step ${index + 1}: ${gate.name} on q${qubit}${onRemove ? " (click to remove)" : ""}`}
                    >
                      {gate.name}
                    </button>
                  ) : isControl ? (
                    <button
                      type="button"
                      className="cell filled control-dot"
                      onClick={() => onRemove?.(index)}
                      title={`Step ${index + 1}: ${gate.name} control on q${qubit}${onRemove ? " (click to remove)" : ""}`}
                      aria-label={`Remove ${gate.name} control at step ${index + 1}`}
                    />
                  ) : (
                    <span className="cell empty" />
                  )}
                </div>
              );
            })}
            {gates.length === 0 ? (
              <span className="circuit-empty">Empty wire — pick a gate above and click Add</span>
            ) : null}
          </div>
        ))}
      </div>
      <div className="row between" style={{ marginTop: 10, marginBottom: 0 }}>
        <p className="muted" style={{ margin: 0, fontSize: "0.82rem" }}>
          Steps: {gates.map((g) => g.name).join(" → ") || "none yet"}.
          {gates.length > 0 && onRemove ? " Click any gate to remove it." : ""}
        </p>
        <p className="muted" style={{ margin: 0, fontSize: "0.82rem", fontFamily: "var(--font-mono)" }}>
          Labels read q0 first (|10⟩ ⇒ q0 = 1)
        </p>
      </div>
    </>
  );
}
