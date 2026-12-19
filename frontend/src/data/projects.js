/* Hands-on frontend-only mini projects — zero external APIs required.
   Each project gives a goal, short build steps, and a starter circuit
   that loads directly into Circuit Studio. */

export const PROJECTS = [
  {
    id: "coin-flip",
    level: "Starter",
    title: "True Quantum Coin Flip",
    goal: "Create a 1-qubit fair coin and sample random bits using superposition.",
    numQubits: 1,
    starterGates: [{ name: "H", target: 0 }],
    steps: [
      "Open the 1-qubit starter in Circuit Studio",
      "Check the Bloch sphere arrow sits on the equator",
      "Compare Ideal (50/50) with 1024 sampled Shots",
      "Add a second H gate and see it snap back to |0⟩",
    ],
  },
  {
    id: "bell-link",
    level: "Starter",
    title: "Entangled Bell Pair",
    goal: "Link two qubits so measuring one instantly determines the other.",
    numQubits: 2,
    starterGates: [
      { name: "H", target: 0 },
      { name: "CNOT", control: 0, target: 1 },
    ],
    steps: [
      "Load H on q0 followed by CNOT (q0 → q1)",
      "Verify only |00⟩ and |11⟩ appear (50% each)",
      "Check |r| shrinks to 0.00 on the q0 Bloch sphere",
      "Flip q1 with X to make an anti-correlated pair",
    ],
  },
  {
    id: "ghz-3",
    level: "Intermediate",
    title: "3-Qubit GHZ State",
    goal: "Extend entanglement across three wires: only |000⟩ and |111⟩.",
    numQubits: 3,
    starterGates: [
      { name: "H", target: 0 },
      { name: "CNOT", control: 0, target: 1 },
      { name: "CNOT", control: 1, target: 2 },
    ],
    steps: [
      "Load the 3-qubit starter circuit",
      "Confirm 50% |000⟩ and 50% |111⟩ outcomes",
      "Inspect how noisy mode blurs the clean peaks",
      "Try swapping control q1 to q0 and compare results",
    ],
  },
  {
    id: "phase-kick",
    level: "Intermediate",
    title: "Phase Flip Detector",
    goal: "Prove that a hidden Z phase flip becomes visible after a second H gate.",
    numQubits: 1,
    starterGates: [
      { name: "H", target: 0 },
      { name: "Z", target: 0 },
    ],
    steps: [
      "Run H → Z and notice odds still look 50/50",
      "Add another H gate at the end of q0",
      "Observe |0⟩ flip completely to 100% |1⟩",
      "Try S or T instead of Z and watch partial shifts",
    ],
  },
  {
    id: "swap-router",
    level: "Intermediate",
    title: "Qubit State Router",
    goal: "Move a prepared state from q0 across wires to q2 using SWAP gates.",
    numQubits: 3,
    starterGates: [
      { name: "X", target: 0 },
      { name: "SWAP", control: 0, target: 1 },
    ],
    steps: [
      "Start with X on q0 swapped onto q1 (|010⟩)",
      "Add a second SWAP from q1 to q2",
      "Confirm probability lands on |001⟩ (q2 = 1)",
      "Check how q0 returns to |0⟩ on the Bloch sphere",
    ],
  },
  {
    id: "noise-lab",
    level: "Builder",
    title: "Noise Robustness Check",
    goal: "Build any 4-qubit circuit and measure how depth affects ideal vs. noisy output.",
    numQubits: 4,
    starterGates: [
      { name: "H", target: 0 },
      { name: "CNOT", control: 0, target: 1 },
      { name: "CNOT", control: 1, target: 2 },
      { name: "CNOT", control: 2, target: 3 },
    ],
    steps: [
      "Load the 4-qubit chain in Circuit Studio",
      "Compare Ideal vs. Noisy bars side by side",
      "Remove 1 CNOT and note if peaks sharpen",
      "Copy the share URL to save your best experiment",
    ],
  },
];
