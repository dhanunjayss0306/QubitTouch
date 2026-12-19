"""QubitTouch Studio API entry point.

Routers live in app/routers, Qiskit work in app/services, request
schemas in app/models, settings in app/core.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .core.config import settings
from .routers import algorithms, challenges, health, simulate, tutor

app = FastAPI(title=settings.app_title, version=settings.app_version)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

for module in (health, simulate, algorithms, tutor, challenges):
    app.include_router(module.router)
