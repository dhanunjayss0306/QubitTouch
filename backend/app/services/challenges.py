from ..models.schemas import ChallengeCheckRequest, SimulateRequest
from .qiskit_simulator import simulate

CHALLENGES = [
    {
        "id": "bell-state",
        "title": "Build a Bell state",
        "goal": "Only |00> and |11>, each 50%.",
        "num_qubits": 2,
        "target": {"00": 0.5, "11": 0.5},
        "hint": "H on q0 first, then link q1 to it.", "optimal_gates": 2,
    },
    {
        "id": "flip-q1",
        "title": "Flip qubit 1 only",
        "goal": "|01> with 100% probability. Touch q1, leave q0 alone.",
        "num_qubits": 2,
        "target": {"01": 1.0},
        "hint": "One X gate, on the right qubit.", "optimal_gates": 1,
    },
    {
        "id": "make-10",
        "title": "Make |10>",
        "goal": "|10> with 100% probability.",
        "num_qubits": 2,
        "target": {"10": 1.0},
        "hint": "Labels read q0 first.", "optimal_gates": 1,
    },
    {
        "id": "superposition",
        "title": "Equal superposition",
        "goal": "All four outcomes at 25% each.",
        "num_qubits": 2,
        "target": {"00": 0.25, "01": 0.25, "10": 0.25, "11": 0.25},
        "hint": "H on both qubits, no linking gate.", "optimal_gates": 2,
    },
]


def check(request: ChallengeCheckRequest) -> dict:
    challenge = next((c for c in CHALLENGES if c["id"] == request.challenge_id), None)
    if challenge is None:
        raise ValueError(f"Unknown challenge '{request.challenge_id}'")
    if request.num_qubits != challenge["num_qubits"]:
        raise ValueError(
            f"Challenge '{challenge['id']}' requires {challenge['num_qubits']} qubits"
        )
    result = simulate(
        SimulateRequest(
            num_qubits=request.num_qubits, gates=request.gates, mode="ideal"
        )
    )
    probabilities = result["probabilities"]
    passed = all(
        abs(probabilities.get(label, 0.0) - expected) < 0.02
        for label, expected in challenge["target"].items()
    ) and all(
        probability < 0.02
        for label, probability in probabilities.items()
        if label not in challenge["target"]
    )
    return {
        "challenge_id": challenge["id"],
        "passed": passed,
        "probabilities": probabilities,
        "target": challenge["target"],
        "hint": None if passed else challenge["hint"],
        "optimal_gates": challenge["optimal_gates"],
        "gates_used": len(request.gates),
    }
