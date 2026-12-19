"""Qiskit-backed simulation. Labels are written q0 first, e.g. |10>
means q0 = 1 and q1 = 0, which is how the circuit grid reads."""

import numpy as np
from qiskit import QuantumCircuit, qasm2, transpile
from qiskit.quantum_info import DensityMatrix, Statevector, partial_trace
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, depolarizing_error

from ..models.schemas import Gate, SimulateRequest

SINGLE = {
    "H": "h", "X": "x", "Y": "y", "Z": "z", "S": "s", "T": "t",
}
ROTATION = {"RX": "rx", "RY": "ry", "RZ": "rz"}


def label(index: int, num_qubits: int) -> str:
    # Qiskit index bits run q(n-1)..q0; reverse so q0 reads first.
    return format(index, f"0{num_qubits}b")[::-1]


def build_circuit(num_qubits: int, gates: list[Gate]) -> QuantumCircuit:
    circuit = QuantumCircuit(num_qubits)
    for gate in gates:
        if gate.name in SINGLE:
            getattr(circuit, SINGLE[gate.name])(gate.target)
        elif gate.name in ROTATION:
            getattr(circuit, ROTATION[gate.name])(gate.angle, gate.target)
        elif gate.name == "CNOT":
            circuit.cx(gate.control, gate.target)
        elif gate.name == "CZ":
            circuit.cz(gate.control, gate.target)
        elif gate.name == "SWAP":
            circuit.swap(gate.control, gate.target)
    return circuit


def bloch_vector(state: Statevector, num_qubits: int) -> dict:
    density = DensityMatrix(state)
    if num_qubits > 1:
        density = partial_trace(density, list(range(1, num_qubits)))
    matrix = density.data
    return {
        "x": float(2 * matrix[0, 1].real),
        "y": float(-2 * matrix[0, 1].imag),
        "z": float((matrix[0, 0] - matrix[1, 1]).real),
    }


def ideal_probabilities(circuit: QuantumCircuit, num_qubits: int):
    state = Statevector(circuit)
    amplitudes = [
        {
            "label": label(i, num_qubits),
            "real": float(amp.real),
            "imag": float(amp.imag),
            "probability": float(abs(amp) ** 2),
        }
        for i, amp in enumerate(state.data)
    ]
    probabilities = {a["label"]: a["probability"] for a in amplitudes}
    return probabilities, amplitudes, bloch_vector(state, num_qubits)


def noisy_probabilities(circuit: QuantumCircuit, num_qubits: int, noise: float):
    model = NoiseModel()
    if noise > 0:
        model.add_all_qubit_quantum_error(
            depolarizing_error(noise, 1),
            ["h", "x", "y", "z", "s", "t", "rx", "ry", "rz"],
        )
        model.add_all_qubit_quantum_error(
            depolarizing_error(min(noise * 2, 0.9), 2), ["cx", "cz", "swap"]
        )
    backend = AerSimulator(method="density_matrix", noise_model=model)
    run_circuit = circuit.copy()
    run_circuit.save_density_matrix()
    result = backend.run(transpile(run_circuit, backend)).result()
    density = np.asarray(result.data()["density_matrix"])
    probabilities = {
        label(i, num_qubits): float(max(density[i, i].real, 0.0))
        for i in range(2**num_qubits)
    }
    total = sum(probabilities.values()) or 1.0
    return {k: v / total for k, v in probabilities.items()}


def shots_probabilities(circuit: QuantumCircuit, num_qubits: int, shots: int):
    backend = AerSimulator()
    measured = circuit.copy()
    measured.measure_all()
    counts = backend.run(
        transpile(measured, backend), shots=shots
    ).result().get_counts()
    probabilities = {label(i, num_qubits): 0.0 for i in range(2**num_qubits)}
    for bits, count in counts.items():
        probabilities[bits.replace(" ", "")[::-1]] += count / shots
    return probabilities, counts


def simulate(request: SimulateRequest) -> dict:
    request.validate_against_qubits()
    circuit = build_circuit(request.num_qubits, request.gates)
    ideal, amplitudes, bloch = ideal_probabilities(circuit, request.num_qubits)

    counts = None
    if request.mode == "all":
        noisy = noisy_probabilities(circuit, request.num_qubits, request.noise)
        shots, counts = shots_probabilities(circuit, request.num_qubits, request.shots)
        return {
            "engine": "IBM Qiskit + Qiskit Aer", "mode": "all",
            "num_qubits": request.num_qubits, "probabilities": ideal,
            "amplitudes": amplitudes, "bloch_q0": bloch, "counts": counts,
            "qasm": qasm2.dumps(circuit),
            "modes": {
                "ideal": {"probabilities": ideal, "amplitudes": amplitudes, "bloch_q0": bloch},
                "noisy": {"probabilities": noisy},
                "shots": {"probabilities": shots, "counts": counts},
            },
        }
    if request.mode == "ideal":
        probabilities = ideal
    elif request.mode == "noisy":
        probabilities = noisy_probabilities(circuit, request.num_qubits, request.noise)
    else:
        probabilities, counts = shots_probabilities(
            circuit, request.num_qubits, request.shots
        )

    return {
        "engine": "Qiskit Statevector" if request.mode == "ideal" else "Qiskit Aer",
        "mode": request.mode,
        "num_qubits": request.num_qubits,
        "probabilities": probabilities,
        "amplitudes": amplitudes,
        "bloch_q0": bloch,
        "counts": counts,
        "qasm": qasm2.dumps(circuit),
    }
