"""
Database persistence layer for EduPathAI.

Uses Neon PostgreSQL when DATABASE_URL is configured, and falls back to
local JSON storage (backend/data/students_cohort.json) for offline dev.
"""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

import psycopg
from psycopg.rows import dict_row

_INITIALIZED = False


def get_database_url() -> str:
    """Return normalized PostgreSQL connection string from DATABASE_URL, if set."""
    url = os.getenv("DATABASE_URL", "").strip()
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://") :]
    return url


def is_postgres_enabled() -> bool:
    """Return True when DATABASE_URL is configured."""
    return bool(get_database_url())


def _connect() -> psycopg.Connection[dict[str, Any]]:
    return psycopg.connect(get_database_url(), row_factory=dict_row)


def ensure_schema_and_seed(seed_path: Path) -> None:
    """Create the students table and seed initial cohort records if empty."""
    global _INITIALIZED
    if _INITIALIZED or not is_postgres_enabled():
        return

    with _connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                CREATE TABLE IF NOT EXISTS students (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    program TEXT NOT NULL,
                    semester INTEGER NOT NULL,
                    gpa DOUBLE PRECISION NOT NULL,
                    attendance DOUBLE PRECISION NOT NULL,
                    study_hours DOUBLE PRECISION NOT NULL,
                    risk TEXT NOT NULL,
                    target_career TEXT NOT NULL,
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                );
                """
            )
            cur.execute("SELECT COUNT(*) AS cnt FROM students;")
            row = cur.fetchone()
            count = int(row["cnt"]) if row else 0

            if count == 0 and seed_path.exists():
                seed_students = json.loads(seed_path.read_text(encoding="utf-8"))
                for s in seed_students:
                    cur.execute(
                        """
                        INSERT INTO students (
                            id, name, program, semester, gpa, attendance,
                            study_hours, risk, target_career
                        )
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                        ON CONFLICT (id) DO NOTHING;
                        """,
                        (
                            s["id"],
                            s["name"],
                            s["program"],
                            int(s["semester"]),
                            float(s["gpa"]),
                            float(s["attendance"]),
                            float(s["study_hours"]),
                            s["risk"],
                            s["target_career"],
                        ),
                    )
        conn.commit()
    _INITIALIZED = True


def list_students(seed_path: Path) -> list[dict[str, Any]]:
    """Return all student records ordered newest-first."""
    if not is_postgres_enabled():
        return json.loads(seed_path.read_text(encoding="utf-8"))

    ensure_schema_and_seed(seed_path)
    with _connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, name, program, semester, gpa, attendance,
                       study_hours, risk, target_career
                FROM students
                ORDER BY created_at DESC, id DESC;
                """
            )
            return list(cur.fetchall())


def create_student(payload: dict[str, Any], seed_path: Path) -> dict[str, Any]:
    """Persist a new student record with a unique STU-XXXX id and return it."""
    if not is_postgres_enabled():
        students = json.loads(seed_path.read_text(encoding="utf-8"))
        new_student = {
            "id": f"STU-{1001 + len(students)}",
            **payload,
        }
        students.insert(0, new_student)
        seed_path.write_text(json.dumps(students, indent=2), encoding="utf-8")
        return new_student

    ensure_schema_and_seed(seed_path)
    with _connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT COALESCE(
                    MAX(CAST(SUBSTRING(id FROM 5) AS INTEGER)),
                    1000
                ) + 1 AS next_num
                FROM students
                WHERE id ~ '^STU-[0-9]+$';
                """
            )
            row = cur.fetchone()
            next_num = int(row["next_num"]) if row else 1001
            student_id = f"STU-{next_num}"

            cur.execute(
                """
                INSERT INTO students (
                    id, name, program, semester, gpa, attendance,
                    study_hours, risk, target_career
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING id, name, program, semester, gpa, attendance,
                          study_hours, risk, target_career;
                """,
                (
                    student_id,
                    payload["name"],
                    payload["program"],
                    int(payload["semester"]),
                    float(payload["gpa"]),
                    float(payload["attendance"]),
                    float(payload["study_hours"]),
                    payload["risk"],
                    payload["target_career"],
                ),
            )
            created = cur.fetchone()
        conn.commit()
    return dict(created) if created else {"id": student_id, **payload}
