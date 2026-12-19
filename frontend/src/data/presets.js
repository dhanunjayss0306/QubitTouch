export const PRESETS = {
  Bell: [
    { name: "H", target: 0 },
    { name: "CNOT", control: 0, target: 1 },
  ],
  Superposition: [{ name: "H", target: 0 }],
  "Bit flip": [{ name: "X", target: 0 }],
};

export function gatesFromUrl() {
  try {
    const raw = new URLSearchParams(window.location.search).get("circuit");
    return raw ? JSON.parse(atob(raw)) : PRESETS.Bell;
  } catch {
    return PRESETS.Bell;
  }
}
