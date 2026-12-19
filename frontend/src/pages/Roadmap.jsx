import { useState } from "react";
import { MODULES, competencyLabel } from "../data/curriculum.js";
import { GOALS, QUESTIONS, buildRoadmap } from "../data/assessment.js";

export default function Roadmap({ progress, update, goLearn }) {
  const [goal, setGoal] = useState(progress.assessment?.goal || "algorithms");
  const [answers, setAnswers] = useState({});
  const answered = Object.keys(answers).length;
  const roadmapModules = progress.roadmap
    .map((id) => MODULES.find((m) => m.id === id))
    .filter(Boolean);

  const submit = () => {
    const skills = {};
    QUESTIONS.forEach(([competency, , , correct], index) => {
      skills[competency] = answers[index] === correct ? 70 : 20;
    });
    update(
      (next) => {
        for (const [id, value] of Object.entries(skills)) {
          next.skills[id] = Math.max(next.skills[id] || 0, value);
        }
        next.assessment = {
          goal,
          answers,
          score: QUESTIONS.filter((q, i) => answers[i] === q[3]).length,
          takenAt: new Date().toISOString(),
        };
        next.roadmap = buildRoadmap(next.skills, goal);
        return next;
      },
      { type: "assessment", detail: goal },
    );
  };

  return (
    <div>
      <section className="card">
        <h2>Assessment and personalised roadmap</h2>
        <p className="muted">
          Fourteen questions, one per competency. Your answers set the
          skill map, and the roadmap orders all 24 modules so your weak
          areas and your goal come first at each level.
        </p>
        <label>
          Your goal
          <select value={goal} onChange={(e) => setGoal(e.target.value)}>
            {GOALS.map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        </label>
        {QUESTIONS.map(([competency, question, options], index) => (
          <fieldset className="quiz" key={competency}>
            <legend>
              {index + 1}. {question}{" "}
              <span className="muted">({competencyLabel(competency)})</span>
            </legend>
            {options.map((option, optionIndex) => (
              <label className="quiz-option" key={option}>
                <input
                  type="radio"
                  name={`q-${index}`}
                  checked={answers[index] === optionIndex}
                  onChange={() =>
                    setAnswers((a) => ({ ...a, [index]: optionIndex }))
                  }
                />
                {option}
              </label>
            ))}
          </fieldset>
        ))}
        <button
          className="primary"
          disabled={answered < QUESTIONS.length}
          onClick={submit}
        >
          Build my roadmap ({answered}/{QUESTIONS.length} answered)
        </button>
        {progress.assessment ? (
          <p>
            Last assessment: {progress.assessment.score}/{QUESTIONS.length}{" "}
            correct, goal {competencyLabel(progress.assessment.goal)}.
          </p>
        ) : null}
      </section>

      {roadmapModules.length ? (
        <section className="card">
          <h2>Your roadmap</h2>
          <ol className="roadmap">
            {roadmapModules.map((module) => (
              <li key={module.id}>
                <strong>{module.title}</strong>{" "}
                <span className="muted">
                  {module.level} · {competencyLabel(module.competency)} ·{" "}
                  {module.minutes} min
                  {progress.completedModules.includes(module.id)
                    ? " · done"
                    : ""}
                </span>
              </li>
            ))}
          </ol>
          <button className="primary" onClick={goLearn}>
            Start in Learn
          </button>
        </section>
      ) : null}
    </div>
  );
}

