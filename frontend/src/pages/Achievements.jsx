import { BADGES } from "../data/achievements.js";
import { IconAward } from "../components/ui/Icons.jsx";

export default function Achievements({ progress }) {
  const earned = BADGES.filter(([, , , test]) => test(progress));
  return (
    <section className="card">
      <div className="card-eyebrow">Milestones</div>
      <h2>Achievements</h2>
      <p className="muted">
        {earned.length} of {BADGES.length} badges earned from real progress:
        modules, gates, challenges, puzzles, and races.
      </p>
      <div className="badge-grid">
        {BADGES.map(([id, title, description, test]) => {
          const unlocked = test(progress);
          return (
            <div className={unlocked ? "badge earned" : "badge"} key={id}>
              <span className="badge-mark" aria-hidden="true">
                <IconAward width={26} height={26} />
              </span>
              <strong>{title}</strong>
              <p className="muted" style={{ fontSize: "0.86rem", marginTop: 4 }}>{description}</p>
              <span className={unlocked ? "tag emerald" : "tag"} style={{ marginTop: 6 }}>
                {unlocked ? "Earned" : "Locked"}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
