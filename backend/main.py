"""FastAPI application entry point for Phase 2 (Database Integration)."""

from __future__ import annotations

from fastapi import Depends, FastAPI, HTTPException, status
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

import models  # noqa: F401  # Ensure ORM models are registered on Base.metadata
from database import DB_NAME, DB_PASSWORD, get_db
from schemas import DatabaseHealthResponse, HealthResponse

SERVICE_NAME = "AI-Based Traffic Management and Accident Response System"

app = FastAPI(
    title=SERVICE_NAME,
    version="0.2.0",
    description="Phase 2 backend with MySQL and SQLAlchemy database integration.",
)


def _safe_error(exc: Exception) -> str:
    msg = str(exc)
    if DB_PASSWORD:
        msg = msg.replace(DB_PASSWORD, "***")
    return msg


@app.get("/", response_model=HealthResponse, tags=["Health"])
def read_root() -> HealthResponse:
    """Basic root endpoint confirming the FastAPI backend is running."""
    return HealthResponse(status="running", service=SERVICE_NAME)


@app.get("/health", response_model=HealthResponse, tags=["Health"])
def health_check() -> HealthResponse:
    """Liveness check for the FastAPI service."""
    return HealthResponse(status="ok", service=SERVICE_NAME)


@app.get("/health/db", response_model=DatabaseHealthResponse, tags=["Health"])
def database_health_check(db: Session = Depends(get_db)) -> DatabaseHealthResponse:
    """Verify live MySQL connectivity using a SQLAlchemy session."""
    try:
        db.execute(text("SELECT 1"))
        active_db = db.execute(text("SELECT DATABASE()")).scalar() or DB_NAME
        return DatabaseHealthResponse(
            status="ok",
            database=str(active_db),
            connected=True,
            detail="MySQL connection successful.",
        )
    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "status": "error",
                "database": DB_NAME,
                "connected": False,
                "detail": _safe_error(exc),
            },
        ) from exc
