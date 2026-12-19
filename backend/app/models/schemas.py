from typing import Literal, Optional

from pydantic import BaseModel, Field, field_validator

GateName = Literal["H", "X", "Y", "Z", "S", "T", "RX", "RY", "RZ", "CNOT", "CZ", "SWAP"]
TWO_QUBIT = {"CNOT", "CZ", "SWAP"}
ROTATION = {"RX", "RY", "RZ"}


class Gate(BaseModel):
    name: GateName
    target: int = Field(ge=0, le=3)
    control: Optional[int] = Field(default=None, ge=0, le=3)
    angle: Optional[float] = None  # radians, rotation gates only


class SimulateRequest(BaseModel):
    num_qubits: int = Field(default=2, ge=1, le=4)
    gates: list[Gate] = Field(default_factory=list, max_length=64)
    mode: Literal["ideal", "noisy", "shots", "all"] = "ideal"
    shots: int = Field(default=1024, ge=16, le=8192)
    noise: float = Field(default=0.10, ge=0.0, le=0.5)

    @field_validator("gates")
    @classmethod
    def check_gates(cls, gates: list[Gate]) -> list[Gate]:
        return gates

    def validate_against_qubits(self) -> None:
        for gate in self.gates:
            if gate.target >= self.num_qubits:
                raise ValueError(f"Gate {gate.name} target q{gate.target} out of range")
            if gate.name in TWO_QUBIT:
                if gate.control is None:
                    raise ValueError(f"Gate {gate.name} needs a control qubit")
                if gate.control >= self.num_qubits:
                    raise ValueError(f"Gate {gate.name} control q{gate.control} out of range")
                if gate.control == gate.target:
                    raise ValueError(f"Gate {gate.name} control and target must differ")
            if gate.name in ROTATION and gate.angle is None:
                raise ValueError(f"Gate {gate.name} needs an angle in radians")


class TutorRequest(BaseModel):
    gate: Optional[str] = None
    question: Optional[str] = None


class ChallengeCheckRequest(BaseModel):
    challenge_id: str
    num_qubits: int = Field(default=2, ge=1, le=4)
    gates: list[Gate] = Field(default_factory=list, max_length=64)
