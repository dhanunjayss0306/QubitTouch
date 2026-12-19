import { useMemo } from "react";
import { MODULES } from "../data/curriculum.js";
import { loadUsers } from "../services/auth.js";
import { loadProgress } from "../services/progress.js";

// Local analytics: aggregates every account stored in this browser
// plus guest progress. No server, so this is a classroom/demo view.
export default function Admin({ user }) {
  const data = useMemo(() => {
    const users = loadUsers();
    const rows = [
      ...users.map((u) => ({ ...u, progress: loadProgress(u.email) })),
      {
        name: "Guest",
        email: "guest",
        role: "guest",
        joinedAt: null,
        progress: loadProgress(null),
      },
    ];
    const activity = rows.flatMap((row) => row.progress.activity);
    const gateUsage = {};
    for (const row of rows) {
      for (const [gate, count] of Object.entries(row.progress.gateUsage)) {
        gateUsage[gate] = (gateUsage[gate] || 0) + count;
      }
    }
    const moduleCounts = MODULES.map((module) => ({
      module,
      count: rows.filter((row) =>
        row.progress.completedModules.includes(module.id),
      ).length,
    }));
    const days = Array.from({ length: 84 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (83 - index));
      const key = date.toISOString().slice(0, 10);
      return {
        key,
        count: activity.filter((a) => a.at.slice(0, 10) === key).length,
      };
    });
    return { users, rows, activity, gateUsage, moduleCounts, days };
  }, []);

  const maxGate = Math.max(1, ...Object.values(data.gateUsage));
  const maxDay = Math.max(1, ...data.days.map((d) => d.count));

  return (
    <div>
      <section className="card">
        <h2>Admin panel</h2>
        <p className="muted">
          Local analytics for accounts in this browser
          {user ? `, signed in as ${user.name} (${user.role})` : ", guest view"}.
          The first registered account is the admin. Nothing leaves this
          device.
        </p>
        <div className="stat-grid">
          <div className="stat">
            <strong>{data.users.length}</strong>
            <span>registered users</span>
          </div>
          <div className="stat">
            <strong>{data.activity.length}</strong>
            <span>learning actions</span>
          </div>
          <div className="stat">
            <strong>
              {data.rows.reduce(
                (sum, r) => sum + r.progress.completedModules.length,
                0,
              )}
            </strong>
            <span>module completions</span>
          </div>
          <div className="stat">
            <strong>
              {data.rows.reduce((sum, r) => sum + r.progress.puzzlesSolved.length, 0)}
            </strong>
            <span>puzzles solved</span>
          </div>
          <div className="stat">
            <strong>
              {data.rows.reduce((sum, r) => sum + r.progress.raceRuns, 0)}
            </strong>
            <span>races run</span>
          </div>
          <div className="stat">
            <strong>
              {data.rows.filter((r) => r.progress.assessment).length}
            </strong>
            <span>assessments taken</span>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>Activity, last 12 weeks</h2>
        <div className="heatmap" aria-label="Daily activity heatmap">
          {data.days.map((day) => (
            <span
              key={day.key}
              className="heat-cell"
              title={`${day.key}: ${day.count} actions`}
              style={{
                background:
                  day.count === 0
                    ? "#0d0b0a"
                    : `rgba(209, 103, 31, ${0.28 + 0.72 * (day.count / maxDay)})`,
              }}
            />
          ))}
        </div>
        <p className="muted">Darker means more learning actions that day.</p>
      </section>

      <section className="grid">
        <div className="card">
          <h2>Gate usage</h2>
          {Object.keys(data.gateUsage).length === 0 ? (
            <p className="muted">No gates placed yet. Try the Studio tab.</p>
          ) : (
            Object.entries(data.gateUsage)
              .sort((a, b) => b[1] - a[1])
              .map(([gate, count]) => (
                <div className="bar-row" key={gate}>
                  <span className="bar-label">{gate}</span>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${(count / maxGate) * 100}%` }}
                    />
                  </div>
                  <span className="bar-value">{count}</span>
                </div>
              ))
          )}
        </div>
        <div className="card">
          <h2>Module completion funnel</h2>
          {data.moduleCounts.map(({ module, count }) => (
            <div className="bar-row skill-row" key={module.id}>
              <span>
                {module.number}. {module.title}
              </span>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{
                    width: `${(count / Math.max(1, data.rows.length)) * 100}%`,
                  }}
                />
              </div>
              <span className="bar-value">{count}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Users</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th><th>Email</th><th>Role</th>
                <th>Modules</th><th>Puzzles</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row) => (
                <tr key={row.email}>
                  <td>{row.name}</td>
                  <td>{row.email}</td>
                  <td>{row.role}</td>
                  <td>{row.progress.completedModules.length}</td>
                  <td>{row.progress.puzzlesSolved.length}</td>
                  <td>{row.progress.activity.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
