import ProbabilityBars from "../charts/ProbabilityBars.jsx";
import BlochSphere from "../charts/BlochSphere.jsx";

export default function MultiSimulator({ results }) {
  return (
    <section className="grid">
      <div className="card">
        <h2>Multi-simulator studio</h2>
        <p className="muted">
          Same circuit, three simulation modes. Ideal uses an exact Qiskit
          statevector; noisy adds 10% depolarising error; shots samples
          1024 measurements with Qiskit Aer.
        </p>
        <ProbabilityBars title="Ideal statevector" probabilities={results.ideal?.probabilities} />
        <ProbabilityBars title="Noisy hardware model" probabilities={results.noisy?.probabilities} />
        <ProbabilityBars title="Shots, 1024 samples" probabilities={results.shots?.probabilities} />
      </div>
      <div className="card">
        <BlochSphere vector={results.ideal?.bloch_q0} />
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
  );
}
