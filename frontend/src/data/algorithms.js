// Step counts are the textbook complexities evaluated at N, so the
// race is honest about growth rates, not a fake benchmark.
export const ALGORITHMS = [
  {
    id: "grover", name: "Grover search",
    classicalLabel: "O(N)", quantumLabel: "O(sqrt N)",
    classical: (n) => n / 2, quantum: (n) => Math.sqrt(n),
    note: "Finding one marked item in an unsorted list. Quantum needs the square root of the classical checks.",
  },
  {
    id: "shor", name: "Shor factoring",
    classicalLabel: "sub-exponential", quantumLabel: "O((log N)^3)",
    classical: (n) =>
      Math.exp(1.9 * Math.cbrt(Math.log(n)) * Math.cbrt(Math.log(Math.log(n))) ** 2),
    quantum: (n) => Math.log2(n) ** 3,
    note: "Factoring the number behind RSA keys. Classical cost explodes; quantum grows gently.",
  },
  {
    id: "deutsch-jozsa", name: "Deutsch-Jozsa",
    classicalLabel: "O(N)", quantumLabel: "O(1)",
    classical: (n) => n / 2 + 1, quantum: () => 1,
    note: "Constant or balanced function? One quantum query settles it, classical may check half the inputs.",
  },
  {
    id: "simon", name: "Simon problem",
    classicalLabel: "O(2^(n/2))", quantumLabel: "O(n)",
    classical: (n) => 2 ** (Math.log2(n) / 2), quantum: (n) => Math.log2(n),
    note: "Finding a hidden period. Exponential classical cost, linear quantum cost.",
  },
  {
    id: "hhl", name: "HHL linear systems",
    classicalLabel: "O(N^3)", quantumLabel: "O((log N)^2)",
    classical: (n) => n ** 3, quantum: (n) => Math.log2(n) ** 2,
    note: "Solving Ax = b for sparse, well-conditioned systems, with caveats about reading the answer out.",
  },
  {
    id: "qft", name: "Quantum Fourier transform",
    classicalLabel: "O(N log N)", quantumLabel: "O((log N)^2)",
    classical: (n) => n * Math.log2(n), quantum: (n) => Math.log2(n) ** 2,
    note: "The transform inside Shor and phase estimation, exponentially cheaper on amplitudes.",
  },
];

export const SIZES = [16, 64, 256, 1024, 4096, 16384, 65536, 262144, 1048576];

export function formatSteps(value) {
  if (value >= 1e12) return value.toExponential(2);
  return Math.round(value).toLocaleString("en-IN");
}

