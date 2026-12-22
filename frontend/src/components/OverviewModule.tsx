"use client";

import React from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  Compass,
  FileSearch,
  FileWarning,
  GraduationCap,
  MessageSquareCode,
  Sparkles,
  Users,
} from "lucide-react";
import type { AuthUser } from "@/components/StudentsModule";

export type ModuleId =
  | "overview"
  | "admission"
  | "students"
  | "defaulters"
  | "placement"
  | "analytics"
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
  user: AuthUser;
  onNavigate: (id: ModuleId) => void;
}

const MODULES: {
  id: ModuleId;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  badge: string;
  roles?: ("staff" | "student")[];
  staffRoles?: ("hod" | "faculty")[];
}[] = [
  {
    id: "students",
    title: "Smart Student Management",
    desc: "Monitor cohort CGPA, attendance, batch CSV imports, and HOD risk exports.",
    icon: Users,
    badge: "Cohort Tracking",
    roles: ["staff"],
  },
  {
    id: "defaulters",
    title: "Defaulter & Attendance Watch",
    desc: "Track students below the 75% attendance rule and draft PTG parent notices.",
    icon: FileWarning,
    badge: "75% Rule",
    roles: ["staff"],
  },
  {
    id: "placement",
    title: "T&P Placement Readiness",
    desc: "Filter drive eligibility by company CGPA cutoffs, attendance, and target roles.",
    icon: Briefcase,
    badge: "T&P Cell",
    roles: ["staff"],
    staffRoles: ["hod"],
  },
  {
    id: "analytics",
    title: "Branch & Semester Analytics",
    desc: "Compare average CGPA, attendance compliance, and risk mix across branches.",
    icon: BarChart3,
    badge: "HOD Insights",
    roles: ["staff"],
    staffRoles: ["hod"],
  },
  {
    id: "performance",
    title: "Student Performance Predictor",
    desc: "Forecast final scores, projected GPA, and personalized academic action plans.",
    icon: Activity,
    badge: "Readiness",
  },
  {
    id: "admission",
    title: "Higher Studies & PG Readiness",
    desc: "Evaluate eligibility for M.Tech (GATE), MBA (CAT), MS, and Departmental Honors.",
    icon: GraduationCap,
    badge: "Higher Studies",
    roles: ["student"],
  },
  {
    id: "resume",
    title: "AI Resume Analyzer",
    desc: "Check ATS compatibility, keyword coverage, action verbs, and measurable impact.",
    icon: FileSearch,
    badge: "Resume Review",
    roles: ["student"],
  },
  {
    id: "career",
    title: "Career Recommendation Engine",
    desc: "Match your skills and interests to 8 high-growth technology and analytics tracks.",
    icon: Briefcase,
    badge: "Career Paths",
    roles: ["student"],
  },
  {
    id: "learning",
    title: "Personalized Learning Path",
    desc: "Build a week-by-week study curriculum with curated resources and milestones.",
    icon: BookOpen,
    badge: "Study Roadmap",
    roles: ["student"],
  },
  {
    id: "interview",
    title: "AI Interview Prep Assistant",
    desc: "Practice role-specific technical, system design, and behavioral interview prompts.",
    icon: MessageSquareCode,
    badge: "Interview Prep",
    roles: ["student"],
  },
];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function OverviewModule({
  metrics,
  students,
  user,
  onNavigate,
}: OverviewProps) {
  const isStaff = user.role === "staff";
  const isFaculty = isStaff && user.staff_role === "faculty";
  const staffRole: "hod" | "faculty" = isFaculty ? "faculty" : "hod";
  const perf = metrics?.student_performance_model;
  const career = metrics?.career_recommendation_model;
  const studentCount = students.length;
  const lowCount = students.filter((s) => s.risk === "Low").length;
  const medCount = students.filter((s) => s.risk === "Medium").length;
  const highCount = students.filter((s) => s.risk === "High").length;
  const defaulterCount = students.filter((s) => s.attendance < 75).length;
  const avgGpa = studentCount
    ? (students.reduce((acc, s) => acc + s.gpa, 0) / studentCount).toFixed(2)
    : "—";
  const avgAtt = studentCount
    ? (students.reduce((acc, s) => acc + s.attendance, 0) / studentCount).toFixed(1)
    : "—";

  const visibleModules = MODULES.filter((m) => {
    if (m.roles && !m.roles.includes(user.role)) return false;
    if (isStaff && m.staffRoles && !m.staffRoles.includes(staffRole)) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Option A: Tinted Frosted-Glass Hero Banner with Time-Aware Greeting & Live Chips */}
      <div
        className={`glass-card relative overflow-hidden rounded-2xl p-5 md:p-6 border-l-4 ${
          isStaff ? "border-l-[#0037B0]" : "border-l-[#006A61]"
        }`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            isStaff
              ? "bg-gradient-to-r from-[#0037B0]/[0.06] via-transparent to-[#006A61]/[0.06]"
              : "bg-gradient-to-r from-[#006A61]/[0.07] via-transparent to-[#0037B0]/[0.05]"
          }`}
        />
        <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border ${
                isStaff
                  ? "bg-[#CAD3FF]/45 text-[#0037B0] border-[#0037B0]/20"
                  : "bg-[#86F2E4]/55 text-[#005750] border-[#006A61]/20"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {getGreeting()}, {user.name}
            </span>

            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] md:text-[28px]">
                {isFaculty
                  ? `Subject Workspace · ${user.assigned_subject || "Assigned Subject"}`
                  : isStaff
                  ? "Department Advising Overview (HOD)"
                  : "Your Engineering & T&P Hub"}
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-[#334155]">
                {isFaculty
                  ? "Monitor attendance defaulters, internal progress, and exam readiness for your assigned subject batch."
                  : isStaff
                  ? "Monitor whole-branch standing, identify 75% attendance defaulters early, and oversee T&P readiness."
                  : "Track your semester readiness, review your resume for campus placements, and build your skill roadmap."}
              </p>
            </div>

            {/* Live Action Chips */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {isStaff ? (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate("defaulters")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border transition cursor-pointer ${
                      defaulterCount > 0
                        ? "bg-rose-50/90 text-rose-700 border-rose-200 hover:bg-rose-100"
                        : "bg-emerald-50/90 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                    }`}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {defaulterCount} Defaulter{defaulterCount === 1 ? "" : "s"} (&lt;75% Att)
                  </button>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 border border-[#C4C5D7]/60 px-3 py-1 text-xs font-medium text-[#1E293B]">
                    <Users className="h-3.5 w-3.5 text-[#0037B0]" />
                    {studentCount} Students · Avg CGPA {avgGpa}
                  </span>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 border border-[#C4C5D7]/60 px-3 py-1 text-xs font-medium text-[#1E293B]">
                    <GraduationCap className="h-3.5 w-3.5 text-[#006A61]" />
                    {user.subtitle || "B.E. / B.Tech Engineering"}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate("resume")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#86F2E4]/50 border border-[#006A61]/25 px-3 py-1 text-xs font-semibold text-[#005750] hover:bg-[#86F2E4]/75 transition cursor-pointer"
                  >
                    <FileSearch className="h-3.5 w-3.5" />
                    Next Step: T&amp;P Resume Check
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2.5">
            <button
              onClick={() => onNavigate(isStaff ? "students" : "performance")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-md active:scale-[0.98] transition cursor-pointer ${
                isStaff
                  ? "bg-gradient-to-r from-[#0037B0] to-[#1D4ED8] hover:from-[#002B8C] hover:to-[#1E40AF] shadow-[0_10px_22px_-6px_rgba(0,55,176,0.4)]"
                  : "bg-gradient-to-r from-[#005750] to-[#006F66] hover:from-[#00453F] hover:to-[#005A52] shadow-[0_10px_22px_-6px_rgba(0,87,80,0.4)]"
              }`}
            >
              {isStaff ? <Users className="h-4 w-4" /> : <Activity className="h-4 w-4" />}
              {isStaff ? "Manage Cohort" : "Check Readiness"}
            </button>
            <button
              onClick={() => onNavigate(isStaff ? "performance" : "resume")}
              className="inline-flex items-center gap-2 rounded-xl border border-[#C4C5D7]/80 bg-white/85 px-4 py-2.5 text-sm font-semibold text-[#0F172A] shadow-xs hover:bg-white active:scale-[0.98] transition cursor-pointer"
            >
              {isStaff ? (
                <Activity className="h-4 w-4 text-[#0037B0]" />
              ) : (
                <FileSearch className="h-4 w-4 text-[#006A61]" />
              )}
              {isStaff ? "Predict Student Risk" : "Review My Resume"}
            </button>
          </div>
        </div>
      </div>

      {/* Role-Specific Summary Cards */}
      {isStaff ? (
        <>
          <div className="animate-stagger grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="glass-card rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-medium text-[#434655]">
                <span>Managed Student Cohort</span>
                <Users className="h-4 w-4 text-[#006A61]" />
              </div>
              <p className="font-display mt-2 text-2xl font-bold text-[#0F172A]">
                {studentCount}
              </p>
              <p className="mt-1 text-xs text-[#434655]">
                Avg CGPA: {avgGpa} · Avg Att: {avgAtt}%
              </p>
            </div>

            <div className="glass-card rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-medium text-[#434655]">
                <span>Performance Model R²</span>
                <Activity className="h-4 w-4 text-[#0037B0]" />
              </div>
              <p className="font-display mt-2 text-2xl font-bold text-[#0F172A]">
                {perf ? (
                  perf.r2_score.toFixed(3)
                ) : (
                  <span className="inline-block h-7 w-16 animate-pulse rounded-md bg-slate-200 align-middle" />
                )}
              </p>
              <p className="mt-1 text-xs text-[#434655]">
                MAE: {perf ? `${perf.mae} pts` : "—"} · {perf?.dataset_rows ?? 1000} records
              </p>
            </div>

            <div className="glass-card rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-medium text-[#434655]">
                <span>Risk Classifier Accuracy</span>
                <Award className="h-4 w-4 text-[#006A61]" />
              </div>
              <p className="font-display mt-2 text-2xl font-bold text-[#0F172A]">
                {perf ? (
                  `${(perf.risk_accuracy * 100).toFixed(1)}%`
                ) : (
                  <span className="inline-block h-7 w-16 animate-pulse rounded-md bg-slate-200 align-middle" />
                )}
              </p>
              <p className="mt-1 text-xs text-[#434655]">Low / Medium / High Risk</p>
            </div>

            <div className="glass-card rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-medium text-[#434655]">
                <span>Career Engine Accuracy</span>
                <Briefcase className="h-4 w-4 text-[#1D4ED8]" />
              </div>
              <p className="font-display mt-2 text-2xl font-bold text-[#0F172A]">
                {career ? (
                  `${(career.accuracy * 100).toFixed(1)}%`
                ) : (
                  <span className="inline-block h-7 w-16 animate-pulse rounded-md bg-slate-200 align-middle" />
                )}
              </p>
              <p className="mt-1 text-xs text-[#434655]">
                Across {career?.num_tracks ?? 8} career tracks
              </p>
            </div>
          </div>

          {studentCount > 0 && (
            <div className="glass-card rounded-2xl p-5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#0F172A]">
                    Cohort Risk Distribution
                  </h3>
                  <p className="text-xs text-[#434655]">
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
        </>
      ) : (
        <div className="animate-stagger grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs font-medium text-[#434655]">
              <span>Student Profile</span>
              <GraduationCap className="h-4 w-4 text-[#006A61]" />
            </div>
            <p className="font-display mt-2 text-lg font-bold text-[#0F172A] truncate">
              {user.name}
            </p>
            <p className="mt-1 text-xs text-[#434655] truncate">
              {user.subtitle || "Active Student Account"}
            </p>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs font-medium text-[#434655]">
              <span>Career Tracks</span>
              <Compass className="h-4 w-4 text-[#0037B0]" />
            </div>
            <p className="font-display mt-2 text-2xl font-bold text-[#0F172A]">
              {career?.num_tracks ?? 8} Pathways
            </p>
            <p className="mt-1 text-xs text-[#434655]">
              Personalized fit &amp; skill-gap roadmaps
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("resume")}
            className="glass-card group rounded-2xl p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/85 hover:border-[#006A61]/35 hover:shadow-md cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs font-medium text-[#434655]">
              <span>Recommended Next Step</span>
              <ArrowRight className="h-4 w-4 text-[#006A61] transition-transform duration-200 group-hover:translate-x-1" />
            </div>
            <p className="font-display mt-2 text-lg font-bold text-[#005750]">
              Run a Resume Check
            </p>
            <p className="mt-1 text-xs text-[#434655]">
              Upload your PDF or text resume to uncover missing skills
            </p>
          </button>
        </div>
      )}

      {/* Tools Grid */}
      <div>
        <h3 className="font-display mb-3 text-base font-semibold text-[#0F172A]">
          {isStaff
            ? `Advising & Intelligence Tools (${visibleModules.length})`
            : `Your Career & Study Tools (${visibleModules.length})`}
        </h3>
        <div className="animate-stagger grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleModules.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                onClick={() => onNavigate(m.id)}
                className="glass-card group flex flex-col justify-between rounded-2xl p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/85 hover:border-[#0037B0]/30 hover:shadow-[0_14px_30px_-10px_rgba(0,55,176,0.16)] active:scale-[0.99] cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="rounded-xl bg-[#CAD3FF]/55 p-2.5 text-[#0037B0] group-hover:bg-gradient-to-br group-hover:from-[#0037B0] group-hover:to-[#1D4ED8] group-hover:text-white transition-all duration-200">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-[#EBEEF2]/90 px-2.5 py-0.5 text-[11px] font-medium text-[#434655]">
                      {m.badge}
                    </span>
                  </div>
                  <h4 className="font-display mt-4 font-semibold text-[#0F172A] group-hover:text-[#0037B0] transition-colors">
                    {m.title}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#434655]">{m.desc}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0037B0]">
                  <span>Open tool</span>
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
