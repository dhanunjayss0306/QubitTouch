export const SINGLE_GATES = ["H", "X", "Y", "Z", "S", "T"];
export const ROTATION_GATES = ["RX", "RY", "RZ"];
export const TWO_QUBIT_GATES = ["CNOT", "CZ", "SWAP"];

const gateCat = (name) => {
  if (name === "H") return "cat-h";
  if (["S", "T", "RX", "RY", "RZ"].includes(name)) return "cat-phase";
  if (["CNOT", "CZ", "SWAP"].includes(name)) return "cat-two";
  return "cat-pauli";
};

export default function GatePalette({ selected, onSelect, numQubits }) {
  const renderGroup = (label, gates) => (
    <div className="palette-group">
      <span className="palette-group-label">{label}</span>
      {gates.map((name) => (
        <button
          key={name}
          type="button"
          className={`gate ${gateCat(name)} ${selected === name ? "selected" : ""}`}
          disabled={TWO_QUBIT_GATES.includes(name) && numQubits < 2}
          onClick={() => onSelect(name)}
        >
          {name}
        </button>
      ))}
    </div>
  );

  return (
    <div className="palette" aria-label="Quantum gate palette">
      {renderGroup("Single", SINGLE_GATES)}
      <span className="palette-divider" aria-hidden="true" />
      {renderGroup("Rotate", ROTATION_GATES)}
      <span className="palette-divider" aria-hidden="true" />
      {renderGroup("2-Qubit", TWO_QUBIT_GATES)}
    </div>
  );
}
