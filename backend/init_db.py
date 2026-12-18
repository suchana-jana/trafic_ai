"""Development database initialization script.

Safely verifies/creates the `ai_traffic_db` MySQL database and creates any missing
SQLAlchemy tables without dropping or resetting existing tables or records.
"""

from __future__ import annotations

import sys

from sqlalchemy import inspect, text
from sqlalchemy.exc import SQLAlchemyError

from database import (
    DB_HOST,
    DB_NAME,
    DB_PASSWORD,
    DB_PORT,
    DB_USER,
    create_tables,
    engine,
    ensure_database_exists,
)


def _safe_error(exc: Exception) -> str:
    msg = f"{exc.__class__.__name__}: {exc}"
    if DB_PASSWORD:
        msg = msg.replace(DB_PASSWORD, "***")
    return msg


def main() -> int:
    if not DB_USER or DB_USER == "your_mysql_username":
        print(
            "MySQL credentials are not configured yet. "
            "Please update backend/.env with your DB_USER and DB_PASSWORD."
        )
        return 1

    try:
        print(f"Connecting to MySQL server at {DB_HOST}:{DB_PORT}...")
        ensure_database_exists()
        print(f"Database '{DB_NAME}' is ready.")

        create_tables()
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))

        inspector = inspect(engine)
        tables = sorted(inspector.get_table_names())
        print(f"Verified {len(tables)} tables in '{DB_NAME}': {', '.join(tables)}")
        return 0
    except SQLAlchemyError as exc:
        print(f"Database initialization failed: {_safe_error(exc)}")
        return 1


if __name__ == "__main__":
    sys.exit(main())
