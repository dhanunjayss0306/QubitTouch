const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed: ${response.status}`);
  }
  return response.json();
}

export const api = {
  health: () => request("/api/health"),
  simulate: (numQubits, gates, mode) =>
    request("/api/simulate", {
      method: "POST",
      body: JSON.stringify({
        num_qubits: numQubits,
        gates,
        mode,
        shots: 1024,
        noise: 0.1,
      }),
    }),
  grover: (marked) => request(`/api/algorithms/grover?marked=${marked}`),
  deutschJozsa: (kind) =>
    request(`/api/algorithms/deutsch-jozsa?kind=${kind}`),
  tutor: (gate, question) =>
    request("/api/tutor", {
      method: "POST",
      body: JSON.stringify({ gate, question }),
    }),
  challenges: () => request("/api/challenges"),
  checkChallenge: (challengeId, numQubits, gates) =>
    request("/api/challenges/check", {
      method: "POST",
      body: JSON.stringify({
        challenge_id: challengeId,
        num_qubits: numQubits,
        gates,
      }),
    }),
};
