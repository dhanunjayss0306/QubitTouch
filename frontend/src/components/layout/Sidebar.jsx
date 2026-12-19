import {
  IconAtom,
  IconAward,
  IconBook,
  IconCircuit,
  IconCpu,
  IconHome,
  IconPuzzle,
  IconRadar,
  IconRoute,
  IconSettings,
  IconTarget,
  IconZap,
} from "../ui/Icons.jsx";

export const NAV_GROUPS = [
  {
    label: "Workspace",
    items: [
      { id: "home", Icon: IconHome, label: "Overview" },
      { id: "studio", Icon: IconCircuit, label: "Circuit Studio" },
      { id: "algorithms", Icon: IconCpu, label: "Algorithms Lab" },
      { id: "challenges", Icon: IconTarget, label: "Challenges" },
    ],
  },
  {
    label: "Interactive Labs",
    items: [
      { id: "puzzles", Icon: IconPuzzle, label: "Circuit Puzzles", badge: "6" },
      { id: "race", Icon: IconZap, label: "Quantum Race", badge: "6" },
      { id: "projects", Icon: IconTarget, label: "Projects", badge: "6" },
    ],
  },
  {
    label: "Learning Path",
    items: [
      { id: "learn", Icon: IconBook, label: "Curriculum", badge: "24" },
      { id: "roadmap", Icon: IconRoute, label: "My Roadmap" },
      { id: "skills", Icon: IconRadar, label: "Skill Map" },
      { id: "achievements", Icon: IconAward, label: "Achievements", badge: "12" },
    ],
  },
  {
    label: "System",
    items: [{ id: "admin", Icon: IconSettings, label: "Admin Analytics", adminOnly: true }],
  },
];

import { dailyStreak, totalXp } from "../../services/gamification.js";

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export default function Sidebar({
  tab,
  setTab,
  user,
  completed,
  onToggleAuth,
  mobileOpen,
  onCloseMobile,
  progress,
}) {
  const knowledge = Math.round((completed / 24) * 100);

  const pick = (id) => {
    setTab(id);
    onCloseMobile?.();
  };

  return (
    <>
      <button
        type="button"
        className={mobileOpen ? "sidebar-backdrop open" : "sidebar-backdrop"}
        onClick={onCloseMobile}
        aria-label="Close navigation menu"
      />
      <aside className={mobileOpen ? "sidebar open" : "sidebar"}>
        <button
          type="button"
          className="sidebar-brand"
          onClick={() => pick("home")}
          aria-label="Go to QubitTouch overview"
        >
          <span className="brand-orb">
            <IconAtom width={20} height={20} />
          </span>
          <span className="sidebar-logo">QubitTouch</span>
        </button>
        <p className="sidebar-tag">
          Build circuits. Compare simulators. Learn quantum by touch.
        </p>

        <div className="sidebar-profile">
          <div className="sidebar-avatar">
            {(user?.name || "G").slice(0, 1).toUpperCase()}
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="sidebar-user-name">
              {user ? user.name : "Guest learner"}
            </div>
            <div className="sidebar-user-role">
              {user?.role || "local demo"}
            </div>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="QubitTouch sections">
          {NAV_GROUPS.map((group) => {
            const visible = group.items.filter(
              (item) => !item.adminOnly || user?.role === "admin",
            );
            if (!visible.length) return null;
            return (
              <div key={group.label}>
                <div className="nav-section-label">{group.label}</div>
                {visible.map(({ id, Icon, label, badge }) => (
                  <button
                    key={id}
                    type="button"
                    className={tab === id ? "sidebar-link active" : "sidebar-link"}
                    onClick={() => pick(id)}
                  >
                    <span className="icon">
                      <Icon />
                    </span>
                    <span>{label}</span>
                    {badge ? <span className="nav-pill-count">{badge}</span> : null}
                  </button>
                ))}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-foot">
          <div className="knowledge-row">
            <span className="muted" style={{ fontSize: "0.78rem" }}>Knowledge score</span>
            <span className="knowledge">{knowledge}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${knowledge}%` }} />
          </div>
          <p className="muted" style={{ fontSize: "0.76rem", marginTop: 6, marginBottom: 4 }}>
            {completed} / 24 modules complete
          </p>
          {progress ? (
            <p className="muted" style={{ fontSize: "0.74rem", marginTop: 0, marginBottom: 8, fontFamily: "var(--font-mono)" }}>
              {totalXp(progress)} XP · {dailyStreak(progress)} day streak
            </p>
          ) : null}
          <button type="button" className="sidebar-login" onClick={onToggleAuth}>
            {user ? "Account settings" : "Sign in / Profile"}
          </button>
        </div>
      </aside>
    </>
  );
}
