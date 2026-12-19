export const SINGLE_GATES = ["H", "X", "Y", "Z", "S", "T"];
export const ROTATION_GATES = ["RX", "RY", "RZ"];
export const TWO_QUBIT_GATES = ["CNOT", "CZ", "SWAP"];

export default function GatePalette({ selected, onSelect }) {
  return (
    <div className="palette">
      {[...SINGLE_GATES, ...ROTATION_GATES, ...TWO_QUBIT_GATES].map((name) => (
        <button
          key={name}
          className={selected === name ? "gate selected" : "gate"}
          onClick={() => onSelect(name)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
