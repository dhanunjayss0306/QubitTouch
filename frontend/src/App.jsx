import { useState } from "react";
import Studio from "./Studio.jsx";
import Auth from "./Auth.jsx";
import Learn from "./pages/Learn.jsx";
import Roadmap from "./pages/Roadmap.jsx";
import Skills from "./pages/Skills.jsx";
import Achievements from "./pages/Achievements.jsx";
import Race from "./pages/Race.jsx";
import Puzzles from "./pages/Puzzles.jsx";
import Admin from "./pages/Admin.jsx";
import { useQubitTouch } from "./hooks/useQubitTouch.js";

const TABS = [
  { id: "studio", label: "Studio" },
  { id: "learn", label: "Learn" },
  { id: "roadmap", label: "Roadmap" },
  { id: "skills", label: "Skill map" },
  { id: "achievements", label: "Achievements" },
  { id: "race", label: "Race" },
  { id: "puzzles", label: "Puzzles" },
  { id: "admin", label: "Admin" },
];

export default function App() {
  const { user, setUser, progress, update, logEvent } = useQubitTouch();
  const [tab, setTab] = useState("studio");
  const [showAuth, setShowAuth] = useState(false);

  return (
    <div className="page">
      <header>
        <div>
          <h1>QubitTouch Studio</h1>
          <p>Build circuits. Compare simulators. Learn quantum by touch.</p>
        </div>
        <div className="row">
          <span className="status">
            {progress.completedModules.length}/24 modules done
          </span>
          <button onClick={() => setShowAuth((s) => !s)}>
            {user ? user.name : "Log in"}
          </button>
        </div>
      </header>

      {showAuth ? <Auth user={user} setUser={setUser} /> : null}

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

      {tab === "studio" ? <Studio onEvent={logEvent} /> : null}
      {tab === "learn" ? (
        <Learn progress={progress} update={update} />
      ) : null}
      {tab === "skills" ? <Skills progress={progress} /> : null}
      {tab === "achievements" ? (
        <Achievements progress={progress} />
      ) : null}
      {tab === "race" ? <Race onEvent={logEvent} /> : null}
      {tab === "puzzles" ? (
        <Puzzles progress={progress} update={update} />
      ) : null}
      {tab === "admin" ? <Admin user={user} /> : null}
      {tab === "roadmap" ? (
        <Roadmap
          progress={progress}
          update={update}
          goLearn={() => setTab("learn")}
        />
      ) : null}

      <footer>
        QubitTouch Studio, CH-68. Every simulation runs on IBM Qiskit and
        Qiskit Aer in the backend. Accounts and progress stay in this
        browser.
      </footer>
    </div>
  );
}
