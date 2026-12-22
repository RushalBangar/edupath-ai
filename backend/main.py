"""
EduPathAI FastAPI Backend Server.
Exposes REST API endpoints for all 7 Education & Career Intelligence modules.
"""

from __future__ import annotations

import io
from contextlib import asynccontextmanager
from typing import Any

from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from pypdf import PdfReader

from auth import UserRole, authenticate_user, create_access_token, require_auth, require_staff
from db import (
    create_student as db_create_student,
    ensure_schema_and_seed,
    get_user_profile as db_get_user_profile,
    is_postgres_enabled,
    list_students as db_list_students,
    upsert_user_profile as db_upsert_user_profile,
)
from ml_engine import CAREER_PROFILES, DATA_DIR, ml_engine


@asynccontextmanager
async def lifespan(_: FastAPI):
    ensure_schema_and_seed(DATA_DIR / "students_cohort.json")
    yield


app = FastAPI(
    title="EduPathAI Intelligence API",
    description="AI-Powered Education & Career Intelligence Platform (PS-01)",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PerformancePredictRequest(BaseModel):
    attendance_rate: float = Field(85.0, ge=0, le=100)
    study_hours_per_week: float = Field(16.0, ge=0, le=60)
    previous_gpa: float = Field(7.8, ge=0, le=10.0)
    assignment_completion: float = Field(88.0, ge=0, le=100)
    quiz_avg: float = Field(80.0, ge=0, le=100)
    tutoring_sessions: int = Field(1, ge=0, le=20)


class CareerRecommendRequest(BaseModel):
    skills: list[str]
    interests: list[str] = []
    math_score: float = Field(80.0, ge=0, le=100)
    coding_score: float = Field(82.0, ge=0, le=100)
    communication_score: float = Field(78.0, ge=0, le=100)
    gpa: float = Field(8.1, ge=0, le=10.0)


class ResumeAnalyzeRequest(BaseModel):
    resume_text: str = Field(..., min_length=20)
    target_role: str = "AI / ML Engineer"


class LearningPathRequest(BaseModel):
    target_role: str = "AI / ML Engineer"
    current_skills: list[str] = []
    hours_per_week: int = Field(10, ge=1, le=50)


class AdmissionEvaluateRequest(BaseModel):
    gpa: float = Field(8.2, ge=0, le=10.0)
    test_score: int = Field(88, ge=0, le=100)
    skills: list[str] = []
    essays_strength: int = Field(4, ge=1, le=5)
    extracurriculars: int = Field(4, ge=1, le=5)


class StudentCreateRequest(BaseModel):
    name: str
    program: str
    semester: int = Field(1, ge=1, le=8)
    gpa: float = Field(8.0, ge=0, le=10.0)
    attendance: float = Field(85.0, ge=0, le=100)
    study_hours: float = Field(14.0, ge=0, le=60)
    target_career: str = "AI / ML Engineer"


class LoginRequest(BaseModel):
    email: str
    password: str
    portal: UserRole = "staff"


class ProfileUpdateRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field("", max_length=30)
    department: str = Field("", max_length=120)
    bio: str = Field("", max_length=500)
    designation: str = Field("", max_length=120)
    employee_id: str = Field("", max_length=40)
    office_location: str = Field("", max_length=120)
    office_hours: str = Field("", max_length=120)
    prn_reg_no: str = Field("", max_length=40)
    semester: int = Field(4, ge=1, le=8)
    division: str = Field("A", max_length=10)
    cgpa: float = Field(8.0, ge=0, le=10.0)
    target_role: str = Field("AI / ML Engineer", max_length=120)
    skills: str = Field("", max_length=400)
    linkedin_url: str = Field("", max_length=200)
    github_url: str = Field("", max_length=200)


class InterviewEvaluateRequest(BaseModel):
    role: str = "AI / ML Engineer"
    question_id: str
    answer_text: str = Field(..., min_length=5)


@app.get("/health")
def health() -> dict[str, str]:
    return {
        "status": "healthy",
        "service": "EduPathAI ML Backend",
        "storage": "postgresql" if is_postgres_enabled() else "json",
    }


@app.get("/api/models/metrics")
def get_model_metrics() -> dict[str, Any]:
    return {
        "student_performance_model": {
            "algorithm": "RandomForestRegressor & RandomForestClassifier",
            **ml_engine.perf_metrics,
        },
        "career_recommendation_model": {
            "algorithm": "TF-IDF + RandomForestClassifier + Cosine Skill Overlap",
            **ml_engine.career_metrics,
        },
        "available_career_tracks": list(CAREER_PROFILES.keys()),
    }


def _format_profile_subtitle(profile: dict[str, Any]) -> str:
    if profile.get("role") == "staff":
        parts = [p for p in [profile.get("designation"), profile.get("department")] if p]
        return " · ".join(parts) or "Faculty & Advising"
    parts = [
        p
        for p in [
            profile.get("prn_reg_no"),
            profile.get("department"),
            f"Sem {profile['semester']}" if profile.get("semester") else "",
        ]
        if p
    ]
    return " · ".join(parts) or "Engineering Student"


@app.post("/api/auth/login")
def login(req: LoginRequest) -> dict[str, Any]:
    user = authenticate_user(req.email, req.password, req.portal)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    profile = db_get_user_profile(
        {"sub": user["email"], "name": user["name"], "role": user["role"]},
        DATA_DIR / "students_cohort.json",
    )
    enriched_user = {
        **user,
        "name": profile.get("full_name") or user["name"],
        "subtitle": _format_profile_subtitle(profile),
    }
    return {
        "access_token": create_access_token(enriched_user),
        "token_type": "bearer",
        "user": enriched_user,
    }


@app.get("/api/auth/me")
def get_me(user: dict[str, Any] = Depends(require_auth)) -> dict[str, Any]:
    profile = db_get_user_profile(user, DATA_DIR / "students_cohort.json")
    return {
        "email": user["sub"],
        "name": profile.get("full_name") or user["name"],
        "role": user["role"],
        "subtitle": _format_profile_subtitle(profile),
    }


@app.get("/api/profile")
def get_my_profile(user: dict[str, Any] = Depends(require_auth)) -> dict[str, Any]:
    return db_get_user_profile(user, DATA_DIR / "students_cohort.json")


@app.put("/api/profile")
def update_my_profile(
    req: ProfileUpdateRequest,
    user: dict[str, Any] = Depends(require_auth),
) -> dict[str, Any]:
    saved = db_upsert_user_profile(
        user["sub"],
        user["role"],
        req.model_dump(),
        DATA_DIR / "students_cohort.json",
    )
    return {
        "profile": saved,
        "user": {
            "email": saved["email"],
            "name": saved["full_name"],
            "role": saved["role"],
            "subtitle": _format_profile_subtitle(saved),
        },
    }


@app.get("/api/students")
def list_students(_: dict[str, Any] = Depends(require_staff)) -> list[dict[str, Any]]:
    return db_list_students(DATA_DIR / "students_cohort.json")


@app.get("/api/students/summary")
def students_summary(_: dict[str, Any] = Depends(require_staff)) -> dict[str, Any]:
    students = db_list_students(DATA_DIR / "students_cohort.json")
    total = len(students)
    if total == 0:
        return {"total": 0, "avg_gpa": 0, "avg_attendance": 0, "risk_counts": {"Low": 0, "Medium": 0, "High": 0}}
    risk_counts = {"Low": 0, "Medium": 0, "High": 0}
    for s in students:
        tier = s.get("risk", "Low")
        risk_counts[tier] = risk_counts.get(tier, 0) + 1
    return {
        "total": total,
        "avg_gpa": round(sum(s["gpa"] for s in students) / total, 2),
        "avg_attendance": round(sum(s["attendance"] for s in students) / total, 1),
        "avg_study_hours": round(sum(s["study_hours"] for s in students) / total, 1),
        "risk_counts": risk_counts,
    }


@app.post("/api/students")
def add_student(
    req: StudentCreateRequest,
    _: dict[str, Any] = Depends(require_staff),
) -> dict[str, Any]:
    risk = "Low"
    if req.gpa < 6.5 or req.attendance < 75:
        risk = "High"
    elif req.gpa < 7.5 or req.attendance < 82:
        risk = "Medium"

    payload = {
        "name": req.name,
        "program": req.program,
        "semester": req.semester,
        "gpa": round(req.gpa, 2),
        "attendance": round(req.attendance, 1),
        "study_hours": round(req.study_hours, 1),
        "risk": risk,
        "target_career": req.target_career,
    }
    return db_create_student(payload, DATA_DIR / "students_cohort.json")


@app.post("/api/performance/predict")
def predict_performance(req: PerformancePredictRequest) -> dict[str, Any]:
    return ml_engine.predict_performance(req.model_dump())


@app.post("/api/career/recommend")
def recommend_career(req: CareerRecommendRequest) -> dict[str, Any]:
    recommendations = ml_engine.recommend_careers(
        skills=req.skills,
        interests=req.interests,
        math_score=req.math_score,
        coding_score=req.coding_score,
        communication_score=req.communication_score,
        gpa=req.gpa,
    )
    return {"recommendations": recommendations}


@app.post("/api/resume/analyze")
def analyze_resume(req: ResumeAnalyzeRequest) -> dict[str, Any]:
    return ml_engine.analyze_resume(req.resume_text, req.target_role)


@app.post("/api/resume/upload")
async def analyze_resume_upload(
    file: UploadFile = File(...), target_role: str = Form("AI / ML Engineer")
) -> dict[str, Any]:
    content = await file.read()
    text = ""
    if file.filename and file.filename.lower().endswith(".pdf"):
        try:
            reader = PdfReader(io.BytesIO(content))
            text = "\n".join(page.extract_text() or "" for page in reader.pages)
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Failed to parse PDF: {exc}") from exc
    else:
        text = content.decode("utf-8", errors="ignore")

    if len(text.strip()) < 20:
        raise HTTPException(status_code=400, detail="Could not extract enough text from uploaded resume.")
    return ml_engine.analyze_resume(text, target_role)


@app.post("/api/learning-path/generate")
def generate_learning_path(req: LearningPathRequest) -> dict[str, Any]:
    return ml_engine.generate_learning_path(
        target_role=req.target_role,
        current_skills=req.current_skills,
        hours_per_week=req.hours_per_week,
    )


@app.post("/api/admission/evaluate")
def evaluate_admission(req: AdmissionEvaluateRequest) -> dict[str, Any]:
    return {
        "programs": ml_engine.evaluate_admission(
            gpa=req.gpa,
            test_score=req.test_score,
            skills=req.skills,
            essays_strength=req.essays_strength,
            extracurriculars=req.extracurriculars,
        )
    }


@app.get("/api/interview/questions")
def interview_questions(role: str = "AI / ML Engineer") -> dict[str, Any]:
    return {"role": role, "questions": ml_engine.get_interview_questions(role)}


@app.post("/api/interview/evaluate")
def interview_evaluate(req: InterviewEvaluateRequest) -> dict[str, Any]:
    return ml_engine.evaluate_interview_answer(req.role, req.question_id, req.answer_text)
