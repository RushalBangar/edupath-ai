"use client";

import React, { useState } from "react";
import {
  Activity,
  Briefcase,
  Eye,
  EyeOff,
  FileSearch,
  GraduationCap,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { apiGet, apiPost, setAuthToken } from "@/lib/api";
import type { AuthUser, StudentRecord } from "@/components/StudentsModule";
import type { PortalRole } from "@/components/AuthModal";

interface LoginPageProps {
  backendStatus: "connecting" | "online" | "offline";
  onAuthSuccess: (user: AuthUser, students: StudentRecord[]) => void;
}

export default function LoginPage({ backendStatus, onAuthSuccess }: LoginPageProps) {
  const [portal, setPortal] = useState<PortalRole>("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isStaff = portal === "staff";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiPost<{ access_token: string; user: AuthUser }>("/api/auth/login", {
        email,
        password,
        portal,
      });
      setAuthToken(res.access_token);
      let loadedStudents: StudentRecord[] = [];
      if (res.user.role === "staff") {
        loadedStudents = await apiGet<StudentRecord[]>("/api/students");
      }
      onAuthSuccess(res.user, loadedStudents);
    } catch {
      setError(
        isStaff
          ? "Invalid staff credentials. Please check your faculty email and password."
          : "Invalid student credentials. Please check your campus email and password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-indigo-50/50 to-teal-50/40 p-4 sm:p-6">
      {/* Subtle decorative background blobs */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-indigo-200/35 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-teal-200/35 blur-3xl" />

      <div className="animate-fade-slide-up relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xl lg:grid-cols-12">
        {/* Left Showcase Panel */}
        <div
          className={`relative flex flex-col justify-between p-8 text-white transition-all duration-500 lg:col-span-6 lg:p-10 ${
            isStaff
              ? "bg-gradient-to-br from-indigo-700 via-indigo-600 to-blue-600"
              : "bg-gradient-to-br from-teal-700 via-emerald-600 to-indigo-700"
          }`}
        >
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm shadow-inner">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">EduPathAI</h1>
                <p className="text-xs text-white/80">Education &amp; Career Intelligence</p>
              </div>
            </div>

            <div className="mt-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
                {isStaff ? (
                  <>
                    <ShieldCheck className="h-3.5 w-3.5" /> Faculty &amp; Staff Gateway
                  </>
                ) : (
                  <>
                    <GraduationCap className="h-3.5 w-3.5" /> Student Intelligence Gateway
                  </>
                )}
              </span>

              <h2 className="mt-4 text-2xl font-bold leading-tight sm:text-3xl">
                {isStaff
                  ? "Cohort Analytics & Early-Warning Risk AI"
                  : "Your AI Co-Pilot for Academics & Careers"}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/85">
                {isStaff
                  ? "Monitor student GPA, attendance trends, and ML-predicted academic risk tiers from one unified advising workspace."
                  : "Evaluate university admissions, predict academic performance, audit your resume for ATS, and build personalized career roadmaps."}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-sm">
                <Activity className="h-4 w-4 text-white/90" />
                <p className="mt-2 text-xs font-semibold">Performance ML</p>
                <p className="mt-0.5 text-[11px] text-white/75">93.5% risk accuracy</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-sm">
                <FileSearch className="h-4 w-4 text-white/90" />
                <p className="mt-2 text-xs font-semibold">ATS Resume AI</p>
                <p className="mt-0.5 text-[11px] text-white/75">TF-IDF &amp; skill gaps</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-sm">
                <Briefcase className="h-4 w-4 text-white/90" />
                <p className="mt-2 text-xs font-semibold">8 Career Tracks</p>
                <p className="mt-0.5 text-[11px] text-white/75">Roadmaps &amp; prep</p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-white/20 pt-5 text-xs text-white/85">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5" /> Role-based protected access
            </span>
            <span>7 Integrated AI Modules</span>
          </div>
        </div>

        {/* Right Sign-In Form Panel */}
        <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Sign in to Portal</h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose your role gateway to access EduPathAI
            </p>

            {/* Segmented Role Switcher */}
            <div className="mt-6 grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1.5">
              <button
                type="button"
                onClick={() => {
                  setPortal("student");
                  setError(null);
                }}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                  !isStaff
                    ? "bg-white text-teal-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <GraduationCap className="h-4 w-4" />
                Student Portal
              </button>
              <button
                type="button"
                onClick={() => {
                  setPortal("staff");
                  setError(null);
                }}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                  isStaff
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                Staff / Faculty
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {isStaff ? "Staff Email Address" : "Student Email Address"}
                </label>
                <input
                  type="email"
                  required
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isStaff ? "admin@edupath.ai" : "student@edupath.ai"}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Password</label>
                <div className="relative mt-1.5">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-11 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-2.5 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="animate-fade-slide-up rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-md active:scale-[0.98] disabled:opacity-50 transition cursor-pointer ${
                  isStaff
                    ? "bg-indigo-600 hover:bg-indigo-700"
                    : "bg-teal-600 hover:bg-teal-700"
                }`}
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading
                  ? "Signing in..."
                  : isStaff
                  ? "Sign In to Staff Portal"
                  : "Sign In to Student Portal"}
              </button>
            </form>
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  backendStatus === "online"
                    ? "bg-emerald-500"
                    : backendStatus === "connecting"
                    ? "bg-amber-400 animate-pulse"
                    : "bg-rose-500"
                }`}
              />
              <span>
                ML Engine:{" "}
                <strong className="font-semibold text-slate-700">
                  {backendStatus === "online"
                    ? "Online"
                    : backendStatus === "connecting"
                    ? "Connecting..."
                    : "Offline"}
                </strong>
              </span>
            </div>
            <span className="text-[11px] text-slate-400">FastAPI + scikit-learn</span>
          </div>
        </div>
      </div>
    </div>
  );
}
