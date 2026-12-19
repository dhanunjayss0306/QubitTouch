import qiskit
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from . import algorithms, challenges, tutor
from .models import ChallengeCheckRequest, SimulateRequest, TutorRequest
from .simulator import simulate

app = FastAPI(title="QubitTouch Studio API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict:
    return {
        "status": "ok",
        "service": "QubitTouch Studio",
        "engine": "IBM Qiskit + Qiskit Aer",
        "qiskit_version": qiskit.__version__,
    }


@app.post("/api/simulate")
def run_simulation(request: SimulateRequest) -> dict:
    try:
        return simulate(request)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error


@app.get("/api/algorithms/bell")
def bell() -> dict:
    return algorithms.bell()


@app.get("/api/algorithms/grover")
def grover(marked: str = "11") -> dict:
    try:
        return algorithms.grover(marked)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error


@app.get("/api/algorithms/deutsch-jozsa")
def deutsch_jozsa(kind: str = "balanced") -> dict:
    try:
        return algorithms.deutsch_jozsa(kind)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error


@app.get("/api/presets")
def presets() -> dict:
    return {
        name: [gate.model_dump(exclude_none=True) for gate in gates]
        for name, gates in algorithms.PRESETS.items()
    }


@app.post("/api/tutor")
def tutor_explain(request: TutorRequest) -> dict:
    return tutor.explain(request.gate, request.question)


@app.get("/api/challenges")
def list_challenges() -> dict:
    return {"challenges": challenges.CHALLENGES}


@app.post("/api/challenges/check")
def check_challenge(request: ChallengeCheckRequest) -> dict:
    try:
        return challenges.check(request)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
