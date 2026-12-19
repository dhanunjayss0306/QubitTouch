// Targets are probability distributions checked against the real
// Qiskit result, so any circuit that reaches the state passes.
export const PUZZLES = [
  {
    id: "p1", optimal: 1, level: 1, title: "Flip it",
    goal: "Make |10⟩ with 100% probability. Labels read q0 first.",
    target: { "10": 1 },
    hints: ["One gate flips a qubit.", "X on q0."],
  },
  {
    id: "p2", optimal: 1, level: 2, title: "Coin toss",
    goal: "Put q0 in superposition: 50% |00⟩ and 50% |10⟩.",
    target: { "00": 0.5, "10": 0.5 },
    hints: ["One gate creates superposition.", "H on q0."],
  },
  {
    id: "p3", optimal: 2, level: 3, title: "Bell pair",
    goal: "Entangle both qubits: 50% |00⟩ and 50% |11⟩, nothing else.",
    target: { "00": 0.5, "11": 0.5 },
    hints: [
      "Superposition first, then link the qubits.",
      "H on q0, then CNOT with control q0 and target q1.",
    ],
  },
  {
    id: "p4", optimal: 3, level: 4, title: "Anti-Bell",
    goal: "50% |01⟩ and 50% |10⟩: the qubits always disagree.",
    target: { "01": 0.5, "10": 0.5 },
    hints: [
      "Build a Bell pair, then flip one qubit.",
      "H q0, CNOT q0 to q1, then X on q1.",
    ],
  },
  {
    id: "p5", optimal: 2, level: 5, title: "Both coins",
    goal: "Every outcome equally likely: 25% each.",
    target: { "00": 0.25, "01": 0.25, "10": 0.25, "11": 0.25 },
    hints: [
      "Each qubit needs its own superposition.",
      "H on q0 and H on q1. No CNOT.",
    ],
  },
  {
    id: "p6", optimal: 2, level: 6, title: "Grover's answer",
    goal: "Make |11⟩ certain using superposition and entanglement ideas: 100% |11⟩.",
    target: { "11": 1 },
    hints: [
      "Two flips, or one flip plus a CNOT.",
      "X on q0, then CNOT control q0 target q1.",
    ],
  },
];

export const PUZZLE_GATES = ["H", "X", "Z", "CNOT", "CZ"];

