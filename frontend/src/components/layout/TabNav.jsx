export const TABS = [
  { id: "studio", label: "Studio" },
  { id: "learn", label: "Learn" },
  { id: "roadmap", label: "Roadmap" },
  { id: "skills", label: "Skill map" },
  { id: "achievements", label: "Achievements" },
  { id: "race", label: "Race" },
  { id: "puzzles", label: "Puzzles" },
  { id: "admin", label: "Admin" },
];

export default function TabNav({ tab, setTab }) {
  return (
    <nav className="tabs" aria-label="QubitTouch sections">
      {TABS.map((item) => (
        <button
          key={item.id}
          className={tab === item.id ? "tab selected" : "tab"}
          onClick={() => setTab(item.id)}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
