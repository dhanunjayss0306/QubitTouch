import { MODULES } from "./curriculum.js";

// One question per competency: 14 answers draw the whole skill map.
export const QUESTIONS = [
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

export const GOALS = [
  ["algorithms", "Understand quantum algorithms"],
  ["qiskit", "Program with Qiskit"],
  ["qml", "Quantum machine learning"],
  ["hardware", "Work on quantum hardware"],
  ["crypto", "Quantum security"],
  ["applications", "Build a quantum product"],
];

export function buildRoadmap(skills, goal) {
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

