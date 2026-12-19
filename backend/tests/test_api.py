import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)
BELL = [{"name": "H", "target": 0}, {"name": "CNOT", "control": 0, "target": 1}]


def simulate(gates, mode="ideal", **extra):
    response = client.post(
        "/api/simulate",
        json={"num_qubits": 2, "gates": gates, "mode": mode, **extra},
    )
    assert response.status_code == 200, response.text
    return response.json()


def test_health():
    body = client.get("/api/health").json()
    assert body["status"] == "ok"
    assert "Qiskit" in body["engine"]


def test_bell_ideal():
    probabilities = simulate(BELL)["probabilities"]
    assert abs(probabilities["00"] - 0.5) < 1e-9
    assert abs(probabilities["11"] - 0.5) < 1e-9
    assert probabilities["01"] < 1e-9
    assert probabilities["10"] < 1e-9


def test_labels_read_q0_first():
    assert simulate([{"name": "X", "target": 0}])["probabilities"]["10"] == 1.0
    assert simulate([{"name": "X", "target": 1}])["probabilities"]["01"] == 1.0


def test_noisy_blurs_bell():
    probabilities = simulate(BELL, mode="noisy", noise=0.1)["probabilities"]
    assert abs(sum(probabilities.values()) - 1.0) < 1e-6
    assert probabilities["01"] > 0.01


def test_shots_counts():
    body = simulate(BELL, mode="shots", shots=512)
    assert sum(body["counts"].values()) == 512
    assert body["probabilities"]["00"] > 0.3


def test_grover_finds_marked():
    for marked in ("00", "01", "10", "11"):
        body = client.get("/api/algorithms/grover", params={"marked": marked}).json()
        assert body["probabilities"][marked] > 0.999


def test_deutsch_jozsa():
    balanced = client.get(
        "/api/algorithms/deutsch-jozsa", params={"kind": "balanced"}
    ).json()["probabilities"]
    assert abs(balanced["10"] - 0.5) < 1e-9
    assert abs(balanced["11"] - 0.5) < 1e-9
    constant = client.get(
        "/api/algorithms/deutsch-jozsa", params={"kind": "constant"}
    ).json()["probabilities"]
    assert abs(constant["00"] - 0.5) < 1e-9
    assert abs(constant["01"] - 0.5) < 1e-9


def test_tutor_and_challenge():
    tutor = client.post("/api/tutor", json={"gate": "CNOT"}).json()
    assert "entanglement" in tutor["explanation"]
    check = client.post(
        "/api/challenges/check",
        json={"challenge_id": "bell-state", "num_qubits": 2, "gates": BELL},
    ).json()
    assert check["passed"] is True


def test_invalid_gate_rejected():
    response = client.post(
        "/api/simulate",
        json={"num_qubits": 2, "gates": [{"name": "CNOT", "target": 1}]},
    )
    assert response.status_code == 422


def test_non_finite_angles_noise_and_long_tutor_questions_rejected():
    angle = client.post(
        "/api/simulate",
        json={
            "num_qubits": 1,
            "gates": [{"name": "RX", "target": 0, "angle": float("nan")}],
        },
    )
    noise = client.post(
        "/api/simulate",
        json={"num_qubits": 1, "mode": "noisy", "noise": float("inf")},
    )
    tutor = client.post("/api/tutor", json={"question": "q" * 1001})
    assert angle.status_code == 422
    assert noise.status_code == 422
    assert tutor.status_code == 422


def test_challenge_requires_its_declared_qubit_count():
    response = client.post(
        "/api/challenges/check",
        json={"challenge_id": "bell-state", "num_qubits": 3, "gates": BELL},
    )
    assert response.status_code == 422


def test_mode_all_single_call():
    body = simulate(BELL, mode="all", shots=256)
    assert abs(body["modes"]["ideal"]["probabilities"]["00"] - 0.5) < 1e-9
    assert body["modes"]["noisy"]["probabilities"]["01"] > 0.01
    assert sum(body["modes"]["shots"]["counts"].values()) == 256
    assert "OPENQASM" in body["qasm"]
