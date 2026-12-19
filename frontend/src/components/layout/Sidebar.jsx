const NAV = [
  { id: "studio", icon: "CB", label: "Circuit Builder" },
  { id: "learn", icon: "24", label: "Modules" },
  { id: "roadmap", icon: "RM", label: "My Roadmap" },
  { id: "skills", icon: "SK", label: "Skill Map" },
  { id: "achievements", icon: "AC", label: "Achievements" },
  { id: "race", icon: "QR", label: "Quantum Race" },
  { id: "puzzles", icon: "PZ", label: "Circuit Puzzles" },
  { id: "admin", icon: "AD", label: "Admin" },
];

import { dailyStreak, totalXp } from "../../services/gamification.js";

export default function Sidebar({ tab, setTab, user, completed, onToggleAuth, progress }) {
  const knowledge = Math.round((completed / 24) * 100);
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-mark" aria-hidden="true">Q</span> QubitTouch
      </div>
      <p className="sidebar-tag">Build circuits. Compare simulators. Learn quantum by touch.</p>

      <div className="sidebar-profile">
        <div className="sidebar-avatar">
          {(user?.name || "G").slice(0, 1).toUpperCase()}
        </div>
        <div>
          <div className="sidebar-user-name">{user ? user.name : "Guest learner"}</div>
          <div className="sidebar-user-role">{user?.role || "student"}</div>
        </div>
      </div>

      <nav className="sidebar-nav" aria-label="QubitTouch sections">
        {NAV.map((item) => (
          <button
            key={item.id}
            className={tab === item.id ? "sidebar-link active" : "sidebar-link"}
            onClick={() => setTab(item.id)}
          >
            <span className="icon" aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-foot">
        <div className="muted">Knowledge score</div>
        <div className="knowledge">{knowledge}%</div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${knowledge}%` }} />
        </div>
        <p className="muted">{completed}/24 modules done</p>
        {progress ? (
          <p className="muted">
            {totalXp(progress)} XP · {dailyStreak(progress)} day streak
          </p>
        ) : null}
        <button className="sidebar-login" onClick={onToggleAuth}>
          {user ? user.name : "Log in"}
        </button>
      </div>
    </aside>
  );
}
