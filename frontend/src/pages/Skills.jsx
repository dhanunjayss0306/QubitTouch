import { COMPETENCIES, MODULES } from "../data/curriculum.js";

function radarPoints(skills, scale) {
  const cx = 170;
  const cy = 170;
  return COMPETENCIES.map((competency, index) => {
    const angle = (index / COMPETENCIES.length) * Math.PI * 2 - Math.PI / 2;
    const radius = 130 * scale * ((skills[competency.id] || 0) / 100);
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
            viewBox="0 0 340 340"
            className="radar"
            role="img"
            aria-label={`Skill radar, average ${average} percent`}
          >
            {[0.25, 0.5, 0.75, 1].map((fraction) => (
              <polygon
                key={fraction}
                points={ringPoints(fraction)}
                fill="none"
                stroke="#D2D2D7"
              />
            ))}
            <polygon
              points={radarPoints(progress.skills, 1)}
              fill="rgba(0, 113, 227, 0.18)"
              stroke="#0071E3"
              strokeWidth="2"
            />
            {COMPETENCIES.map((competency, index) => {
              const angle =
                (index / COMPETENCIES.length) * Math.PI * 2 - Math.PI / 2;
              return (
                <text
                  key={competency.id}
                  x={170 + 152 * Math.cos(angle)}
                  y={170 + 152 * Math.sin(angle)}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#1D1D1F"
                >
                  {competency.label.split(" ")[0]}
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
