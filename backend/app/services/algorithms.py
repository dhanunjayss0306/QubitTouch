from qiskit import QuantumCircuit

from ..models.schemas import Gate
from .qiskit_simulator import ideal_probabilities


def _result(name: str, circuit: QuantumCircuit, gates: list[dict], note: str) -> dict:
    probabilities, amplitudes, bloch = ideal_probabilities(circuit, circuit.num_qubits)
    return {
        "algorithm": name,
        "engine": "IBM Qiskit + Qiskit Aer",
        "gates": gates,
        "probabilities": probabilities,
        "amplitudes": amplitudes,
        "bloch_q0": bloch,
        "note": note,
    }


def bell() -> dict:
    circuit = QuantumCircuit(2)
    circuit.h(0)
    circuit.cx(0, 1)
    gates = [
        {"name": "H", "target": 0},
        {"name": "CNOT", "control": 0, "target": 1},
    ]
    return _result(
        "Bell state", circuit, gates,
        "H puts q0 in superposition, CNOT links q1 to it. Measuring "
        "gives |00> or |11>, never |01> or |10>. That link is entanglement.",
    )


def grover(marked: str = "11") -> dict:
    """2-qubit Grover, one iteration finds the marked state exactly."""
    if len(marked) != 2 or any(bit not in "01" for bit in marked):
        raise ValueError("marked must be a 2-bit string like '11'")
    circuit = QuantumCircuit(2)
    gates: list[dict] = []

    def add(name, **kwargs):
        gates.append({"name": name, **kwargs})

    for qubit in (0, 1):
        circuit.h(qubit)
        add("H", target=qubit)
    # Oracle: flip phase of the marked state (labels read q0 first).
    for qubit, bit in enumerate(marked):
        if bit == "0":
            circuit.x(qubit)
            add("X", target=qubit)
    circuit.cz(0, 1)
    add("CZ", control=0, target=1)
    for qubit, bit in enumerate(marked):
        if bit == "0":
            circuit.x(qubit)
            add("X", target=qubit)
    # Diffusion: reflect about the average.
    for qubit in (0, 1):
        circuit.h(qubit)
        add("H", target=qubit)
    for qubit in (0, 1):
        circuit.x(qubit)
        add("X", target=qubit)
    circuit.cz(0, 1)
    add("CZ", control=0, target=1)
    for qubit in (0, 1):
        circuit.x(qubit)
        add("X", target=qubit)
    for qubit in (0, 1):
        circuit.h(qubit)
        add("H", target=qubit)

    return _result(
        "Grover search", circuit, gates,
        f"One Grover iteration amplifies |{marked}> to 100% on 2 qubits. "
        "On larger registers the same oracle plus diffusion needs about "
        "sqrt(N) rounds instead of checking every entry.",
    )


def deutsch_jozsa(kind: str = "balanced") -> dict:
    if kind not in ("balanced", "constant"):
        raise ValueError("kind must be 'balanced' or 'constant'")
    circuit = QuantumCircuit(2)
    gates = [{"name": "X", "target": 1}, {"name": "H", "target": 0},
             {"name": "H", "target": 1}]
    circuit.x(1)
    circuit.h(0)
    circuit.h(1)
    if kind == "balanced":
        circuit.cx(0, 1)
        gates.append({"name": "CNOT", "control": 0, "target": 1})
    circuit.h(0)
    gates.append({"name": "H", "target": 0})
    note = (
        "Balanced function: q0 always measures 1 after one query."
        if kind == "balanced"
        else "Constant function: q0 always measures 0 after one query."
    )
    return _result("Deutsch-Jozsa", circuit, gates, note)


PRESETS = {
    "bell": [
        Gate(name="H", target=0),
        Gate(name="CNOT", control=0, target=1),
    ],
    "superposition": [Gate(name="H", target=0)],
    "bit-flip": [Gate(name="X", target=0)],
}
