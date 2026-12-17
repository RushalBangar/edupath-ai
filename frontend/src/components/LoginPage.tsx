"use client";

import React, { useState } from "react";
import {
  Activity,
  ArrowRight,
  Briefcase,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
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

const ROLE_COPY: Record<
  PortalRole,
  {
    badgeText: string;
    headline: string;
    subtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    cta: string;
  }
> = {
  student: {
    badgeText: "Student Intelligence Gateway",
    headline: "Your AI Co-Pilot for Academics & Careers",
    subtitle:
      "Evaluate university admissions, predict academic performance, audit your resume for ATS, and build personalized career roadmaps.",
    emailLabel: "Student Email Address",
    emailPlaceholder: "student@edupath.ai",
    cta: "Sign In to Student Portal",
  },
  staff: {
    badgeText: "Faculty & Staff Gateway",
    headline: "Cohort Analytics & Early-Warning Risk AI",
    subtitle:
      "Monitor student GPA, attendance trends, and ML-predicted academic risk tiers from one unified advising workspace.",
    emailLabel: "Staff Email Address",
    emailPlaceholder: "admin@edupath.ai",
    cta: "Sign In to Staff Portal",
  },
};

export default function LoginPage({ backendStatus, onAuthSuccess }: LoginPageProps) {
  const [portal, setPortal] = useState<PortalRole>("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isStaff = portal === "staff";
  const copy = ROLE_COPY[portal];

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
      setAuthToken(res.access_token, rememberMe);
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
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 lg:p-8 overflow-hidden bg-[#F7FAFE] text-[#181C1F] selection:bg-[#86F2E4] selection:text-[#006F66]">
      {/* Atmospheric Glassmorphic Light-Field Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background: isStaff
            ? "radial-gradient(circle at 14% 20%, rgba(183, 196, 255, 0.9) 0%, transparent 46%), radial-gradient(circle at 86% 18%, rgba(202, 211, 255, 0.78) 0%, transparent 44%), radial-gradient(circle at 52% 90%, rgba(0, 55, 176, 0.24) 0%, transparent 52%), radial-gradient(circle at 82% 82%, rgba(134, 242, 228, 0.42) 0%, transparent 42%), linear-gradient(135deg, #F7FAFE 0%, #E7EEFC 55%, #EEF3FB 100%)"
            : "radial-gradient(circle at 12% 18%, rgba(202, 211, 255, 0.85) 0%, transparent 44%), radial-gradient(circle at 86% 16%, rgba(134, 242, 228, 0.82) 0%, transparent 44%), radial-gradient(circle at 52% 88%, rgba(0, 106, 97, 0.22) 0%, transparent 50%), radial-gradient(circle at 18% 82%, rgba(13, 148, 136, 0.22) 0%, transparent 44%), linear-gradient(135deg, #F7FAFE 0%, #EAF2FC 50%, #E2F5F2 100%)",
        }}
      />
      {/* Subtle architectural dot-grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.065]"
        style={{
          backgroundImage: "radial-gradient(#0037B0 0.85px, transparent 0.85px)",
          backgroundSize: "26px 26px",
        }}
      />
      {/* Drifting luminous ambient orbs */}
      <div
        aria-hidden="true"
        className={`animate-float-slow pointer-events-none absolute -top-24 left-[12%] h-96 w-96 rounded-full blur-3xl transition-colors duration-700 ${
          isStaff ? "bg-[#0037B0]/22" : "bg-[#1D4ED8]/18"
        }`}
      />
      <div
        aria-hidden="true"
        className={`animate-float-reverse pointer-events-none absolute -bottom-24 right-[12%] h-[26rem] w-[26rem] rounded-full blur-3xl transition-colors duration-700 ${
          isStaff ? "bg-[#2151DA]/20" : "bg-[#0D9488]/25"
        }`}
      />
      <div
        aria-hidden="true"
        className="animate-float-slow pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-80 w-80 rounded-full bg-[#86F2E4]/35 blur-3xl"
      />

      {/* Main Frosted Glass Portal Container */}
      <main className="animate-fade-slide-up relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-white/45 backdrop-blur-xl ring-1 ring-inset ring-white/85 border border-white/60 shadow-[0_32px_80px_-16px_rgba(0,55,176,0.18)]">
        {/* Specular top-edge glass highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-95"
        />
        {/* Left Panel: Brand, Role Context & AI Capabilities */}
        <section
          className={`lg:col-span-6 p-6 sm:p-8 lg:p-12 backdrop-blur-md border-b lg:border-b-0 lg:border-r border-white/55 flex flex-col justify-between gap-8 transition-colors duration-500 ${
            isStaff ? "bg-[#0037B0]/[0.07]" : "bg-[#006A61]/[0.06]"
          }`}
        >
          <div className="flex flex-col gap-6">
            {/* Brand Header */}
            <header className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#0037B0] to-[#006A61] text-white flex items-center justify-center shadow-[0_8px_20px_-4px_rgba(0,55,176,0.35)]">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span
                  className="text-xl font-bold tracking-tight text-[#181C1F]"
                  style={{ fontFamily: "var(--font-space-grotesk), sans-serif" }}
                >
                  EduPathAI
                </span>
                <span className="text-xs text-[#434655]">
                  Education &amp; Career Intelligence
                </span>
              </div>
            </header>

            {/* Role-Aware Gateway Badge & Hero Copy */}
            <div key={portal} className="animate-fade-slide-up flex flex-col gap-4">
              <div className="flex items-center">
                <span
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 backdrop-blur-md border text-xs font-medium uppercase tracking-wider shadow-xs ${
                    isStaff
                      ? "border-[#0037B0]/25 text-[#0037B0]"
                      : "border-[#006A61]/25 text-[#006A61]"
                  }`}
                >
                  {isStaff ? (
                    <ShieldCheck className="h-4 w-4" />
                  ) : (
                    <GraduationCap className="h-4 w-4" />
                  )}
                  <span>{copy.badgeText}</span>
                </span>
              </div>

              <div className="flex flex-col gap-3">
                <h1
                  className="text-[32px] leading-[38px] lg:text-[42px] lg:leading-[50px] font-bold tracking-[-0.75px] text-[#181C1F] text-balance"
                  style={{ fontFamily: "var(--font-space-grotesk), sans-serif" }}
                >
                  {copy.headline}
                </h1>
                <p className="text-base leading-6 text-[#434655] max-w-prose">
                  {copy.subtitle}
                </p>
              </div>
            </div>

            {/* 3 Frosted Glass Feature Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <article className="group p-4 rounded-2xl bg-white/55 backdrop-blur-md ring-1 ring-inset ring-white/85 border border-white/60 shadow-sm flex flex-col gap-2.5 transition-all duration-200 hover:-translate-y-1 hover:bg-white/75 hover:border-[#0D9488]/35 hover:shadow-[0_10px_24px_-6px_rgba(0,106,97,0.18)]">
                <div className="w-8 h-8 rounded-lg bg-[#86F2E4]/85 text-[#006F66] flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                  <Activity className="h-4 w-4" />
                </div>
                <header className="flex flex-col gap-0.5">
                  <h2 className="text-sm font-semibold text-[#181C1F]">Performance ML</h2>
                  <p className="text-xs text-[#434655] tabular-nums">93.5% risk accuracy</p>
                </header>
              </article>

              <article className="group p-4 rounded-2xl bg-white/55 backdrop-blur-md ring-1 ring-inset ring-white/85 border border-white/60 shadow-sm flex flex-col gap-2.5 transition-all duration-200 hover:-translate-y-1 hover:bg-white/75 hover:border-[#0037B0]/35 hover:shadow-[0_10px_24px_-6px_rgba(0,55,176,0.18)]">
                <div className="w-8 h-8 rounded-lg bg-[#CAD3FF]/85 text-[#0037B0] flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                  <FileText className="h-4 w-4" />
                </div>
                <header className="flex flex-col gap-0.5">
                  <h2 className="text-sm font-semibold text-[#181C1F]">ATS Resume AI</h2>
                  <p className="text-xs text-[#434655]">TF-IDF &amp; skill gaps</p>
                </header>
              </article>

              <article className="group p-4 rounded-2xl bg-white/55 backdrop-blur-md ring-1 ring-inset ring-white/85 border border-white/60 shadow-sm flex flex-col gap-2.5 transition-all duration-200 hover:-translate-y-1 hover:bg-white/75 hover:border-[#0D9488]/35 hover:shadow-[0_10px_24px_-6px_rgba(0,106,97,0.18)]">
                <div className="w-8 h-8 rounded-lg bg-[#86F2E4]/85 text-[#006F66] flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                  <Briefcase className="h-4 w-4" />
                </div>
                <header className="flex flex-col gap-0.5">
                  <h2 className="text-sm font-semibold text-[#181C1F]">8 Career Tracks</h2>
                  <p className="text-xs text-[#434655]">Roadmaps &amp; prep</p>
                </header>
              </article>
            </div>
          </div>

          {/* Left Footer Metadata */}
          <footer className="pt-4 border-t border-white/60 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-[#434655]">
              <Lock className="h-4 w-4 text-[#006A61]" />
              <span className="text-xs font-medium">Role-based protected access</span>
            </div>
            <span
              className="text-[13px] font-medium text-[#434655] tabular-nums"
              style={{ fontFamily: "var(--font-ibm-plex-mono), monospace" }}
            >
              7 Integrated AI Modules
            </span>
          </footer>
        </section>

        {/* Right Panel: Frosted Glass Login Form */}
        <section className="lg:col-span-6 p-6 sm:p-8 lg:p-12 bg-white/60 backdrop-blur-xl flex flex-col justify-between gap-8">
          <div className="flex flex-col gap-6 w-full max-w-md mx-auto">
            {/* Form Heading */}
            <div className="flex flex-col gap-1.5">
              <h2
                className="text-[30px] leading-[38px] font-bold tracking-[-0.5px] text-[#181C1F]"
                style={{ fontFamily: "var(--font-space-grotesk), sans-serif" }}
              >
                Sign in to Portal
              </h2>
              <p className="text-sm text-[#434655]">
                Choose your role gateway to access EduPathAI
              </p>
            </div>

            {/* Role Switcher (Segmented Glass Pill) */}
            <div
              role="tablist"
              aria-label="Role gateway"
              className="grid grid-cols-2 gap-1 p-1.5 rounded-full bg-[#EBEEF2]/65 backdrop-blur-md border border-white/80 shadow-inner"
            >
              <button
                type="button"
                role="tab"
                aria-selected={!isStaff}
                onClick={() => {
                  setPortal("student");
                  setError(null);
                }}
                className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-full text-sm font-semibold transition-all duration-150 cursor-pointer ${
                  !isStaff
                    ? "bg-white/95 text-[#006A61] shadow-sm ring-1 ring-[#006A61]/15"
                    : "text-[#434655] hover:text-[#181C1F]"
                }`}
              >
                <GraduationCap className="h-4 w-4" />
                <span>Student Portal</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isStaff}
                onClick={() => {
                  setPortal("staff");
                  setError(null);
                }}
                className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-full text-sm font-semibold transition-all duration-150 cursor-pointer ${
                  isStaff
                    ? "bg-white/95 text-[#0037B0] shadow-sm ring-1 ring-[#0037B0]/15"
                    : "text-[#434655] hover:text-[#181C1F]"
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Staff / Faculty</span>
              </button>
            </div>

            {/* Sign-In Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* Email Input */}
              <label className="group flex flex-col gap-1.5 w-full">
                <span className="text-xs font-semibold tracking-wide text-[#181C1F]">
                  {copy.emailLabel}
                </span>
                <div className="relative flex items-center">
                  <Mail
                    className={`h-4 w-4 text-[#434655] transition-colors absolute left-3.5 z-10 pointer-events-none ${
                      isStaff
                        ? "group-focus-within:text-[#0037B0]"
                        : "group-focus-within:text-[#006A61]"
                    }`}
                  />
                  <input
                    type="email"
                    required
                    autoFocus
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={copy.emailPlaceholder}
                    className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white/65 backdrop-blur-sm border border-[#C4C5D7]/70 text-[#181C1F] placeholder:text-[#434655]/65 text-sm focus:bg-white/90 focus:outline-none transition-all duration-150 ${
                      isStaff
                        ? "focus:border-[#0037B0] focus:ring-2 focus:ring-[#0037B0]/20"
                        : "focus:border-[#006A61] focus:ring-2 focus:ring-[#006A61]/20"
                    }`}
                  />
                </div>
              </label>

              {/* Password Input */}
              <div className="group flex flex-col gap-1.5 w-full">
                <label
                  htmlFor="login-password-input"
                  className="text-xs font-semibold tracking-wide text-[#181C1F]"
                >
                  Password
                </label>
                <div className="relative flex items-center">
                  <Lock
                    className={`h-4 w-4 text-[#434655] transition-colors absolute left-3.5 z-10 pointer-events-none ${
                      isStaff
                        ? "group-focus-within:text-[#0037B0]"
                        : "group-focus-within:text-[#006A61]"
                    }`}
                  />
                  <input
                    id="login-password-input"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className={`w-full pl-10 pr-11 py-2.5 rounded-xl bg-white/65 backdrop-blur-sm border border-[#C4C5D7]/70 text-[#181C1F] placeholder:text-[#434655]/65 text-sm focus:bg-white/90 focus:outline-none transition-all duration-150 ${
                      isStaff
                        ? "focus:border-[#0037B0] focus:ring-2 focus:ring-[#0037B0]/20"
                        : "focus:border-[#006A61] focus:ring-2 focus:ring-[#006A61]/20"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2 inline-flex items-center justify-center w-8 h-8 rounded-full text-[#434655] hover:bg-white/80 hover:text-[#181C1F] transition-colors duration-150 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Keep Signed In */}
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className={`w-4 h-4 rounded border-[#747686] ${
                    isStaff
                      ? "text-[#0037B0] focus:ring-[#0037B0]/30 accent-[#0037B0]"
                      : "text-[#006A61] focus:ring-[#006A61]/30 accent-[#006A61]"
                  }`}
                />
                <span className="text-sm text-[#434655]">
                  Keep me signed in on this device
                </span>
              </label>

              {error && (
                <div className="animate-fade-slide-up rounded-xl border border-[#BA1A1A]/25 bg-[#FFDAD6]/75 backdrop-blur-sm px-3.5 py-2.5 text-xs font-medium text-[#93000A]">
                  {error}
                </div>
              )}

              {/* Primary Submit CTA */}
              <button
                type="submit"
                disabled={loading}
                className={`group relative overflow-hidden w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.99] disabled:opacity-50 transition-all duration-150 cursor-pointer ${
                  isStaff
                    ? "bg-gradient-to-r from-[#0037B0] to-[#1D4ED8] hover:from-[#002B8C] hover:to-[#1E40AF] shadow-[0_12px_28px_-6px_rgba(0,55,176,0.4)] focus-visible:ring-[#0037B0]"
                    : "bg-gradient-to-r from-[#006A61] to-[#0D9488] hover:from-[#005750] hover:to-[#0F766E] shadow-[0_12px_28px_-6px_rgba(0,106,97,0.4)] focus-visible:ring-[#006A61]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                />
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <span>{copy.cta}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right Footer Engine Status */}
          <footer className="pt-4 border-t border-[#C4C5D7]/45 flex flex-wrap items-center justify-between gap-3 w-full max-w-md mx-auto">
            <div className="inline-flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  backendStatus === "online"
                    ? "bg-[#15803D]"
                    : backendStatus === "connecting"
                    ? "bg-[#B45309] animate-pulse"
                    : "bg-[#BA1A1A]"
                }`}
                aria-hidden="true"
              />
              <span className="text-xs text-[#181C1F]">
                ML Engine:{" "}
                <strong className="font-semibold">
                  {backendStatus === "online"
                    ? "Online"
                    : backendStatus === "connecting"
                    ? "Connecting..."
                    : "Offline"}
                </strong>
              </span>
            </div>
            <span
              className="text-[13px] font-medium text-[#434655]"
              style={{ fontFamily: "var(--font-ibm-plex-mono), monospace" }}
            >
              FastAPI + scikit-learn
            </span>
          </footer>
        </section>
      </main>
    </div>
  );
}
