"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  BookOpen,
  Briefcase,
  FileSearch,
  GraduationCap,
  LayoutDashboard,
  Loader2,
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
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "admission", label: "Admission Assistant", icon: GraduationCap },
  { id: "students", label: "Student Management", icon: Users },
  { id: "performance", label: "Performance Predictor", icon: Activity },
  { id: "resume", label: "Resume Analyzer", icon: FileSearch },
  { id: "career", label: "Career Engine", icon: Briefcase },
  { id: "learning", label: "Learning Path", icon: BookOpen },
  { id: "interview", label: "Interview Prep", icon: MessageSquareCode },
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

  const visibleNavItems =
    user?.role === "staff"
      ? NAV_ITEMS
      : NAV_ITEMS.filter((item) => item.id !== "students");

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md">
            <Sparkles className="h-6 w-6" />
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
            <span>Loading EduPathAI Portal...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage backendStatus={backendStatus} onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      {/* Sidebar */}
      <aside
        aria-hidden={!navOpen}
        className={`shrink-0 flex flex-col border-slate-200 bg-white transition-all duration-300 ease-in-out overflow-hidden ${
          navOpen
            ? "w-full lg:w-64 border-b lg:border-b-0 lg:border-r opacity-100"
            : "hidden lg:flex lg:w-0 lg:border-r-0 opacity-0 pointer-events-none"
        }`}
      >
        <div className="w-full lg:w-64 flex flex-col flex-1">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight text-slate-900">EduPathAI</h1>
                <p className="text-[11px] text-slate-500">Education & Career AI</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="inline-flex lg:hidden items-center gap-1.5 rounded-full bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600"
                title={`ML Engine: ${backendStatus}`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    backendStatus === "online"
                      ? "bg-emerald-500"
                      : backendStatus === "connecting"
                      ? "bg-amber-400 animate-pulse"
                      : "bg-rose-500"
                  }`}
                />
                {backendStatus === "online" ? "Online" : backendStatus === "connecting" ? "..." : "Offline"}
              </span>
              <button
                type="button"
                onClick={() => setNavOpen(false)}
                title="Close navigation"
                aria-label="Close navigation"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 active:scale-95 cursor-pointer"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            </div>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto p-3">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.id;
              const visibleNavItems =
    user?.role === "staff"
      ? NAV_ITEMS
      : NAV_ITEMS.filter((item) => item.id !== "students");

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md">
            <Sparkles className="h-6 w-6" />
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
            <span>Loading EduPathAI Portal...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage backendStatus={backendStatus} onAuthSuccess={handleAuthSuccess} />;
  }

  return (
                <button
                  key={item.id}
                  onClick={() => setActive(item.id)}
                  className={`flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 cursor-pointer active:scale-[0.98] ${
                    isActive
                      ? "bg-indigo-50 text-indigo-700 font-semibold shadow-xs"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 transition-colors ${isActive ? "text-indigo-600" : "text-slate-400"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:block px-5 py-4 mt-auto border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  backendStatus === "online"
                    ? "bg-emerald-500"
                    : backendStatus === "connecting"
                    ? "bg-amber-400 animate-pulse"
                    : "bg-rose-500"
                }`}
              />
              <span className="font-medium text-slate-600">
                ML Engine: {backendStatus === "online" ? "Online" : backendStatus === "connecting" ? "Connecting..." : "Offline"}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">FastAPI + scikit-learn</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 md:p-8 max-w-7xl mx-auto w-full min-w-0">
        {/* Top Portal & Gateway Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-2.5 shadow-xs backdrop-blur-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            {!navOpen && (
              <button
                type="button"
                onClick={() => setNavOpen(true)}
                title="Open navigation"
                aria-label="Open navigation"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 active:scale-[0.98] cursor-pointer"
              >
                <PanelLeftOpen className="h-4 w-4 text-indigo-600" />
                <span>Menu</span>
              </button>
            )}
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-800">
                {user ? user.name : "EduPathAI Campus Intelligence"}
              </p>
              <p className="truncate text-[11px] text-slate-500">
                {user?.subtitle || "Public AI Tools · Sign in for Staff or Student portal"}
              </p>
            </div>
          </div>

          {user ? (
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  user.role === "staff"
                    ? "bg-indigo-50 text-indigo-700"
                    : "bg-teal-50 text-teal-700"
                }`}
              >
                {user.role === "staff" ? (
                  <ShieldCheck className="h-3 w-3" />
                ) : (
                  <GraduationCap className="h-3 w-3" />
                )}
                {user.role === "staff" ? "Staff" : "Student"}
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                {user.name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 active:scale-[0.98] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openAuthModal("student")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50/70 px-3 py-1.5 text-xs font-semibold text-teal-700 transition hover:bg-teal-100 active:scale-[0.98] cursor-pointer"
              >
                <GraduationCap className="h-3.5 w-3.5" />
                Student Sign In
              </button>
              <button
                type="button"
                onClick={() => openAuthModal("staff")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 active:scale-[0.98] cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Staff Sign In
              </button>
            </div>
          )}
        </div>

        <div key={active} className="animate-fade-slide-up">
          {active === "overview" && (
            <OverviewModule
              metrics={metrics}
              students={students}
              isAuthenticated={user?.role === "staff"}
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
            />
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
    </div>
  );
}
