from fastapi import APIRouter, HTTPException

from ..services import algorithms

router = APIRouter(tags=["algorithms"])


@router.get("/api/algorithms/bell")
def bell() -> dict:
    return algorithms.bell()


@router.get("/api/algorithms/grover")
def grover(marked: str = "11") -> dict:
    try:
        return algorithms.grover(marked)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error


@router.get("/api/algorithms/deutsch-jozsa")
def deutsch_jozsa(kind: str = "balanced") -> dict:
    try:
        return algorithms.deutsch_jozsa(kind)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error


@router.get("/api/presets")
def presets() -> dict:
    return {
        name: [gate.model_dump(exclude_none=True) for gate in gates]
        for name, gates in algorithms.PRESETS.items()
    }
