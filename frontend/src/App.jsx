import { useEffect, useState } from "react";
import Home from "./pages/Home.jsx";
import Studio from "./pages/Studio.jsx";
import Algorithms from "./pages/Algorithms.jsx";
import Challenges from "./pages/Challenges.jsx";
import Learn from "./pages/Learn.jsx";
import Roadmap from "./pages/Roadmap.jsx";
import Skills from "./pages/Skills.jsx";
import Achievements from "./pages/Achievements.jsx";
import Race from "./pages/Race.jsx";
import Puzzles from "./pages/Puzzles.jsx";
import Projects from "./pages/Projects.jsx";
import Admin from "./pages/Admin.jsx";
import AuthPanel from "./components/layout/AuthPanel.jsx";
import Sidebar, { ALL_NAV_ITEMS } from "./components/layout/Sidebar.jsx";
import Footer from "./components/layout/Footer.jsx";
import QuantumBackdrop from "./components/effects/QuantumBackdrop.jsx";
import FloatingTutor from "./components/tutor/FloatingTutor.jsx";
import QubitGuide from "./components/guide/QubitGuide.jsx";
import { IconMenu } from "./components/ui/Icons.jsx";
import { useQubitTouch } from "./hooks/useQubitTouch.js";
import { circuitFromUrl } from "./data/presets.js";
import { api } from "./services/api.js";

const GUIDE_PAGES = new Set(["studio", "algorithms", "challenges", "puzzles", "race"]);

export default function App() {
  const { user, setUser, progress, update, logEvent } = useQubitTouch();
  const [tab, setTab] = useState(() =>
    new URLSearchParams(window.location.search).has("circuit") ? "studio" : "home",
  );
  const [mode, setMode] = useState(() => {
    try {
      return localStorage.getItem("qubittouch.mode") || "learn";
    } catch {
      return "learn";
    }
  });
  const [showAuth, setShowAuth] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [health, setHealth] = useState(null);
  const [tutorHint, setTutorHint] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem("qubittouch.mode", mode);
    } catch {
      // ignore storage errors
    }
  }, [mode]);

  // Shared circuit state across Studio, Algorithms Lab, and Challenges
  const [initialCircuit] = useState(circuitFromUrl);
  const [numQubits, setNumQubits] = useState(initialCircuit.numQubits);
  const [gates, setGates] = useState(initialCircuit.gates);

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth(null));
  }, []);

  useEffect(() => {
    if (tab === "admin" && user?.role !== "admin") setTab("home");
  }, [tab, user?.role]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [tab]);

  useEffect(() => {
    const items = document.querySelectorAll(
      ".main-content .card, .main-content .auth-card",
    );
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 },
    );
    items.forEach((item) => {
      item.classList.add("reveal");
      observer.observe(item);
    });
    return () => observer.disconnect();
  }, [tab, showAuth]);

  const activeNav = ALL_NAV_ITEMS.find((item) => item.id === tab);

  const loadAlgorithmIntoStudio = (algoGates) => {
    setNumQubits(2);
    setGates(algoGates);
    setTab("studio");
  };

  const loadProjectIntoStudio = (qubits, starterGates) => {
    setNumQubits(qubits);
    setGates(starterGates);
    setTab("studio");
  };

  return (
    <>
      <QuantumBackdrop />

      <div className="app-layout">
        <Sidebar
          tab={tab}
          setTab={setTab}
          user={user}
          progress={progress}
          completed={progress.completedModules.length}
          onToggleAuth={() => setShowAuth((s) => !s)}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />

        <div className="main-shell">
          <header className="topbar">
            <div className="topbar-left">
              <button
                type="button"
                className="mobile-menu-btn"
                onClick={() => setMobileOpen((o) => !o)}
                aria-label="Toggle navigation menu"
              >
                <IconMenu />
              </button>
              <div style={{ minWidth: 0 }}>
                <div className="topbar-crumb">QubitTouch Studio</div>
                <div className="topbar-title">{activeNav?.label || "Overview"}</div>
              </div>
            </div>
            <div className="topbar-right">
              {GUIDE_PAGES.has(tab) ? (
                <div className="mode-toggle" role="group" aria-label="Workspace mode">
                  <button
                    type="button"
                    className={mode === "learn" ? "mode-btn active" : "mode-btn"}
                    onClick={() => setMode("learn")}
                  >
                    Learn
                  </button>
                  <button
                    type="button"
                    className={mode === "play" ? "mode-btn active" : "mode-btn"}
                    onClick={() => setMode("play")}
                  >
                    Play
                  </button>
                </div>
              ) : null}
              <span className={`status ${health ? "online" : "offline"}`}>
                <span className="status-dot" />
                {health?.qiskit_version
                  ? `Qiskit ${health.qiskit_version} connected`
                  : "Qiskit API unavailable"}
              </span>
            </div>
          </header>

          <main className="main-content">
            {showAuth ? <AuthPanel user={user} setUser={setUser} /> : null}

            {GUIDE_PAGES.has(tab) && mode === "learn" ? (
              <QubitGuide
                key={tab}
                page={tab}
                onSwitchPlay={() => setMode("play")}
              />
            ) : null}

            {tab === "home" ? (
              <Home goTab={setTab} progress={progress} health={health} />
            ) : null}

            {tab === "studio" ? (
              <Studio
                numQubits={numQubits}
                setNumQubits={setNumQubits}
                gates={gates}
                setGates={setGates}
                onEvent={logEvent}
                onTutorHint={(label, text) =>
                  setTutorHint({ id: Date.now(), label, text })
                }
              />
            ) : null}

            {tab === "algorithms" ? (
              <Algorithms onLoadIntoStudio={loadAlgorithmIntoStudio} />
            ) : null}

            {tab === "challenges" ? (
              <Challenges
                gates={gates}
                numQubits={numQubits}
                onEvent={logEvent}
                onOpenStudio={() => setTab("studio")}
              />
            ) : null}

            {tab === "learn" ? (
              <div className="page-enter">
                <Learn progress={progress} update={update} />
              </div>
            ) : null}

            {tab === "roadmap" ? (
              <div className="page-enter">
                <Roadmap
                  progress={progress}
                  update={update}
                  goLearn={() => setTab("learn")}
                />
              </div>
            ) : null}

            {tab === "skills" ? (
              <div className="page-enter">
                <Skills progress={progress} />
              </div>
            ) : null}

            {tab === "achievements" ? (
              <div className="page-enter">
                <Achievements progress={progress} />
              </div>
            ) : null}

            {tab === "race" ? (
              <div className="page-enter">
                <Race onEvent={logEvent} progress={progress} update={update} />
              </div>
            ) : null}

            {tab === "puzzles" ? (
              <div className="page-enter">
                <Puzzles progress={progress} update={update} />
              </div>
            ) : null}

            {tab === "projects" ? (
              <Projects onLoadProject={loadProjectIntoStudio} />
            ) : null}

            {tab === "admin" && user?.role === "admin" ? (
              <div className="page-enter">
                <Admin user={user} />
              </div>
            ) : null}

            <Footer />
          </main>
        </div>
      </div>

      <FloatingTutor externalMessage={tutorHint} />
    </>
  );
}
