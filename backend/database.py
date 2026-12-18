"""MySQL database configuration, SQLAlchemy engine, and session management."""

from __future__ import annotations

import os
import re
from pathlib import Path
from typing import Generator
from urllib.parse import quote_plus

from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session, declarative_base, sessionmaker

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

DB_HOST = os.getenv("DB_HOST", "localhost").strip()
DB_PORT = os.getenv("DB_PORT", "3306").strip()
DB_NAME = os.getenv("DB_NAME", "ai_traffic_db").strip()
DB_USER = os.getenv("DB_USER", "").strip()
DB_PASSWORD = os.getenv("DB_PASSWORD", "")

_VALID_DB_NAME = re.compile(r"^[A-Za-z0-9_]+$")


def build_database_url(include_db: bool = True) -> str:
    """Build the SQLAlchemy PyMySQL connection URL from environment variables."""
    encoded_user = quote_plus(DB_USER)
    encoded_password = quote_plus(DB_PASSWORD)
    db_path = f"/{DB_NAME}" if include_db else ""
    return (
        f"mysql+pymysql://{encoded_user}:{encoded_password}"
        f"@{DB_HOST}:{DB_PORT}{db_path}?charset=utf8mb4"
    )


DATABASE_URL = build_database_url(include_db=True)

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=3600,
    echo=False,
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

Base = declarative_base()


def get_db() -> Generator[Session, None, None]:
    """Yield a database session and close it when the request finishes."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def ensure_database_exists() -> None:
    """Create the configured MySQL database if it does not already exist."""
    if not _VALID_DB_NAME.match(DB_NAME):
        raise ValueError(
            "Invalid DB_NAME. Use only letters, numbers, and underscores."
        )

    server_engine = create_engine(
        build_database_url(include_db=False),
        pool_pre_ping=True,
        echo=False,
    )
    try:
        with server_engine.connect() as conn:
            conn.execute(
                text(
                    f"CREATE DATABASE IF NOT EXISTS `{DB_NAME}` "
                    "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
                )
            )
            conn.commit()
    finally:
        server_engine.dispose()


def create_tables() -> None:
    """Import all ORM models and create missing tables without dropping existing data."""
    import models  # noqa: F401  # Registers ORM models on Base.metadata

    Base.metadata.create_all(bind=engine)
