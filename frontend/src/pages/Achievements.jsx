import { BADGES } from "../data/achievements.js";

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
                {unlocked ? "OK" : "--"}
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
