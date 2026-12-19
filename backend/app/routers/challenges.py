from fastapi import APIRouter, HTTPException

from ..models.schemas import ChallengeCheckRequest
from ..services import challenges

router = APIRouter(tags=["challenges"])


@router.get("/api/challenges")
def list_challenges() -> dict:
    return {"challenges": challenges.CHALLENGES}


@router.post("/api/challenges/check")
def check_challenge(request: ChallengeCheckRequest) -> dict:
    try:
        return challenges.check(request)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
