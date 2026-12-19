export const PRESETS = {
  Bell: [
    { name: "H", target: 0 },
    { name: "CNOT", control: 0, target: 1 },
  ],
  Superposition: [{ name: "H", target: 0 }],
  "Bit flip": [{ name: "X", target: 0 }],
};

import { decodeCircuit } from "../circuitUrl.js";

export function circuitFromUrl() {
  try {
    const raw = new URLSearchParams(window.location.search).get("circuit");
    return (raw && decodeCircuit(raw)) || { numQubits: 2, gates: PRESETS.Bell };
  } catch {
    return { numQubits: 2, gates: PRESETS.Bell };
  }
}
