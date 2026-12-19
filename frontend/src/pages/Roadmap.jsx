import { useState } from "react";
import { MODULES, competencyLabel } from "../data/curriculum.js";

// One question per competency: 14 answers draw the whole skill map.
const QUESTIONS = [
  ["math", "What must the squared magnitudes of all amplitudes add up to?",
    ["0", "1", "The number of qubits"], 1],
  ["qubits", "After an H gate on |0>, measuring gives...",
    ["Always 0", "Always 1", "0 or 1, 50/50"], 2],
  ["gates", "Which gate flips |0> to |1> and |1> to |0>?",
    ["H", "X", "Z"], 1],
  ["entanglement", "H on q0 then CNOT q0 to q1 produces...",
    ["Only |00>", "50% |00> and 50% |11>", "25% of every state"], 1],
  ["measurement", "With 1024 shots of a fair 50/50 state, counts are...",
    ["Exactly 512 and 512", "Near 512 each, with wobble", "All one outcome"], 1],
  ["qiskit", "In Qiskit, AerSimulator is used to...",
    ["Draw logos", "Run circuits on a simulator", "Book hardware time"], 1],
  ["algorithms", "Deutsch-Jozsa decides constant vs balanced in...",
    ["One query", "Half the inputs", "Every input"], 0],
  ["search", "Grover search over N items needs about...",
    ["N steps", "Square root of N steps", "Log N steps"], 1],
  ["qml", "A quantum feature map...",
    ["Encodes data into a quantum state", "Deletes training data", "Replaces the loss function"], 0],
  ["noise", "Depolarising noise makes probability bars...",
    ["Sharper", "Blur toward uniform", "Disappear"], 1],
  ["hardware", "Superconducting qubits are kept...",
    ["At room temperature", "Near absolute zero", "In orbit"], 1],
  ["crypto", "Shor's algorithm threatens RSA because it...",
    ["Guesses passwords", "Factors large numbers fast", "Breaks AES keys directly"], 1],
  ["simulation", "VQE uses a classical optimiser to...",
    ["Tune circuit parameters", "Cool the hardware", "Write the paper"], 0],
  ["applications", "Quantum speedup is best expected for...",
    ["Word processing", "Structured problems like factoring and simulation", "Every program"], 1],
];

const GOALS = [
  ["algorithms", "Understand quantum algorithms"],
  ["qiskit", "Program with Qiskit"],
  ["qml", "Quantum machine learning"],
  ["hardware", "Work on quantum hardware"],
  ["crypto", "Quantum security"],
  ["applications", "Build a quantum product"],
];

function buildRoadmap(skills, goal) {
  const levelRank = { Beginner: 0, Intermediate: 1, Advanced: 2, Expert: 3 };
  return [...MODULES]
    .sort((a, b) => {
      const weakA = skills[a.competency] ?? 0;
      const weakB = skills[b.competency] ?? 0;
      const goalA = a.competency === goal ? -25 : 0;
      const goalB = b.competency === goal ? -25 : 0;
      return (
        levelRank[a.level] - levelRank[b.level] ||
        weakA + goalA - (weakB + goalB) ||
        a.number - b.number
      );
    })
    .map((m) => m.id);
}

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

