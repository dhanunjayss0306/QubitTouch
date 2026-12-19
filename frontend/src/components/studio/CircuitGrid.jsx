export default function CircuitGrid({ qubitOptions, gates }) {
  return (
    <>
      <div className="circuit">
        {qubitOptions.map((qubit) => (
          <div className="wire" key={qubit}>
            <span className="wire-label">q{qubit}</span>
            {gates.map((gate, index) => {
              const here = gate.target === qubit || gate.control === qubit;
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
    </>
  );
}
