import { useState } from "react";
import Studio from "./pages/Studio.jsx";
import Learn from "./pages/Learn.jsx";
import Roadmap from "./pages/Roadmap.jsx";
import Skills from "./pages/Skills.jsx";
import Achievements from "./pages/Achievements.jsx";
import Race from "./pages/Race.jsx";
import Puzzles from "./pages/Puzzles.jsx";
import Admin from "./pages/Admin.jsx";
import AuthPanel from "./components/layout/AuthPanel.jsx";
import Header from "./components/layout/Header.jsx";
import TabNav from "./components/layout/TabNav.jsx";
import Footer from "./components/layout/Footer.jsx";
import { useQubitTouch } from "./hooks/useQubitTouch.js";

export default function App() {
  const { user, setUser, progress, update, logEvent } = useQubitTouch();
  const [tab, setTab] = useState("studio");
  const [showAuth, setShowAuth] = useState(false);

  return (
    <div className="page">
      <Header
        user={user}
        completed={progress.completedModules.length}
        onToggleAuth={() => setShowAuth((s) => !s)}
      />
      {showAuth ? <AuthPanel user={user} setUser={setUser} /> : null}
      <TabNav tab={tab} setTab={setTab} />
      {tab === "studio" ? <Studio onEvent={logEvent} /> : null}
      {tab === "learn" ? <Learn progress={progress} update={update} /> : null}
      {tab === "skills" ? <Skills progress={progress} /> : null}
      {tab === "achievements" ? <Achievements progress={progress} /> : null}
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
      <Footer />
    </div>
  );
}
