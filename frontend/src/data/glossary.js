/* Plain-English glossary + per-page interactive walkthroughs.
   Written so a complete beginner understands every word on every lab page. */

export const GLOSSARY = {
  qubit: {
    term: "Qubit",
    simple: "The basic unit of quantum data. Unlike a normal bit (strictly 0 or 1), a qubit can hold a blend of both until you look at it.",
    analogy: "A regular light switch is ON or OFF. A qubit is like a spinning coin: both heads and tails are in play until it lands.",
  },
  superposition: {
    term: "Superposition",
    simple: "A qubit being in a weighted mix of |0⟩ and |1⟩ at the same time before measurement.",
    analogy: "Like a coin spinning mid-air. Once you slap it down (measure), it picks one side.",
  },
  entanglement: {
    term: "Entanglement",
    simple: "Two or more qubits linked so tightly that measuring one instantly tells you the other, no matter how far apart they sit.",
    analogy: "Like a pair of magic socks placed in separate sealed boxes: one is always left, one is always right. Opening one tells you the other.",
  },
  measurement: {
    term: "Measurement",
    simple: "Reading out a qubit. It forces a blended quantum state to pick one definite answer (0 or 1).",
    analogy: "Stopping the spinning coin to check whether it landed on heads or tails.",
  },
  statevector: {
    term: "Statevector",
    simple: "The full mathematical list of complex numbers (amplitudes) describing every possible outcome of your circuit right now.",
    analogy: "The exact recipe behind the odds before anyone rolls the dice.",
  },
  amplitude: {
    term: "Amplitude",
    simple: "A number (with magnitude and phase) attached to each outcome. Squaring its size gives that outcome's probability.",
    analogy: "Like wave height: two waves can add up higher or cancel each other completely flat.",
  },
  probability: {
    term: "Probability",
    simple: "The chance (0% to 100%) of seeing each answer when you measure the circuit.",
    analogy: "A fair coin has 50% heads and 50% tails.",
  },
  phase: {
    term: "Phase",
    simple: "The direction or timing angle of a quantum wave. It does not change odds by itself, but controls how gates cancel or boost each other later.",
    analogy: "Two speakers playing the same tone in sync get louder; out of sync they cancel out.",
  },
  interference: {
    term: "Interference",
    simple: "Combining quantum waves so wrong answers cancel out and the right answer grows stronger.",
    analogy: "Noise-cancelling headphones use opposite waves to erase unwanted sound.",
  },
  bloch: {
    term: "Bloch sphere",
    simple: "A 3D ball representing one qubit. North pole is |0⟩, south pole is |1⟩, and the equator holds equal superpositions.",
    analogy: "A globe where north/south is 0 vs 1, and east/west longitude is the wave's phase.",
  },
  purity: {
    term: "|r| (Purity length)",
    simple: "How long the arrow inside the Bloch sphere is. 1.0 means a pure single qubit; shrinking toward 0 means it is entangled with another qubit.",
    analogy: "Full arrow = solo dancer. Short arrow = partner dancer whose moves depend on someone else.",
  },
  noise: {
    term: "Depolarising noise",
    simple: "Random errors added by real quantum hardware that blur crisp 50/50 or 100% results into mixed guesses.",
    analogy: "Static on a radio signal that makes clear music fuzzy.",
  },
  shots: {
    term: "Shots (1024)",
    simple: "How many times the simulator runs and measures your circuit to estimate odds from real sampled counts.",
    analogy: "Flipping a coin 1,024 times and counting heads vs tails instead of trusting pure math.",
  },
  "q0-first": {
    term: "q0-first labels",
    simple: "How binary labels are read here: in |10⟩, the first digit is q0 (1) and the second digit is q1 (0), matching the circuit wires top-to-bottom.",
    analogy: "Reading a street address left-to-right to match the order on your screen.",
  },
  H: {
    term: "H (Hadamard)",
    simple: "Puts |0⟩ into a 50/50 superposition of |0⟩ and |1⟩. Applying H twice returns right back to the start.",
    analogy: "Giving a still coin a fair spin.",
  },
  X: {
    term: "X (Pauli-X / NOT)",
    simple: "Flips a qubit from |0⟩ to |1⟩ or |1⟩ to |0⟩.",
    analogy: "A classic light switch toggle.",
  },
  Y: {
    term: "Y (Pauli-Y)",
    simple: "Flips |0⟩ and |1⟩ while also twisting the phase by a quarter turn.",
    analogy: "Flipping a card over and rotating it 90 degrees at the same time.",
  },
  Z: {
    term: "Z (Pauli-Z)",
    simple: "Leaves |0⟩ alone and flips the sign (phase) of |1⟩. Odds look unchanged until another gate mixes them.",
    analogy: "Quietly tagging one card on its back so only a future trick notices it.",
  },
  S: {
    term: "S gate",
    simple: "Adds a 90-degree phase turn to |1⟩.",
    analogy: "Turning a dial one quarter click clockwise.",
  },
  T: {
    term: "T gate",
    simple: "Adds a 45-degree phase turn to |1⟩. Together with basic gates, it lets quantum computers approximate any operation.",
    analogy: "A fine-tuning eighth-turn dial.",
  },
  RX: {
    term: "RX / RY / RZ",
    simple: "Smooth rotation gates that tilt the qubit arrow around the X, Y, or Z axis of the Bloch sphere by your chosen angle.",
    analogy: "Tilting a compass needle by an exact number of degrees instead of snapping it all the way.",
  },
  CNOT: {
    term: "CNOT",
    simple: "A 2-qubit gate: flips the target qubit only when the control qubit is |1⟩. After H on q0, it creates entanglement.",
    analogy: "A rule that says: 'If friend A wears red, friend B swaps shirts.'",
  },
  CZ: {
    term: "CZ (Controlled-Z)",
    simple: "Flips the phase sign only when both qubits are |1⟩. Used to mark the target inside Grover's oracle.",
    analogy: "A secret handshake that triggers only when both people show the same sign.",
  },
  SWAP: {
    term: "SWAP",
    simple: "Trades the quantum states of two qubits completely.",
    analogy: "Swapping the contents of two sealed cups.",
  },
  grover: {
    term: "Grover's search",
    simple: "Finds one marked item inside an unsorted list in roughly √N steps instead of checking every item one by one.",
    analogy: "Finding one phone number in a shuffled 1-million-entry book in ~1,000 quantum checks instead of ~500,000.",
  },
  oracle: {
    term: "Oracle",
    simple: "A black-box step inside an algorithm that silently recognizes and marks the right answer using a phase flip.",
    analogy: "A referee who taps the winning card with invisible ink without saying which one it is.",
  },
  "deutsch-jozsa": {
    term: "Deutsch-Jozsa",
    simple: "Tells whether a hidden function is constant (same output always) or balanced (half 0, half 1) in just one quantum query.",
    analogy: "Checking if a coin is fake (two-headed) or fair in a single test instead of flipping it repeatedly.",
  },
  bell: {
    term: "Bell state",
    simple: "The simplest entangled 2-qubit state: measuring gives either |00⟩ or |11⟩ (50% each), never |01⟩ or |10⟩.",
    analogy: "Two coins rigged so both always land on heads together or tails together.",
  },
  complexity: {
    term: "Big-O (O(N), O(√N), O(1))",
    simple: "A shorthand for how fast the number of steps grows as the problem gets bigger.",
    analogy: "O(1) is grabbing the top card. O(N) is reading the whole deck. O(√N) is a huge shortcut on massive decks.",
  },
};

