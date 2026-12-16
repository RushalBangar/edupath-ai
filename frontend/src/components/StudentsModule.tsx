"use client";

import React, { useState } from "react";
import { Users, Plus, Search, Lock, LogOut, Loader2 } from "lucide-react";
import { apiGet, apiPost, setAuthToken } from "@/lib/api";

export interface StudentRecord {
  id: string;
  name: string;
  program: string;
  semester: number;
  gpa: number;
  attendance: number;
  study_hours: number;
  risk: "Low" | "Medium" | "High";
  target_career: string;
}

export interface AuthUser {
  email: string;
  name: string;
  role: string;
}

interface StudentsProps {
  students: StudentRecord[];
  isAuthenticated: boolean;
  user: AuthUser | null;
  onAuthSuccess: (user: AuthUser, students: StudentRecord[]) => void;
  onLogout: () => void;
  onStudentAdded: (s: StudentRecord) => void;
}

export default function StudentsModule({
  students,
  isAuthenticated,
  user,
  onAuthSuccess,
  onLogout,
  onStudentAdded,
}: StudentsProps) {
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState<string>("All");
  const [showAdd, setShowAdd] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [program, setProgram] = useState("B.Tech Computer Science");
  const [semester, setSemester] = useState(4);
  const [gpa, setGpa] = useState(3.3);
  const [attendance, setAttendance] = useState(86);
  const [studyHours, setStudyHours] = useState(15);
  const [targetCareer, setTargetCareer] = useState("AI / ML Engineer");

  const filtered = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.program.toLowerCase().includes(search.toLowerCase()) ||
      s.id.toLowerCase().includes(search.toLowerCase());
    const matchesRisk = riskFilter === "All" || s.risk === riskFilter;
    return matchesSearch && matchesRisk;
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await apiPost<{ access_token: string; user: AuthUser }>("/api/auth/login", {
        email,
        password,
      });
      setAuthToken(res.access_token);
      const list = await apiGet<StudentRecord[]>("/api/students");
      onAuthSuccess(res.user, list);
      setPassword("");
    } catch {
      setAuthError("Invalid credentials. Please check your staff email and password.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitError(null);
    try {
      const created = await apiPost<StudentRecord>("/api/students", {
        name,
        program,
        semester,
        gpa,
        attendance,
        study_hours: studyHours,
        target_career: targetCareer,
      });
      onStudentAdded(created);
      setName("");
      setShowAdd(false);
    } catch {
      setSubmitError("Unable to save student. Please ensure your session is active.");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-teal-100 p-2.5 text-teal-700">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Smart Student Management</h2>
            <p className="text-sm text-slate-500">
              Protected student cohort records — staff authentication required.
            </p>
          </div>
        </div>

        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2.5 text-indigo-600">
            <div className="rounded-xl bg-indigo-50 p-2.5">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Staff Sign-In Required</h3>
              <p className="text-xs text-slate-500">
                Student PII is never fetched or exposed without an authenticated session.
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600">Staff Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@edupath.ai"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter staff password"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
              />
            </div>

            {authError && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-50 transition cursor-pointer"
            >
              {authLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {authLoading ? "Signing in..." : "Sign In to View Cohort"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-teal-100 p-2.5 text-teal-700">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Smart Student Management</h2>
            <p className="text-sm text-slate-500">
              Track academic standing, attendance, and automated early-warning risk flags.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {user && (
            <span className="hidden sm:inline-block rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600">
              {user.email}
            </span>
          )}
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-700 active:scale-[0.98] transition cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add Student
          </button>
          <button
            type="button"
            onClick={onLogout}
            title="Sign out"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 active:scale-[0.98] transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {submitError && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {submitError}
        </p>
      )}

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="animate-fade-slide-up grid grid-cols-1 gap-3 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <input
            required
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
          />
          <input
            placeholder="Program"
            value={program}
            onChange={(e) => setProgram(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
          />
          <input
            type="number"
            step="0.05"
            min="1"
            max="4"
            placeholder="GPA"
            value={gpa}
            onChange={(e) => setGpa(parseFloat(e.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
          />
          <input
            type="number"
            min="0"
            max="100"
            placeholder="Attendance %"
            value={attendance}
            onChange={(e) => setAttendance(parseFloat(e.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
          />
          <input
            type="number"
            min="1"
            max="10"
            placeholder="Semester"
            value={semester}
            onChange={(e) => setSemester(parseInt(e.target.value, 10))}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
          />
          <input
            type="number"
            min="1"
            max="50"
            placeholder="Study Hours / Wk"
            value={studyHours}
            onChange={(e) => setStudyHours(parseFloat(e.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
          />
          <input
            placeholder="Target Career"
            value={targetCareer}
            onChange={(e) => setTargetCareer(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
          />
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 active:scale-[0.98] transition cursor-pointer"
          >
            Save Student
          </button>
        </form>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, ID, or program..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {["All", "Low", "Medium", "High"].map((tier) => (
            <button
              key={tier}
              onClick={() => setRiskFilter(tier)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                riskFilter === tier
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tier === "All" ? "All Risks" : `${tier} Risk`}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Program</th>
              <th className="px-4 py-3">GPA</th>
              <th className="px-4 py-3">Attendance</th>
              <th className="px-4 py-3">Study Hrs/Wk</th>
              <th className="px-4 py-3">Target Career</th>
              <th className="px-4 py-3">Risk Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-500">
                  No matching students found. Try adjusting your search or risk filter.
                </td>
              </tr>
            ) : (
              filtered.map((s) => {
                const badge =
                  s.risk === "Low"
                    ? "bg-emerald-100 text-emerald-800"
                    : s.risk === "Medium"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-rose-100 text-rose-800";
                return (
                  <tr key={s.id} className="transition-colors hover:bg-slate-50/80">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{s.name}</div>
                      <div className="text-xs text-slate-400">
                        {s.id} · Sem {s.semester}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{s.program}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{s.gpa.toFixed(2)}</td>
                    <td className="px-4 py-3 text-slate-600">{s.attendance}%</td>
                    <td className="px-4 py-3 text-slate-600">{s.study_hours}h</td>
                    <td className="px-4 py-3 text-slate-600">{s.target_career}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge}`}>
                        {s.risk} Risk
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
