"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  BookOpen,
  Briefcase,
  FileSearch,
  FileWarning,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  MessageSquareCode,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { apiGet, getAuthToken, setAuthToken } from "@/lib/api";
import OverviewModule, { ModuleId } from "@/components/OverviewModule";
import AdmissionModule from "@/components/AdmissionModule";
import StudentsModule, { AuthUser, StudentRecord } from "@/components/StudentsModule";
import AuthModal, { PortalRole } from "@/components/AuthModal";
import LoginPage from "@/components/LoginPage";
import ProfileModal from "@/components/ProfileModal";
import DefaulterWatchModule from "@/components/DefaulterWatchModule";
import PlacementReadinessModule from "@/components/PlacementReadinessModule";
import BranchAnalyticsModule from "@/components/BranchAnalyticsModule";
import PerformanceModule from "@/components/PerformanceModule";
import ResumeModule from "@/components/ResumeModule";
import CareerModule from "@/components/CareerModule";
import LearningPathModule from "@/components/LearningPathModule";
import InterviewModule from "@/components/InterviewModule";

interface MetricsResponse {
  student_performance_model: {
    algorithm: string;
    dataset_rows: number;
    r2_score: number;
    mae: number;
    risk_accuracy: number;
  };
  career_recommendation_model: {
    algorithm: string;
    dataset_rows: number;
    accuracy: number;
    num_tracks: number;
  };
  available_career_tracks: string[];
}

const NAV_ITEMS: {
  id: ModuleId;
  label: string;
  facultyLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: ("staff" | "student")[];
  staffRoles?: ("hod" | "faculty")[];
}[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  {
    id: "students",
    label: "Student Management",
    facultyLabel: "My Subject Cohort",
    icon: Users,
    roles: ["staff"],
  },
  {
    id: "defaulters",
    label: "Defaulter Watch",
    facultyLabel: "Subject Defaulters",
    icon: FileWarning,
    roles: ["staff"],
  },
  {
    id: "placement",
    label: "Placement Readiness",
    icon: Briefcase,
    roles: ["staff"],
    staffRoles: ["hod"],
  },
  {
    id: "analytics",
    label: "Branch Analytics",
    icon: BarChart3,
    roles: ["staff"],
    staffRoles: ["hod"],
  },
  { id: "performance", label: "Performance Predictor", icon: Activity },
  {
    id: "admission",
    label: "Higher Studies & PG",
    icon: GraduationCap,
    roles: ["student"],
  },
  { id: "resume", label: "Resume Analyzer", icon: FileSearch, roles: ["student"] },
  { id: "career", label: "Career Engine", icon: Briefcase, roles: ["student"] },
  { id: "learning", label: "Learning Path", icon: BookOpen, roles: ["student"] },
  { id: "interview", label: "Interview Prep", icon: MessageSquareCode, roles: ["student"] },
];

