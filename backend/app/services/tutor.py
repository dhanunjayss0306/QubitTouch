import os

EXPLANATIONS = {
    "H": "Hadamard. Puts a qubit into superposition: |0> becomes an equal "
         "mix of |0> and |1>, so measurement is 50/50.",
    "X": "Bit flip, the quantum NOT. |0> becomes |1> and |1> becomes |0>.",
    "Y": "Flip with a phase twist. Like X, plus a quarter-turn phase on "
         "the flipped state.",
    "Z": "Phase flip. |1> gains a minus sign. Probabilities do not change, "
         "but interference with later gates does.",
    "S": "Quarter phase turn. Adds a 90 degree phase to |1>.",
    "T": "Eighth phase turn. Adds a 45 degree phase to |1>. Small turns "
         "like this build universal quantum computers.",
    "RX": "Rotation about the X axis of the Bloch sphere by the chosen angle.",
    "RY": "Rotation about the Y axis. RY by 180 degrees flips |0> to |1>.",
    "RZ": "Rotation about the Z axis. Changes phase only, not probabilities.",
    "CNOT": "Controlled NOT. Flips the target only when the control is |1>. "
            "After H on the control, CNOT creates entanglement.",
    "CZ": "Controlled Z. Flips the phase only when both qubits are |1>. "
          "Grover's oracle is built from this idea.",
    "SWAP": "Exchanges the states of two qubits.",
}

TOPICS = {
    "superposition": "A qubit can hold a weighted mix of 0 and 1 until it "
                     "is measured. The H gate creates that mix.",
    "entanglement": "Two qubits share one state, so their measurement "
                    "results are always correlated. H then CNOT makes a "
                    "Bell state: |00> or |11>, never mixed.",
    "measurement": "Measurement reads one outcome with probability equal to "
                   "the square of its amplitude, and collapses the state.",
    "bloch": "The Bloch sphere draws one qubit as an arrow. North pole is "
             "|0>, south is |1>, equator is superposition. When a qubit is "
             "entangled its arrow shrinks toward the centre.",
    "grover": "Grover search marks the wanted answer with a phase flip, "
              "then amplifies it. About sqrt(N) rounds find it.",
    "noise": "Real hardware makes small errors. The noisy simulator adds "
             "depolarising error so you can watch clean bars blur.",
    "qiskit": "Qiskit is IBM's open-source quantum SDK. This studio runs "
              "every circuit on Qiskit Aer, IBM's simulator.",
}


def explain(gate: str | None, question: str | None) -> dict:
    source = "canned"
    if gate and gate.upper() in EXPLANATIONS:
        text = EXPLANATIONS[gate.upper()]
    elif question:
        lowered = question.lower()
        text = next(
            (value for key, value in TOPICS.items() if key in lowered),
            "Try asking about superposition, entanglement, measurement, "
            "the Bloch sphere, Grover, noise, or a gate like H or CNOT.",
        )
    else:
        text = TOPICS["superposition"]
    return {
        "explanation": text,
        "source": source,
        "groq_configured": bool(os.getenv("GROQ_API_KEY")),
    }
