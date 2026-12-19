import ProbabilityBars from "../charts/ProbabilityBars.jsx";

export default function AlgorithmStudio({ marked, setMarked, algorithm, onRun }) {
  return (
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
        <button className="primary" onClick={() => onRun("grover")}>
          Run Grover
        </button>
        <button onClick={() => onRun("balanced")}>
          Deutsch-Jozsa balanced
        </button>
        <button onClick={() => onRun("constant")}>
          Deutsch-Jozsa constant
        </button>
      </div>
      {algorithm ? (
        <>
          <p>{algorithm.note}</p>
          <ProbabilityBars probabilities={algorithm.probabilities} />
        </>
      ) : (
        <p className="muted">
          Grover finds a marked state. Deutsch-Jozsa tells constant from
          balanced in one query. Running one loads its gates above.
        </p>
      )}
    </div>
  );
}
