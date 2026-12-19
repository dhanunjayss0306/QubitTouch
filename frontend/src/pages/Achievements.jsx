import { MODULES } from "../data/curriculum.js";

// Badges are derived from real progress, never stored separately, so
// they can never disagree with what the learner actually did.
export const BADGES = [
  ["first-steps", "First Steps", "Complete your first module",
    (p) => p.completedModules.length >= 1],
  ["curious", "Qubit Explorer", "Place 10 gates in the studio",
    (p) => Object.values(p.gateUsage).reduce((a, b) => a + b, 0) >= 10],
  ["bell-builder", "Bell State Builder", "Pass a studio challenge",
    (p) => p.challengesPassed.length >= 1],
  ["assessed", "Know Thyself", "Take the assessment",
    (p) => Boolean(p.assessment)],
  ["halfway", "Halfway There", "Complete 12 modules",
    (p) => p.completedModules.length >= 12],
  ["puzzler", "Circuit Puzzler", "Solve 3 circuit puzzles",
    (p) => p.puzzlesSolved.length >= 3],
  ["racer", "Algorithm Racer", "Run 5 classical vs quantum races",
    (p) => p.raceRuns >= 5],
  ["gate-master", "Gate Master", "Use 6 different gate types",
    (p) => Object.keys(p.gateUsage).length >= 6],
  ["sharp", "Sharp Mind", "Score 10 or more on the assessment",
    (p) => (p.assessment?.score || 0) >= 10],
  ["finisher", "Curriculum Finisher", `Complete all ${MODULES.length} modules`,
    (p) => p.completedModules.length >= MODULES.length],
  ["all-rounder", "All-Rounder", "Every competency at 50% or more",
    (p) =>
      ["math", "qubits", "gates", "entanglement", "measurement", "qiskit",
        "algorithms", "search", "qml", "noise", "hardware", "crypto",
        "simulation", "applications"].every((id) => (p.skills[id] || 0) >= 50)],
  ["regular", "Regular", "Log 50 learning actions",
    (p) => p.activity.length >= 50],
];

export default function Achievements({ progress }) {
  const earned = BADGES.filter(([, , , test]) => test(progress));
  return (
    <section className="card">
      <h2>Achievements</h2>
      <p className="muted">
        {earned.length} of {BADGES.length} badges earned. Badges unlock
        from real progress: modules, gates, challenges, puzzles, races.
      </p>
      <div className="badge-grid">
        {BADGES.map(([id, title, description, test]) => {
          const unlocked = test(progress);
          return (
            <div className={unlocked ? "badge earned" : "badge"} key={id}>
              <span className="badge-mark" aria-hidden="true">
                {unlocked ? "★" : "☆"}
              </span>
              <strong>{title}</strong>
              <p>{description}</p>
              <p className="muted">{unlocked ? "Earned" : "Locked"}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
