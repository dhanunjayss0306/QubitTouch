import { useEffect, useState } from "react";
import Studio from "./pages/Studio.jsx";
import Learn from "./pages/Learn.jsx";
import Roadmap from "./pages/Roadmap.jsx";
import Skills from "./pages/Skills.jsx";
import Achievements from "./pages/Achievements.jsx";
import Race from "./pages/Race.jsx";
import Puzzles from "./pages/Puzzles.jsx";
import Admin from "./pages/Admin.jsx";
import AuthPanel from "./components/layout/AuthPanel.jsx";
import Sidebar from "./components/layout/Sidebar.jsx";
import Footer from "./components/layout/Footer.jsx";
import { useQubitTouch } from "./hooks/useQubitTouch.js";

export default function App() {
  const { user, setUser, progress, update, logEvent } = useQubitTouch();
  const [tab, setTab] = useState("studio");
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    const items = document.querySelectorAll(".main-content .card, .main-content .auth-card");
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }),
      { threshold: 0.08 }
    );
    items.forEach((item) => { item.classList.add("reveal"); observer.observe(item); });
    return () => observer.disconnect();
  }, [tab, showAuth]);

  return (
    <div className="app-layout">
      <Sidebar
        progress={progress}
        tab={tab}
        setTab={setTab}
        user={user}
        completed={progress.completedModules.length}
        onToggleAuth={() => setShowAuth((s) => !s)}
      />
      <main className="main-content">
      {showAuth ? <AuthPanel user={user} setUser={setUser} /> : null}
      {tab === "studio" ? <Studio onEvent={logEvent} progress={progress} update={update} /> : null}
      {tab === "learn" ? <Learn progress={progress} update={update} /> : null}
      {tab === "skills" ? <Skills progress={progress} /> : null}
      {tab === "achievements" ? <Achievements progress={progress} /> : null}
      {tab === "race" ? <Race onEvent={logEvent} progress={progress} update={update} /> : null}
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
      </main>
    </div>
  );
}
