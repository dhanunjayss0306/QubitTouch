const SINGLE_QUBIT_GATES = new Set([
  "H", "X", "Y", "Z", "S", "T", "RX", "RY", "RZ",
]);
const TWO_QUBIT_GATES = new Set(["CNOT", "CZ", "SWAP"]);
const ROTATION_GATES = new Set(["RX", "RY", "RZ"]);
export const MAX_GATES = 64;

function toBase64Url(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value) {
  if (typeof value !== "string" || value.length > 16384) return null;
  // Older links used raw base64, where URLSearchParams changes '+' to a space.
  const base64 = value
    .replace(/\s/g, "+")
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(base64)) return null;
  try {
    const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export function encodeCircuit(numQubits, gates) {
  if (!Number.isInteger(numQubits) || numQubits < 1 || numQubits > 4) {
    throw new RangeError("A shared circuit must use between 1 and 4 qubits.");
  }
  if (!Array.isArray(gates) || gates.length > MAX_GATES) {
    throw new RangeError(`A shared circuit can contain at most ${MAX_GATES} gates.`);
  }
  return toBase64Url(JSON.stringify({ version: 1, numQubits, gates }));
}

export function decodeCircuit(value) {
  const decoded = fromBase64Url(value);
  if (decoded === null) return null;

  try {
    const parsed = JSON.parse(decoded);
    const legacy = Array.isArray(parsed);
    const gates = legacy ? parsed : parsed?.gates;
    if (!Array.isArray(gates) || gates.length > MAX_GATES) return null;

    let numQubits = legacy ? 2 : parsed.numQubits;
    if (legacy) {
      const highestQubit = gates.reduce((highest, gate) => {
        const indices = [gate?.target, gate?.control].filter(Number.isInteger);
        return Math.max(highest, ...indices);
      }, 1);
      numQubits = Math.max(2, highestQubit + 1);
    }
    if (!Number.isInteger(numQubits) || numQubits < 1 || numQubits > 4) {
      return null;
    }

    const safeGates = [];
    for (const gate of gates) {
      if (!gate || typeof gate !== "object") return null;
      const { name, target, control, angle } = gate;
      if (
        (!SINGLE_QUBIT_GATES.has(name) && !TWO_QUBIT_GATES.has(name)) ||
        !Number.isInteger(target) || target < 0 || target >= numQubits
      ) {
        return null;
      }
      if (TWO_QUBIT_GATES.has(name)) {
        if (
          !Number.isInteger(control) ||
          control < 0 ||
          control >= numQubits ||
          control === target
        ) {
          return null;
        }
      }
      if (ROTATION_GATES.has(name) && !Number.isFinite(angle)) return null;

      safeGates.push({
        name,
        target,
        ...(TWO_QUBIT_GATES.has(name) ? { control } : {}),
        ...(ROTATION_GATES.has(name) ? { angle } : {}),
      });
    }

    return { numQubits, gates: safeGates };
  } catch {
    return null;
  }
}
