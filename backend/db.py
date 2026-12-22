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
            cur.execute(
                """
                CREATE TABLE IF NOT EXISTS user_profiles (
                    email TEXT PRIMARY KEY,
                    role TEXT NOT NULL,
                    full_name TEXT NOT NULL,
                    phone TEXT NOT NULL DEFAULT '',
                    department TEXT NOT NULL DEFAULT '',
                    bio TEXT NOT NULL DEFAULT '',
                    designation TEXT NOT NULL DEFAULT '',
                    employee_id TEXT NOT NULL DEFAULT '',
                    office_location TEXT NOT NULL DEFAULT '',
                    office_hours TEXT NOT NULL DEFAULT '',
                    staff_role TEXT NOT NULL DEFAULT 'hod',
                    assigned_subject TEXT NOT NULL DEFAULT '',
                    prn_reg_no TEXT NOT NULL DEFAULT '',
                    semester INTEGER NOT NULL DEFAULT 4,
                    division TEXT NOT NULL DEFAULT 'A',
                    cgpa DOUBLE PRECISION NOT NULL DEFAULT 8.0,
                    target_role TEXT NOT NULL DEFAULT 'AI / ML Engineer',
                    skills TEXT NOT NULL DEFAULT '',
                    linkedin_url TEXT NOT NULL DEFAULT '',
                    github_url TEXT NOT NULL DEFAULT '',
                    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                );
                """
            )
            cur.execute(
                "ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS staff_role TEXT NOT NULL DEFAULT 'hod';"
            )
            cur.execute(
                "ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS assigned_subject TEXT NOT NULL DEFAULT '';"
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


def bulk_create_students(
    payloads: list[dict[str, Any]], seed_path: Path
) -> list[dict[str, Any]]:
    """Persist multiple student records with sequential STU-XXXX IDs."""
    if not payloads:
        return []

    if not is_postgres_enabled():
        students = json.loads(seed_path.read_text(encoding="utf-8"))
        base_num = 1001 + len(students)
        created_list: list[dict[str, Any]] = []
        for idx, payload in enumerate(payloads):
            rec = {"id": f"STU-{base_num + idx}", **payload}
            students.insert(0, rec)
            created_list.append(rec)
        seed_path.write_text(json.dumps(students, indent=2), encoding="utf-8")
        return created_list

    ensure_schema_and_seed(seed_path)
    created_list = []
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

            for idx, payload in enumerate(payloads):
                student_id = f"STU-{next_num + idx}"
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
                created_list.append(dict(created) if created else {"id": student_id, **payload})
        conn.commit()
    return created_list


def _default_profile(user: dict[str, Any], seed_path: Path) -> dict[str, Any]:
    """Return sensible initial profile defaults for a Staff or Student user."""
    email = user.get("sub") or user.get("email", "")
    role = user.get("role", "student")
    name = user.get("name", "EduPathAI User")
    if role == "staff":
        staff_role = user.get("staff_role") or "hod"
        assigned_subject = user.get("assigned_subject") or (
            "All Department Subjects" if staff_role == "hod" else "Machine Learning"
        )
        return {
            "email": email,
            "role": "staff",
            "staff_role": staff_role,
            "assigned_subject": assigned_subject,
            "full_name": name,
            "phone": "",
            "department": "AI & Data Science",
            "bio": (
                "Head of Department overseeing full branch progression, T&P readiness, and academic compliance."
                if staff_role == "hod"
                else f"Subject faculty teaching {assigned_subject} and mentoring assigned students."
            ),
            "designation": "Head of Department (HOD)" if staff_role == "hod" else "Assistant Professor",
            "employee_id": "HOD-101" if staff_role == "hod" else "FAC-204",
            "office_location": "Academic Block B · Room 302",
            "office_hours": "Mon–Fri · 2:00 PM – 4:00 PM",
            "prn_reg_no": "",
            "semester": 6 if staff_role == "faculty" else 1,
            "division": "",
            "cgpa": 0.0,
            "target_role": "",
            "skills": "",
            "linkedin_url": "",
            "github_url": "",
        }
    return {
        "email": email,
        "role": "student",
        "staff_role": "",
        "assigned_subject": "",
        "full_name": name,
        "phone": "",
        "department": "B.E. AI & Data Science",
        "bio": "Engineering undergraduate focused on machine learning, full-stack systems, and campus placements.",
        "designation": "",
        "employee_id": "",
        "office_location": "",
        "office_hours": "",
        "prn_reg_no": "25EN02U009F",
        "semester": 4,
        "division": "A",
        "cgpa": 8.4,
        "target_role": "AI / ML Engineer",
        "skills": "python, sql, scikit-learn, git",
        "linkedin_url": "",
        "github_url": "",
    }


def _profiles_json_path(seed_path: Path) -> Path:
    return seed_path.parent / "user_profiles.json"


def get_user_profile(user: dict[str, Any], seed_path: Path) -> dict[str, Any]:
    """Fetch the user's saved profile from Neon PostgreSQL or local JSON fallback."""
    email = (user.get("sub") or user.get("email", "")).strip().lower()
    if not is_postgres_enabled():
        p_path = _profiles_json_path(seed_path)
        if p_path.exists():
            profiles = json.loads(p_path.read_text(encoding="utf-8"))
            if email in profiles:
                return profiles[email]
        return _default_profile(user, seed_path)

    ensure_schema_and_seed(seed_path)
    with _connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT email, role, full_name, phone, department, bio,
                       designation, employee_id, office_location, office_hours,
                       staff_role, assigned_subject,
                       prn_reg_no, semester, division, cgpa, target_role,
                       skills, linkedin_url, github_url
                FROM user_profiles
                WHERE email = %s;
                """,
                (email,),
            )
            row = cur.fetchone()
            if row:
                return dict(row)
    return _default_profile(user, seed_path)


def upsert_user_profile(
    email: str, role: str, payload: dict[str, Any], seed_path: Path
) -> dict[str, Any]:
    """Insert or update a user's profile in Neon PostgreSQL or local JSON fallback."""
    normalized_email = email.strip().lower()
    record = {
        "email": normalized_email,
        "role": role,
        "full_name": payload.get("full_name", "").strip(),
        "phone": payload.get("phone", "").strip(),
        "department": payload.get("department", "").strip(),
        "bio": payload.get("bio", "").strip(),
        "designation": payload.get("designation", "").strip(),
        "employee_id": payload.get("employee_id", "").strip(),
        "office_location": payload.get("office_location", "").strip(),
        "office_hours": payload.get("office_hours", "").strip(),
        "staff_role": payload.get("staff_role", "").strip() or ("hod" if role == "staff" else ""),
        "assigned_subject": payload.get("assigned_subject", "").strip(),
        "prn_reg_no": payload.get("prn_reg_no", "").strip(),
        "semester": int(payload.get("semester", 4)),
        "division": payload.get("division", "").strip(),
        "cgpa": round(float(payload.get("cgpa", 0.0)), 2),
        "target_role": payload.get("target_role", "").strip(),
        "skills": payload.get("skills", "").strip(),
        "linkedin_url": payload.get("linkedin_url", "").strip(),
        "github_url": payload.get("github_url", "").strip(),
    }

    if not is_postgres_enabled():
        p_path = _profiles_json_path(seed_path)
        profiles: dict[str, Any] = {}
        if p_path.exists():
            profiles = json.loads(p_path.read_text(encoding="utf-8"))
        profiles[normalized_email] = record
        p_path.write_text(json.dumps(profiles, indent=2), encoding="utf-8")
        return record

    ensure_schema_and_seed(seed_path)
    with _connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO user_profiles (
                    email, role, full_name, phone, department, bio,
                    designation, employee_id, office_location, office_hours,
                    staff_role, assigned_subject,
                    prn_reg_no, semester, division, cgpa, target_role,
                    skills, linkedin_url, github_url, updated_at
                )
                VALUES (
                    %s, %s, %s, %s, %s, %s,
                    %s, %s, %s, %s,
                    %s, %s,
                    %s, %s, %s, %s, %s,
                    %s, %s, %s, NOW()
                )
                ON CONFLICT (email) DO UPDATE SET
                    role = EXCLUDED.role,
                    full_name = EXCLUDED.full_name,
                    phone = EXCLUDED.phone,
                    department = EXCLUDED.department,
                    bio = EXCLUDED.bio,
                    designation = EXCLUDED.designation,
                    employee_id = EXCLUDED.employee_id,
                    office_location = EXCLUDED.office_location,
                    office_hours = EXCLUDED.office_hours,
                    staff_role = EXCLUDED.staff_role,
                    assigned_subject = EXCLUDED.assigned_subject,
                    prn_reg_no = EXCLUDED.prn_reg_no,
                    semester = EXCLUDED.semester,
                    division = EXCLUDED.division,
                    cgpa = EXCLUDED.cgpa,
                    target_role = EXCLUDED.target_role,
                    skills = EXCLUDED.skills,
                    linkedin_url = EXCLUDED.linkedin_url,
                    github_url = EXCLUDED.github_url,
                    updated_at = NOW()
                RETURNING email, role, full_name, phone, department, bio,
                          designation, employee_id, office_location, office_hours,
                          staff_role, assigned_subject,
                          prn_reg_no, semester, division, cgpa, target_role,
                          skills, linkedin_url, github_url;
                """,
                (
                    record["email"],
                    record["role"],
                    record["full_name"],
                    record["phone"],
                    record["department"],
                    record["bio"],
                    record["designation"],
                    record["employee_id"],
                    record["office_location"],
                    record["office_hours"],
                    record["staff_role"],
                    record["assigned_subject"],
                    record["prn_reg_no"],
                    record["semester"],
                    record["division"],
                    record["cgpa"],
                    record["target_role"],
                    record["skills"],
                    record["linkedin_url"],
                    record["github_url"],
                ),
            )
            saved = cur.fetchone()
        conn.commit()
    return dict(saved) if saved else record
