"use client";

import React, { useEffect, useState } from "react";
import {
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { apiGet, apiPost, setAuthToken } from "@/lib/api";
import type { AuthUser, StudentRecord } from "@/components/StudentsModule";

export type PortalRole = "staff" | "student";

interface AuthModalProps {
  open: boolean;
  initialPortal?: PortalRole;
  onClose: () => void;
  onAuthSuccess: (user: AuthUser, students: StudentRecord[]) => void;
}

export default function AuthModal({
  open,
  initialPortal = "staff",
  onClose,
  onAuthSuccess,
}: AuthModalProps) {
  const [portal, setPortal] = useState<PortalRole>(initialPortal);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPortal(initialPortal);
    setError(null);
  }, [initialPortal, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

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
      setPassword("");
      onClose();
    } catch {
      setError(
        isStaff
          ? "Invalid staff credentials. Please verify your faculty email and password."
          : "Invalid student credentials. Please verify your campus email and password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="animate-modal-in relative w-full max-w-3xl overflow-hidden rounded-3xl border border-white/60 bg-white/75 backdrop-blur-2xl ring-1 ring-inset ring-white/90 shadow-[0_32px_80px_-16px_rgba(0,55,176,0.22)] md:grid md:grid-cols-12">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign-in modal"
          className="absolute right-3.5 top-3.5 z-10 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Branded Info Panel */}
        <div
          className={`hidden md:flex md:col-span-5 flex-col justify-between p-6 text-white transition-colors duration-300 ${
            isStaff
              ? "bg-gradient-to-br from-[#0037B0] via-[#1D4ED8] to-[#2151DA]"
              : "bg-gradient-to-br from-[#005750] via-[#006A61] to-[#006F66]"
          }`}
        >
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide">
              <Sparkles className="h-3.5 w-3.5" />
              {isStaff ? "Faculty & Advising" : "Student Portal"}
            </div>
            <h3 className="mt-4 text-xl font-bold leading-snug">
              {isStaff
                ? "Smart Cohort & Risk Intelligence"
                : "Personalized AI Career & Study Hub"}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-white/85">
              {isStaff
                ? "Sign in with your institutional staff account to view protected student records, monitor early-warning risk flags, and add cohort profiles."
                : "Sign in with your student account to access personalized AI admissions, resume diagnostics, career matching, and interview coaching."}
            </p>
          </div>

          <div className="space-y-2 border-t border-white/20 pt-4 text-xs text-white/90">
            <div className="flex items-center gap-2">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>Protected APIs · Zero public PII exposure</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>Role-based Staff &amp; Student gateways</span>
            </div>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="p-6 sm:p-7 md:col-span-7">
          <h2 id="auth-modal-title" className="text-lg font-bold text-slate-900">
            EduPathAI Portal Sign-In
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Select your gateway to continue
          </p>

          {/* Segmented Role Switcher */}
          <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setPortal("staff");
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                isStaff
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Staff / Faculty
            </button>
            <button
              type="button"
              onClick={() => {
                setPortal("student");
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                !isStaff
                  ? "bg-white text-teal-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              Student
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                {isStaff ? "Staff Email" : "Student Email"}
              </label>
              <input
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isStaff ? "admin@edupath.ai" : "student@edupath.ai"}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">Password</label>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-3 pr-10 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-2 rounded p-0.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow active:scale-[0.98] disabled:opacity-50 transition cursor-pointer ${
                isStaff
                  ? "bg-gradient-to-r from-[#0037B0] to-[#1D4ED8] hover:from-[#002B8C] hover:to-[#1E40AF]"
                  : "bg-gradient-to-r from-[#005750] to-[#006F66] hover:from-[#00453F] hover:to-[#005A52]"
              }`}
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading
                ? "Signing in..."
                : isStaff
                ? "Sign In as Staff"
                : "Sign In as Student"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
