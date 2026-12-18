"""Database connectivity, schema, CRUD, and session-lifecycle verification tests."""

from __future__ import annotations

import sys
import unittest
import uuid
from pathlib import Path

from sqlalchemy import inspect, text

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from database import (  # noqa: E402
    DB_NAME,
    DB_USER,
    SessionLocal,
    create_tables,
    engine,
    ensure_database_exists,
    get_db,
)
from models import Junction, SignalRecord  # noqa: E402

EXPECTED_TABLES = {
    "users",
    "video_records",
    "traffic_records",
    "accidents",
    "junctions",
    "signal_records",
    "notifications",
    "user_settings",
}


class TestMySQLDatabase(unittest.TestCase):
    """Verify MySQL connectivity, table creation, temporary record CRUD, and cleanup."""

    @classmethod
    def setUpClass(cls) -> None:
        if not DB_USER or DB_USER == "your_mysql_username":
            raise unittest.SkipTest(
                "MySQL credentials are not configured in backend/.env yet."
            )
        ensure_database_exists()
        create_tables()

    def test_01_mysql_connection_succeeds(self) -> None:
        with engine.connect() as conn:
            result = conn.execute(text("SELECT 1")).scalar()
        self.assertEqual(result, 1)

    def test_02_database_name_is_correct(self) -> None:
        with engine.connect() as conn:
            active_db = conn.execute(text("SELECT DATABASE()")).scalar()
        self.assertEqual(active_db, DB_NAME)

    def test_03_all_required_tables_exist(self) -> None:
        inspector = inspect(engine)
        existing_tables = set(inspector.get_table_names())
        missing = EXPECTED_TABLES - existing_tables
        self.assertEqual(missing, set(), f"Missing tables: {sorted(missing)}")

    def test_04_insert_retrieve_and_cleanup_temporary_record(self) -> None:
        temp_name = f"__test_junction_{uuid.uuid4().hex[:10]}"
        junction_id = None

        db = SessionLocal()
        try:
            temp_junction = Junction(
                junction_name=temp_name,
                location_name="Temporary Test Intersection",
                latitude=22.5726,
                longitude=88.3639,
                traffic_density=12.5,
                congestion_level="Free Flow",
                is_active=False,
            )
            db.add(temp_junction)
            db.flush()

            temp_signal = SignalRecord(
                junction_id=temp_junction.id,
                current_signal_status="green",
                recommended_green_time=30,
                recommended_yellow_time=5,
                recommended_red_time=30,
                is_simulated=True,
            )
            db.add(temp_signal)
            db.commit()
            junction_id = temp_junction.id
        finally:
            db.close()

        read_db = SessionLocal()
        try:
            fetched = (
                read_db.query(Junction)
                .filter(Junction.id == junction_id)
                .first()
            )
            self.assertIsNotNone(fetched)
            self.assertEqual(fetched.junction_name, temp_name)
            self.assertEqual(len(fetched.signal_records), 1)
            self.assertEqual(fetched.signal_records[0].recommended_green_time, 30)
        finally:
            if junction_id is not None:
                row = (
                    read_db.query(Junction)
                    .filter(Junction.id == junction_id)
                    .first()
                )
                if row is not None:
                    read_db.delete(row)
                    read_db.commit()
            read_db.close()

    def test_05_get_db_dependency_closes_session(self) -> None:
        gen = get_db()
        db = next(gen)
        self.assertEqual(db.execute(text("SELECT 1")).scalar(), 1)
        gen.close()
        self.assertFalse(db.in_transaction())


if __name__ == "__main__":
    unittest.main(verbosity=2)
