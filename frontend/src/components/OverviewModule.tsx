"use client";

import React from "react";
import {
  Activity,
  Award,
  BookOpen,
  Briefcase,
  Cpu,
  FileSearch,
  GraduationCap,
  MessageSquareCode,
  Users,
} from "lucide-react";

export type ModuleId =
  | "overview"
  | "admission"
  | "students"
  | "performance"
  | "resume"
  | "career"
  | "learning"
  | "interview";

interface OverviewProps {
  metrics: {
    student_performance_model?: {
      algorithm: string;
      dataset_rows: number;
      r2_score: number;
      mae: number;
      risk_accuracy: number;
    };
    career_recommendation_model?: {
      algorithm: string;
      dataset_rows: number;
      accuracy: number;
      num_tracks: number;
    };
  } | null;
  students: { gpa: number; attendance: number; risk: "Low" | "Medium" | "High" }[];
  isAuthenticated: boolean;
  onNavigate: (id: ModuleId) => void;
}

const MODULES: {
  id: ModuleId;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  badge: string;
}[] = [
  {
    id: "admission",
    title: "AI Admission Assistant",
    desc: "Evaluate university program eligibility, admission probability, and prerequisite gaps.",
    icon: GraduationCap,
    badge: "Logistic Scoring",
  },
  {
    id: "students",
    title: "Smart Student Management",
    desc: "Monitor cohort GPA, attendance, study cadence, and early-warning risk flags.",
    icon: Users,
    badge: "Cohort Analytics",
  },
  {
    id: "performance",
    title: "Student Performance Prediction",
    desc: "Random Forest regression & classification predicting final score and risk tier.",
    icon: Activity,
    badge: "Random Forest ML",
  },
  {
    id: "resume",
    title: "AI Resume Analyzer",
    desc: "TF-IDF & ATS parser scoring keyword coverage, action verbs, and quantified impact.",
    icon: FileSearch,
    badge: "NLP & TF-IDF",
  },
  {
    id: "career",
    title: "Career Recommendation Engine",
    desc: "Multi-class ML classifier matching skills & aptitude to 8 high-growth tech tracks.",
    icon: Briefcase,
    badge: "ML Classifier",
  },
  {
    id: "learning",
    title: "Personalized Learning Path",
    desc: "Skill-gap-driven week-by-week curriculum with curated resources and milestones.",
    icon: BookOpen,
    badge: "Adaptive Roadmap",
  },
  {
    id: "interview",
    title: "AI Interview Prep Assistant",
    desc: "Role-specific technical, system design, and behavioral rubric evaluation.",
    icon: MessageSquareCode,
    badge: "Rubric AI",
  },
];

export default function OverviewModule({
  metrics,
  students,
  isAuthenticated,
  onNavigate,
}: OverviewProps) {
  const perf = metrics?.student_performance_model;
  const career = metrics?.career_recommendation_model;
  const studentCount = students.length;
  const lowCount = students.filter((s) => s.risk === "Low").length;
  const medCount = students.filter((s) => s.risk === "Medium").length;
  const highCount = students.filter((s) => s.risk === "High").length;
  const avgGpa = studentCount
    ? (students.reduce((acc, s) => acc + s.gpa, 0) / studentCount).toFixed(2)
    : "—";
  const avgAtt = studentCount
    ? (students.reduce((acc, s) => acc + s.attendance, 0) / studentCount).toFixed(1)
    : "—";

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-500 p-6 text-white shadow-lg">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide uppercase">
              <Cpu className="h-3.5 w-3.5" /> Problem Statement 01 · Live ML Platform
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
              EduPathAI Intelligence Suite
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-blue-50">
              Unified AI platform connecting university admissions, student success telemetry,
              predictive ML modeling, resume optimization, and career readiness.
            </p>
          </div>
          <div className="flex shrink-0 gap-3">
            <button
              onClick={() => onNavigate("performance")}
              className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow hover:bg-indigo-50 active:scale-[0.98] transition cursor-pointer"
            >
              Run ML Predictor
            </button>
            <button
              onClick={() => onNavigate("resume")}
              className="rounded-xl bg-indigo-900/40 border border-white/25 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-900/60 active:scale-[0.98] transition cursor-pointer"
            >
              Analyze Resume
            </button>
          </div>
        </div>
      </div>

      {/* Live ML Model Telemetry */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Performance Model R²</span>
            <Activity className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {perf ? (
              perf.r2_score.toFixed(3)
            ) : (
              <span className="inline-block h-7 w-16 animate-pulse rounded-md bg-slate-200 align-middle" />
            )}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            MAE: {perf ? `${perf.mae} pts` : "—"} · {perf?.dataset_rows ?? 1000} records
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Risk Classifier Accuracy</span>
            <Award className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {perf ? (
              `${(perf.risk_accuracy * 100).toFixed(1)}%`
            ) : (
              <span className="inline-block h-7 w-16 animate-pulse rounded-md bg-slate-200 align-middle" />
            )}
          </p>
          <p className="mt-1 text-xs text-slate-500">RandomForestClassifier (120 trees)</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Career Engine Accuracy</span>
            <Briefcase className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {career ? (
              `${(career.accuracy * 100).toFixed(1)}%`
            ) : (
              <span className="inline-block h-7 w-16 animate-pulse rounded-md bg-slate-200 align-middle" />
            )}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            TF-IDF + RF across {career?.num_tracks ?? 8} tracks
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Managed Student Cohort</span>
            <Users className="h-4 w-4 text-teal-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {isAuthenticated ? studentCount : "Protected"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isAuthenticated
              ? `Avg GPA: ${avgGpa} · Avg Att: ${avgAtt}%`
              : "Staff sign-in required"}
          </p>
        </div>
      </div>

      {/* Cohort Risk Distribution Bar */}
      {studentCount > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Cohort Risk Distribution</h3>
              <p className="text-xs text-slate-500">
                Real-time academic risk breakdown across {studentCount} managed students
              </p>
            </div>
            <div className="flex gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5 text-emerald-700">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Low ({lowCount})
              </span>
              <span className="flex items-center gap-1.5 text-amber-700">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Medium ({medCount})
              </span>
              <span className="flex items-center gap-1.5 text-rose-700">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> High ({highCount})
              </span>
            </div>
          </div>
          <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="bg-emerald-500 transition-all duration-500 ease-out"
              style={{ width: `${(lowCount / studentCount) * 100}%` }}
            />
            <div
              className="bg-amber-400 transition-all duration-500 ease-out"
              style={{ width: `${(medCount / studentCount) * 100}%` }}
            />
            <div
              className="bg-rose-500 transition-all duration-500 ease-out"
              style={{ width: `${(highCount / studentCount) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* 7 Modules Grid */}
      <div>
        <h3 className="mb-3 text-base font-semibold text-slate-800">
          Integrated Intelligence Modules (7 / 7)
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                onClick={() => onNavigate(m.id)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md active:scale-[0.99] cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-200">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                      {m.badge}
                    </span>
                  </div>
                  <h4 className="mt-4 font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                    {m.title}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{m.desc}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                  <span>Open module</span>
                  <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
