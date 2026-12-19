import { useMemo, useState } from "react";
import { MODULES, competencyLabel } from "../data/curriculum.js";

const LEVELS = ["All", "Beginner", "Intermediate", "Advanced", "Expert"];

export default function Learn({ progress, update }) {
  const [level, setLevel] = useState("All");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);
  const done = new Set(progress.completedModules);
  const percent = Math.round((done.size / MODULES.length) * 100);

  const visible = useMemo(
    () =>
      MODULES.filter(
        (m) =>
          (level === "All" || m.level === level) &&
          `${m.title} ${m.summary} ${competencyLabel(m.competency)}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [level, query],
  );

  const toggleComplete = (module) =>
    update(
      (next) => {
        const has = next.completedModules.includes(module.id);
        next.completedModules = has
          ? next.completedModules.filter((id) => id !== module.id)
          : [...next.completedModules, module.id];
        const current = next.skills[module.competency] || 0;
        next.skills[module.competency] = Math.max(
          0,
          Math.min(100, current + (has ? -15 : 15)),
        );
        return next;
      },
      { type: "module", detail: module.id },
    );

  const rateConfidence = (module, score) =>
    update(
      (next) => {
        next.moduleScores[module.id] = score;
        next.skills[module.competency] = Math.max(
          next.skills[module.competency] || 0,
          score * 20,
        );
        return next;
      },
      { type: "module-score", detail: module.id },
    );

  return (
    <div>
      <section className="card">
        <h2>24-module curriculum</h2>
        <p className="muted">
          Beginner to expert, in order. Open a module, study its topics,
          try the idea in the Studio tab, then mark it complete. Your
          skill map grows as you finish modules.
        </p>
        <div className="bar-track" aria-label={`Curriculum ${percent}% complete`}>
          <div className="bar-fill" style={{ width: `${percent}%` }} />
        </div>
        <p>
          <strong>{done.size} of {MODULES.length}</strong> modules complete
          ({percent}%)
        </p>
        <div className="row">
          <label>
            Level
            <select value={level} onChange={(e) => setLevel(e.target.value)}>
              {LEVELS.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          <label>
            Search
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="entanglement, Qiskit, noise..."
            />
          </label>
        </div>
      </section>

      <section className="module-grid">
        {visible.map((module) => {
          const isDone = done.has(module.id);
          const isOpen = openId === module.id;
          return (
            <article className="card module" key={module.id}>
              <p className="muted">
                Module {module.number} · {module.level} · {module.minutes} min
              </p>
              <h3>{module.title}</h3>
              <p>{module.summary}</p>
              <p className="tag">{competencyLabel(module.competency)}</p>
              {isOpen ? (
                <>
                  <ul>
                    {module.topics.map((topic) => (
                      <li key={topic}>{topic}</li>
                    ))}
                  </ul>
                  <p className="muted">
                    Confidence after studying (1 low, 5 high):
                  </p>
                  <div className="row">
                    {[1, 2, 3, 4, 5].map((score) => (
                      <button
                        key={score}
                        className={
                          progress.moduleScores[module.id] === score
                            ? "gate selected"
                            : "gate"
                        }
                        onClick={() => rateConfidence(module, score)}
                      >
                        {score}
                      </button>
                    ))}
                  </div>
                </>
              ) : null}
              <div className="row">
                <button onClick={() => setOpenId(isOpen ? null : module.id)}>
                  {isOpen ? "Close" : "Open module"}
                </button>
                <button
                  className={isDone ? "" : "primary"}
                  onClick={() => toggleComplete(module)}
                >
                  {isDone ? "Completed, undo" : "Mark complete"}
                </button>
              </div>
            </article>
          );
        })}
      </section>
      {visible.length === 0 ? (
        <p className="muted">No modules match that search.</p>
      ) : null}
    </div>
  );
}
