import { COMPETENCIES, MODULES } from "../data/curriculum.js";

const RADAR_SHORT = {
  mathematics: "Math",
  qubits: "Qubits",
  gates: "Gates",
  entanglement: "Entangle",
  circuits: "Circuits",
  measurement: "Measure",
  qiskit: "Qiskit",
  algorithms: "Algos",
  qml: "QML",
  noise: "Noise",
  error_correction: "Err Corr",
  hardware: "Hardware",
  cryptography: "Crypto",
  optimization: "Optim",
  research: "Research",
  simulation: "Sim",
};

function shortLabel(c) {
  const raw = RADAR_SHORT[c.id] || c.label.replace(/^Quantum\s+/i, "").split(" ")[0];
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function radarPoints(skills, scale) {
  const cx = 210;
  const cy = 180;
  return COMPETENCIES.map((competency, index) => {
    const angle = (index / COMPETENCIES.length) * Math.PI * 2 - Math.PI / 2;
    const radius = 112 * scale * ((skills[competency.id] || 0) / 100);
    return `${cx + radius * Math.cos(angle)},${cy + radius * Math.sin(angle)}`;
  }).join(" ");
}

function ringPoints(fraction) {
  const skills = Object.fromEntries(COMPETENCIES.map((c) => [c.id, 100]));
  return radarPoints(skills, fraction);
}

export default function Skills({ progress }) {
  const values = COMPETENCIES.map((c) => progress.skills[c.id] || 0);
  const average = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
  const strongest = COMPETENCIES[values.indexOf(Math.max(...values))];
  const weakest = COMPETENCIES[values.indexOf(Math.min(...values))];

  return (
    <div>
      <section className="card">
        <h2>Skill map</h2>
        <p className="muted">
          Fourteen competencies, fed by the assessment, finished modules
          and your confidence ratings. Average {average}%. Strongest:{" "}
          {strongest.label}. Weakest: {weakest.label}, start there.
        </p>
        <div className="grid">
          <svg
            viewBox="0 0 420 360"
            className="radar"
            role="img"
            aria-label={`Skill radar, average ${average} percent`}
          >
            {[0.25, 0.5, 0.75, 1].map((fraction) => (
              <polygon
                key={fraction}
                points={ringPoints(fraction)}
                fill="none"
                stroke="#483c35"
              />
            ))}
            <polygon
              points={radarPoints(progress.skills, 1)}
              fill="rgba(209, 103, 31, 0.24)"
              stroke="#d1671f"
              strokeWidth="2"
            />
            {COMPETENCIES.map((competency, index) => {
              const angle =
                (index / COMPETENCIES.length) * Math.PI * 2 - Math.PI / 2;
              const cos = Math.cos(angle);
              return (
                <text
                  key={competency.id}
                  x={210 + 132 * cos}
                  y={180 + 132 * Math.sin(angle)}
                  textAnchor={Math.abs(cos) < 0.2 ? "middle" : cos > 0 ? "start" : "end"}
                  dominantBaseline="middle"
                  fontSize="10.5"
                  fill="var(--text-secondary)"
                  fontFamily="var(--font-mono)"
                >
                  {shortLabel(competency)}
                </text>
              );
            })}
          </svg>
          <div>
            {COMPETENCIES.map((competency) => (
              <div className="bar-row skill-row" key={competency.id}>
                <span>{competency.label}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${progress.skills[competency.id] || 0}%` }}
                  />
                </div>
                <span className="bar-value">
                  {progress.skills[competency.id] || 0}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <h2>Progress summary</h2>
        <div className="stat-grid">
          <div className="stat">
            <strong>{progress.completedModules.length}/{MODULES.length}</strong>
            <span>modules complete</span>
          </div>
          <div className="stat">
            <strong>{progress.challengesPassed.length}</strong>
            <span>studio challenges passed</span>
          </div>
          <div className="stat">
            <strong>{progress.puzzlesSolved.length}</strong>
            <span>puzzles solved</span>
          </div>
          <div className="stat">
            <strong>{progress.raceRuns}</strong>
            <span>algorithm races run</span>
          </div>
          <div className="stat">
            <strong>
              {Object.values(progress.gateUsage).reduce((a, b) => a + b, 0)}
            </strong>
            <span>gates placed</span>
          </div>
          <div className="stat">
            <strong>{progress.activity.length}</strong>
            <span>learning actions logged</span>
          </div>
        </div>
      </section>
    </div>
  );
}