export default function HomePage() {
  const [active, setActive] = useState<ModuleId>("overview");
  const [navOpen, setNavOpen] = useState(true);
  const [metrics, setMetrics] = useState<MetricsResponse | null>(null);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const [authPortal, setAuthPortal] = useState<PortalRole>("staff");
  const [profileOpen, setProfileOpen] = useState(false);
  const [learningSeed, setLearningSeed] = useState<{ role?: string; skills?: string[] }>({});
  const [backendStatus, setBackendStatus] = useState<"connecting" | "online" | "offline">(
    "connecting"
  );

  const openAuthModal = (portal: PortalRole) => {
    setAuthPortal(portal);
    setAuthOpen(true);
  };

  const handleSendToLearningPath = (role: string, skills: string[]) => {
    setLearningSeed({ role, skills });
    setActive("learning");
  };

  const handleAuthSuccess = (loggedInUser: AuthUser, loadedStudents: StudentRecord[]) => {
    setUser(loggedInUser);
    setStudents(loadedStudents);
    setActive("overview");
  };

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    setStudents([]);
    setActive("overview");
  };

  useEffect(() => {
    apiGet<MetricsResponse>("/api/models/metrics")
      .then((m) => {
        setMetrics(m);
        setBackendStatus("online");
      })
      .catch(() => {
        setBackendStatus("offline");
      });

    if (getAuthToken()) {
      apiGet<AuthUser>("/api/auth/me")
        .then(async (me) => {
          setUser(me);
          if (me.role === "staff") {
            const list = await apiGet<StudentRecord[]>("/api/students");
            setStudents(list);
          }
        })
        .catch(() => {
          setAuthToken(null);
          setUser(null);
          setStudents([]);
        })
        .finally(() => {
          setAuthChecking(false);
        });
    } else {
      setAuthChecking(false);
    }
  }, []);

  const roles = metrics?.available_career_tracks ?? [
    "AI / ML Engineer",
    "Full-Stack Developer",
    "Data Scientist",
    "Cloud & DevOps Engineer",
    "Cybersecurity Analyst",
    "Product Manager (Tech)",
    "UI / UX Engineer",
    "Quantitative / FinTech Analyst",
  ];

  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (item.roles && (!user || !item.roles.includes(user.role))) return false;
    if (user?.role === "staff" && item.staffRoles) {
      const sr: "hod" | "faculty" = user.staff_role === "faculty" ? "faculty" : "hod";
      if (!item.staffRoles.includes(sr)) return false;
    }
    return true;
  });

  if (authChecking) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F7FAFE] p-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 18% 22%, rgba(202, 211, 255, 0.8) 0%, transparent 45%), radial-gradient(circle at 82% 78%, rgba(134, 242, 228, 0.72) 0%, transparent 45%), linear-gradient(135deg, #F7FAFE 0%, #EAF1FC 55%, #E4F5F2 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: "radial-gradient(#0037B0 0.85px, transparent 0.85px)",
            backgroundSize: "26px 26px",
          }}
        />
        <div
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-[#0037B0]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="animate-float-reverse pointer-events-none absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-[#0D9488]/20 blur-3xl"
        />

        <div className="glass-card animate-fade-slide-up relative z-10 flex w-full max-w-xs flex-col items-center rounded-3xl px-8 py-8 text-center">
          {/* Orbital Halo + Brand Mark */}
          <div className="relative flex h-20 w-20 items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#0037B0] border-r-[#006A61]/70 animate-spin"
              style={{ animationDuration: "1.15s" }}
            />
            <span
              aria-hidden="true"
              className="absolute inset-1.5 rounded-full border-2 border-transparent border-b-[#1D4ED8]/45 border-l-[#0D9488]/50 animate-spin"
              style={{ animationDirection: "reverse", animationDuration: "1.8s" }}
            />
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0037B0] to-[#006A61] text-white shadow-[0_10px_24px_-4px_rgba(0,55,176,0.4)]">
              <Sparkles className="h-6 w-6 animate-pulse" />
            </div>
          </div>

          <h2 className="font-display mt-5 text-lg font-bold tracking-tight text-[#0F172A]">
            EduPathAI
          </h2>
          <p className="mt-1 text-xs font-medium text-[#434655]">
            Verifying your campus session...
          </p>

          {/* Smooth Shimmer Progress Bar */}
          <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-[#E0E1F4]/80">
            <div className="animate-shimmer-bar h-full w-2/5 rounded-full bg-gradient-to-r from-[#0037B0] via-[#1D4ED8] to-[#006A61]" />
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage backendStatus={backendStatus} onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="relative min-h-screen flex flex-col lg:flex-row bg-[#F7FAFE] text-[#181C1F] selection:bg-[#86F2E4] selection:text-[#006F66]">
      {/* Atmospheric Glassmorphic Light-Field Backdrop (matched to LoginPage) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-all duration-700"
        style={{
          background:
            user.role === "staff"
              ? "radial-gradient(circle at 14% 20%, rgba(183, 196, 255, 0.9) 0%, transparent 46%), radial-gradient(circle at 86% 18%, rgba(202, 211, 255, 0.78) 0%, transparent 44%), radial-gradient(circle at 52% 90%, rgba(0, 55, 176, 0.24) 0%, transparent 52%), radial-gradient(circle at 82% 82%, rgba(134, 242, 228, 0.42) 0%, transparent 42%), linear-gradient(135deg, #F7FAFE 0%, #E7EEFC 55%, #EEF3FB 100%)"
              : "radial-gradient(circle at 12% 18%, rgba(202, 211, 255, 0.85) 0%, transparent 44%), radial-gradient(circle at 86% 16%, rgba(134, 242, 228, 0.82) 0%, transparent 44%), radial-gradient(circle at 52% 88%, rgba(0, 106, 97, 0.22) 0%, transparent 50%), radial-gradient(circle at 18% 82%, rgba(13, 148, 136, 0.22) 0%, transparent 44%), linear-gradient(135deg, #F7FAFE 0%, #EAF2FC 50%, #E2F5F2 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.06]"
        style={{
          backgroundImage: "radial-gradient(#0037B0 0.85px, transparent 0.85px)",
          backgroundSize: "26px 26px",
        }}
      />
      <div
        aria-hidden="true"
        className={`animate-float-slow pointer-events-none fixed -top-24 left-[12%] z-0 h-96 w-96 rounded-full blur-3xl transition-colors duration-700 ${
          user.role === "staff" ? "bg-[#0037B0]/22" : "bg-[#1D4ED8]/18"
        }`}
      />
      <div
        aria-hidden="true"
        className={`animate-float-reverse pointer-events-none fixed -bottom-24 right-[12%] z-0 h-[26rem] w-[26rem] rounded-full blur-3xl transition-colors duration-700 ${
          user.role === "staff" ? "bg-[#2151DA]/20" : "bg-[#0D9488]/25"
        }`}
      />
      <div
        aria-hidden="true"
        className="animate-float-slow pointer-events-none fixed top-1/2 left-1/2 z-0 -translate-x-1/2 -translate-y-1/2 h-80 w-80 rounded-full bg-[#86F2E4]/35 blur-3xl"
      />

      {/* Frosted Glass Sidebar */}
      <aside
        aria-hidden={!navOpen}
        className={`relative z-10 shrink-0 flex flex-col border-white/70 bg-white/60 backdrop-blur-xl transition-all duration-300 ease-in-out overflow-hidden ${
          navOpen
            ? "w-full lg:w-64 border-b lg:border-b-0 lg:border-r opacity-100 shadow-[4px_0_24px_-12px_rgba(0,55,176,0.08)]"
            : "hidden lg:flex lg:w-0 lg:border-r-0 opacity-0 pointer-events-none"
        }`}
      >
        <div className="w-full lg:w-64 flex flex-col flex-1">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/70">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0037B0] to-[#006A61] text-white shadow-[0_6px_16px_-4px_rgba(0,55,176,0.35)]">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-display text-base font-bold tracking-tight text-[#0F172A]">EduPathAI</h1>
                <p className="text-[11px] text-[#434655]">Education &amp; Career AI</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="inline-flex lg:hidden items-center gap-1.5 rounded-full bg-white/75 px-2 py-1 text-[11px] font-medium text-[#1E293B] border border-white/80"
                title={`ML Engine: ${backendStatus}`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    backendStatus === "online"
                      ? "bg-[#15803D]"
                      : backendStatus === "connecting"
                      ? "bg-[#B45309] animate-pulse"
                      : "bg-[#BA1A1A]"
                  }`}
                />
                {backendStatus === "online" ? "Online" : backendStatus === "connecting" ? "..." : "Offline"}
              </span>
              <button
                type="button"
                onClick={() => setNavOpen(false)}
                title="Close navigation"
                aria-label="Close navigation"
                className="rounded-lg p-1.5 text-[#434655] transition hover:bg-white/80 hover:text-[#0F172A] active:scale-95 cursor-pointer"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            </div>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto p-3">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActive(item.id)}
                  className={`relative flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer active:scale-[0.98] ${
                    isActive
                      ? "bg-white/95 text-[#0037B0] font-semibold shadow-sm border border-[#0037B0]/20 translate-x-0.5"
                      : "text-[#334155] hover:bg-white/65 hover:text-[#0F172A] hover:translate-x-0.5 border border-transparent"
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="hidden lg:block absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gradient-to-b from-[#0037B0] to-[#006A61]"
                    />
                  )}
                  <Icon className={`h-4 w-4 shrink-0 transition-transform duration-200 ${isActive ? "text-[#0037B0] scale-110" : "text-[#64748B]"}`} />
                  <span>
                    {user.staff_role === "faculty" && item.facultyLabel
                      ? item.facultyLabel
                      : item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:block px-5 py-4 mt-auto border-t border-white/70">
            <div className="flex items-center gap-2 text-xs">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  backendStatus === "online"
                    ? "bg-[#15803D]"
                    : backendStatus === "connecting"
                    ? "bg-[#B45309] animate-pulse"
                    : "bg-[#BA1A1A]"
                }`}
              />
              <span className="font-medium text-[#1E293B]">
                System: {backendStatus === "online" ? "Ready" : backendStatus === "connecting" ? "Connecting..." : "Offline"}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[#434655]">Institutional AI Suite</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="relative z-10 flex-1 p-5 md:p-8 max-w-7xl mx-auto w-full min-w-0">
        {/* Top Frosted Glass Portal Bar */}
        <div className="glass-card mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            {!navOpen && (
              <button
                type="button"
                onClick={() => setNavOpen(true)}
                title="Open navigation"
                aria-label="Open navigation"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#C4C5D7]/60 bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:bg-white active:scale-[0.98] cursor-pointer"
              >
                <PanelLeftOpen className="h-4 w-4 text-[#0037B0]" />
                <span>Menu</span>
              </button>
            )}
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#0F172A]">
                {user.name}
              </p>
              <p className="truncate text-[11px] text-[#434655]">
                {user.subtitle || "EduPathAI Campus Intelligence"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
                user.role === "staff"
                  ? "bg-[#CAD3FF]/45 text-[#0037B0] border-[#0037B0]/20"
                  : "bg-[#86F2E4]/55 text-[#005750] border-[#006A61]/20"
              }`}
            >
              {user.role === "staff" ? (
                <ShieldCheck className="h-3 w-3" />
              ) : (
                <GraduationCap className="h-3 w-3" />
              )}
              {user.role === "staff"
                ? user.staff_role === "faculty"
                  ? "Subject Faculty"
                  : "HOD"
                : "Student"}
            </span>
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              title="Edit profile"
              className="inline-flex items-center gap-2 rounded-full border border-[#C4C5D7]/60 bg-white/80 py-1 pl-1 pr-3 text-xs font-semibold text-[#1E293B] shadow-xs transition hover:bg-white hover:text-[#0F172A] active:scale-[0.98] cursor-pointer"
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white shadow-xs ${
                  user.role === "staff"
                    ? "bg-gradient-to-br from-[#0037B0] to-[#1D4ED8]"
                    : "bg-gradient-to-br from-[#005750] to-[#006F66]"
                }`}
              >
                {user.name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
              <span className="hidden sm:inline">Profile</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#C4C5D7]/60 bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#1E293B] transition hover:bg-white hover:text-[#0F172A] active:scale-[0.98] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        <div key={active} className="animate-module-switch">
          {active === "overview" && (
            <OverviewModule
              metrics={metrics}
              students={students}
              user={user}
              onNavigate={setActive}
            />
          )}
          {active === "admission" && <AdmissionModule />}
          {active === "students" && (
            <StudentsModule
              students={students}
              isAuthenticated={Boolean(user)}
              user={user}
              onOpenAuth={openAuthModal}
              onStudentAdded={(s) => setStudents((prev) => [s, ...prev])}
              onStudentsImported={(rows) => setStudents((prev) => [...rows, ...prev])}
            />
          )}
          {active === "defaulters" && user.role === "staff" && (
            <DefaulterWatchModule students={students} />
          )}
          {active === "placement" && user.role === "staff" && (
            <PlacementReadinessModule students={students} roles={roles} />
          )}
          {active === "analytics" && user.role === "staff" && (
            <BranchAnalyticsModule students={students} />
          )}
          {active === "performance" && <PerformanceModule />}
          {active === "resume" && (
            <ResumeModule roles={roles} onSendToLearningPath={handleSendToLearningPath} />
          )}
          {active === "career" && <CareerModule onSelectTrack={handleSendToLearningPath} />}
          {active === "learning" && (
            <LearningPathModule
              roles={roles}
              initialRole={learningSeed.role}
              initialSkills={learningSeed.skills}
            />
          )}
          {active === "interview" && <InterviewModule roles={roles} />}
        </div>
      </main>

      <AuthModal
        open={authOpen}
        initialPortal={authPortal}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      <ProfileModal
        open={profileOpen}
        roles={roles}
        onClose={() => setProfileOpen(false)}
        onProfileSaved={async (updatedUser) => {
          setUser(updatedUser);
          if (updatedUser.role === "staff") {
            try {
              const list = await apiGet<StudentRecord[]>("/api/students");
              setStudents(list);
            } catch {
              // ignore refresh errors
            }
          }
        }}
      />
    </div>
  );
}
