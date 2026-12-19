from fastapi import APIRouter

from ..models.schemas import TutorRequest
from ..services import tutor

router = APIRouter(tags=["tutor"])


@router.post("/api/tutor")
def tutor_explain(request: TutorRequest) -> dict:
    return tutor.explain(request.gate, request.question)
