import qiskit
from fastapi import APIRouter

router = APIRouter(tags=["health"])


@router.get("/api/health")
def health() -> dict:
    return {
        "status": "ok",
        "service": "QubitTouch Studio",
        "engine": "IBM Qiskit + Qiskit Aer",
        "qiskit_version": qiskit.__version__,
    }