export function lookupGlossary(query) {
  const q = (query || "").trim().toLowerCase();
  if (!q) return null;
  for (const [key, entry] of Object.entries(GLOSSARY)) {
    if (
      key.toLowerCase() === q ||
      entry.term.toLowerCase().includes(q) ||
      q.includes(key.toLowerCase())
    ) {
      return entry;
    }
  }
  return null;
}

export const PAGE_GUIDES = {
  studio: {
    name: "Circuit Studio",
    concept: "coin",
    steps: [
      {
        title: "1. Pick a gate and click Add",
        text: "Start with H on q0 to create a 50/50 blend, then add CNOT (control q0, target q1) to link the two qubits.",
        mood: "idle",
      },
      {
        title: "2. Compare three simulators side by side",
        text: "Ideal shows exact math. Noisy adds 10% real-world errors so bars blur. Shots simulates 1,024 coin-flip-style reads.",
        mood: "thinking",
      },
      {
        title: "3. Drag the 3D Bloch sphere",
        text: "When a qubit sits alone, the arrow touches the outer shell (|r| = 1). Entangle it and watch the arrow shrink inward.",
        mood: "happy",
      },
    ],
    terms: ["qubit", "superposition", "H", "CNOT", "statevector", "noise", "shots", "bloch", "purity", "q0-first"],
  },
  algorithms: {
    name: "Algorithms Lab",
    concept: "grover",
    steps: [
      {
        title: "1. Pick a hidden answer for Grover",
        text: "Choose any 2-bit state (like |11⟩). Grover uses a phase-flip oracle and diffusion to boost it to nearly 100%.",
        mood: "idle",
      },
      {
        title: "2. Test Constant vs Balanced",
        text: "Deutsch-Jozsa checks whether a hidden rule always gives the same answer or splits 50/50 — in one single query.",
        mood: "thinking",
      },
      {
        title: "3. Send it into Circuit Studio",
        text: "Click 'Load in Circuit Studio' to inspect every gate, drag the Bloch sphere, and watch how noise affects the algorithm.",
        mood: "happy",
      },
    ],
    terms: ["grover", "oracle", "deutsch-jozsa", "interference", "phase", "CZ", "probability"],
  },
  challenges: {
    name: "Challenges",
    concept: "dice",
    steps: [
      {
        title: "1. Read the target odds",
        text: "Each card asks for a specific quantum outcome (for example, 50% |00⟩ and 50% |11⟩ for a Bell pair).",
        mood: "idle",
      },
      {
        title: "2. Build it in Circuit Studio",
        text: "Your active circuit stays synced here. Make sure the qubit count matches the card's badge (like 2Q).",
        mood: "thinking",
      },
      {
        title: "3. Check with the Qiskit verifier",
        text: "Click 'Check my circuit'. Passing records your badge progress; failing gives you a quick hint.",
        mood: "happy",
      },
    ],
    terms: ["bell", "entanglement", "superposition", "H", "X", "CNOT", "q0-first"],
  },
  puzzles: {
    name: "Circuit Puzzles",
    concept: "dice",
    steps: [
      {
        title: "1. Match the target bar chart",
        text: "Levels 1 to 6 teach one quantum trick at a time. Any gate sequence that reaches the target odds wins.",
        mood: "idle",
      },
      {
        title: "2. Use hints whenever stuck",
        text: "Every level has two layered hints: first a plain-English idea, then the exact gate recipe if you want it.",
        mood: "hint",
      },
      {
        title: "3. Check against real Qiskit",
        text: "Clicking Check runs your circuit through the Python simulator and compares each probability bar live.",
        mood: "happy",
      },
    ],
    terms: ["X", "H", "Z", "CNOT", "CZ", "bell", "entanglement", "q0-first"],
  },
  race: {
    name: "Quantum Race",
    concept: "speed",
    steps: [
      {
        title: "1. Pick an algorithm & problem size N",
        text: "Slide N up to 1,048,576 to see why classical computers slow down while quantum step counts stay tiny.",
        mood: "idle",
      },
      {
        title: "2. Why the bars use a log scale",
        text: "On a normal linear chart, the classical bar would stretch miles off your screen while the quantum bar vanishes.",
        mood: "thinking",
      },
      {
        title: "3. Read the real complexity trade-off",
        text: "These are textbook growth rates — not fake hardware benchmarks. Quantum shines on specific structured problems.",
        mood: "happy",
      },
    ],
    terms: ["complexity", "grover", "deutsch-jozsa", "interference", "probability"],
  },
};
