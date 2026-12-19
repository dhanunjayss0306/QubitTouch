import { useEffect, useState } from "react";
import { PROJECTS } from "../data/projects.js";
import { IconArrowRight } from "../components/ui/Icons.jsx";

const STORAGE_KEY = "qubittouch.projects.v1";

function loadChecks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

/* Pure frontend mini-projects workbench — zero APIs needed. */
export default function Projects({ onLoadProject }) {
  const [checks, setChecks] = useState(loadChecks);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checks));
    } catch {
      // ignore storage errors
    }
  }, [checks]);

  const toggle = (projId, stepIdx) => {
    const key = `${projId}:${stepIdx}`;
    setChecks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resetProject = (projId) => {
    setChecks((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((k) => {
        if (k.startsWith(`${projId}:`)) delete next[k];
      });
      return next;
    });
  };

  const totalSteps = PROJECTS.reduce((sum, p) => sum + p.steps.length, 0);
  const doneSteps = PROJECTS.reduce(
    (sum, p) => sum + p.steps.filter((_, i) => checks[`${p.id}:${i}`]).length,
    0,
  );
  const pct = Math.round((doneSteps / totalSteps) * 100);

  return (
    <div className="page-enter">
      <section className="card">
        <div className="row between" style={{ marginBottom: 8 }}>
          <div>
            <div className="card-eyebrow">Hands-On Builds · Offline</div>
            <h2 style={{ marginBottom: 4 }}>Mini Projects</h2>
          </div>
          <span className="tag" style={{ fontSize: "0.78rem" }}>
            {doneSteps} / {totalSteps} steps ({pct}%)
          </span>
        </div>
        <p className="muted" style={{ marginBottom: 10 }}>
          Build six small circuits directly inside Circuit Studio. Checklists
          save locally in this browser with zero external APIs required.
        </p>
        <div className="bar-track">
          <div className="bar-fill" style={{ width: `${pct}%` }} />
        </div>
      </section>

      <section className="grid">
        {PROJECTS.map((proj) => {
          const done = proj.steps.filter((_, i) => checks[`${proj.id}:${i}`]).length;
          const allDone = done === proj.steps.length;
          return (
            <article className="card" key={proj.id} style={{ marginBottom: 0, display: "flex", flexDirection: "column", gap: 10 }}>
              <div className="row between" style={{ marginBottom: 0 }}>
                <span className="tag">{proj.level} · {proj.numQubits}Q</span>
                <span className="muted" style={{ fontSize: "0.78rem", fontWeight: 600 }}>
                  {allDone ? "Complete" : `${done}/${proj.steps.length} done`}
                </span>
              </div>

              <h3 style={{ margin: "2px 0 0" }}>{proj.title}</h3>
              <p className="muted" style={{ margin: 0, fontSize: "0.88rem" }}>{proj.goal}</p>

              <p className="mono" style={{ margin: 0, fontSize: "0.78rem" }}>
                Starter: {proj.starterGates.map((g) => g.name).join(" → ")}
              </p>

              <div style={{ display: "grid", gap: 6, marginTop: 2 }}>
                {proj.steps.map((step, i) => {
                  const checked = Boolean(checks[`${proj.id}:${i}`]);
                  return (
                    <label
                      key={step}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 8,
                        fontWeight: 400,
                        fontSize: "0.86rem",
                        textTransform: "none",
                        letterSpacing: 0,
                        color: checked ? "var(--text-muted)" : "var(--text-secondary)",
                        textDecoration: checked ? "line-through" : "none",
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(proj.id, i)}
                        style={{ minHeight: 0, width: 16, height: 16, marginTop: 2, accentColor: "var(--accent)", flex: "0 0 16px" }}
                      />
                      <span>{step}</span>
                    </label>
                  );
                })}
              </div>

              <div className="row between" style={{ marginTop: "auto", paddingTop: 10, marginBottom: 0 }}>
                <button
                  type="button"
                  className="primary"
                  onClick={() => onLoadProject(proj.numQubits, proj.starterGates)}
                >
                  <span>Build in Studio</span>
                  <IconArrowRight width={14} height={14} />
                </button>
                {done > 0 ? (
                  <button type="button" className="ghost" onClick={() => resetProject(proj.id)}>
                    Reset
                  </button>
                ) : null}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
