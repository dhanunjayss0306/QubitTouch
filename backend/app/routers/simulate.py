from fastapi import APIRouter, HTTPException

from ..models.schemas import SimulateRequest
from ..services.qiskit_simulator import simulate

router = APIRouter(tags=["simulate"])


@router.post("/api/simulate")
def run_simulation(request: SimulateRequest) -> dict:
    try:
        return simulate(request)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
