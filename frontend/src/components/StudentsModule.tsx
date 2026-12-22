"use client";

import React, { useState } from "react";
import {
  Users,
  Plus,
  Search,
  Lock,
  ShieldCheck,
  Upload,
  Download,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { apiPost, apiUpload, getAuthToken } from "@/lib/api";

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
  role: "staff" | "student";
  staff_role?: "hod" | "faculty" | "";
  assigned_subject?: string;
  subtitle?: string;
}

interface StudentsProps {
  students: StudentRecord[];
  isAuthenticated: boolean;
  user: AuthUser | null;
  onOpenAuth: (portal: "staff" | "student") => void;
  onStudentAdded: (s: StudentRecord) => void;
  onStudentsImported: (rows: StudentRecord[]) => void;
}

export default function StudentsModule({
  students,
  isAuthenticated,
  user,
  onOpenAuth,
  onStudentAdded,
  onStudentsImported,
}: StudentsProps) {
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState<string>("All");
  const [showAdd, setShowAdd] = useState(false);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [importMsg, setImportMsg] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [program, setProgram] = useState("B.E. AI & Data Science");
  const [semester, setSemester] = useState(4);
  const [gpa, setGpa] = useState(8.1);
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
      setSubmitError("Unable to save student. Please ensure your staff session is active.");
    }
  };

  if (!isAuthenticated || user?.role !== "staff") {
    const isStudent = isAuthenticated && user?.role === "student";
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#86F2E4]/70 p-2.5 text-[#005750]">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#0F172A]">Smart Student Management</h2>
            <p className="text-sm text-[#434655]">
              Protected student cohort records — staff authorization required.
            </p>
          </div>
        </div>

        <div className="glass-card mx-auto max-w-md rounded-2xl p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#CAD3FF]/60 text-[#0037B0]">
            <Lock className="h-6 w-6" />
          </div>
          <h3 className="font-display mt-4 text-base font-bold text-[#0F172A]">
            {isStudent ? "Staff-Only Access" : "Staff Sign-In Required"}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#434655]">
            {isStudent
              ? "You are signed in with a Student account. Cohort-wide student records are restricted to Staff & Faculty to protect student privacy."
              : "Student PII is never fetched or exposed without an authenticated Staff session."}
          </p>
          <button
            type="button"
            onClick={() => onOpenAuth("staff")}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0037B0] to-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(0,55,176,0.4)] hover:from-[#002B8C] hover:to-[#1E40AF] active:scale-[0.98] transition cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" />
            {isStudent ? "Switch to Staff Sign-In" : "Open Staff Sign-In Gateway"}
          </button>
        </div>
      </div>
    );
  }

  const handleCsvImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setSubmitError(null);
    setImportMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await apiUpload<{ imported_count: number; students: StudentRecord[] }>(
        "/api/students/import-csv",
        fd
      );
      onStudentsImported(res.students);
      setImportMsg(`Imported ${res.imported_count} student records from ${file.name}.`);
    } catch {
      setSubmitError("CSV import failed. Ensure columns like name, branch, semester, cgpa, attendance are present.");
    } finally {
      setImporting(false);
      e.target.value = "";
    }
  };

  const handleCsvExport = async () => {
    setExporting(true);
    setSubmitError(null);
    try {
      const token = getAuthToken();
      const res = await fetch("/api/ml/api/students/export-csv", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "edupath_hod_risk_report.csv";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setSubmitError("Could not export HOD report. Please verify your staff session.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#86F2E4]/70 p-2.5 text-[#005750]">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#0F172A]">
              {user?.staff_role === "faculty"
                ? `Subject Cohort · ${user.assigned_subject || "Assigned Subject"}`
                : "Smart Student Management"}
            </h2>
            <p className="text-sm text-[#434655]">
              {user?.staff_role === "faculty"
                ? "Manage attendance and academic standing for your assigned subject batch."
                : "Track branch-wide academic standing, 75% attendance compliance, and batch CSV imports/exports."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#C4C5D7]/70 bg-white/80 px-3.5 py-2 text-xs font-semibold text-[#1E293B] hover:bg-white active:scale-[0.98] transition cursor-pointer">
            {importing ? <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0037B0]" /> : <Upload className="h-3.5 w-3.5 text-[#0037B0]" />}
            <span>{importing ? "Importing..." : "Import CSV"}</span>
            <input type="file" accept=".csv" onChange={handleCsvImport} className="hidden" />
          </label>
          <button
            type="button"
            onClick={handleCsvExport}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C4C5D7]/70 bg-white/80 px-3.5 py-2 text-xs font-semibold text-[#1E293B] hover:bg-white active:scale-[0.98] disabled:opacity-50 transition cursor-pointer"
          >
            {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin text-[#006A61]" /> : <Download className="h-3.5 w-3.5 text-[#006A61]" />}
            <span>Export HOD CSV</span>
          </button>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0037B0] to-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(0,55,176,0.4)] hover:from-[#002B8C] hover:to-[#1E40AF] active:scale-[0.98] transition cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add Student
          </button>
        </div>
      </div>

      {importMsg && (
        <div className="animate-fade-slide-up flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{importMsg}</span>
        </div>
      )}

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
            step="0.1"
            min="1"
            max="10"
            placeholder="CGPA (1-10)"
            value={gpa}
            onChange={(e) => setGpa(parseFloat(e.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
          />
          <input
            type="number"
            min="0"
            max="100"
            placeholder="Attendance % (75% min)"
            value={attendance}
            onChange={(e) => setAttendance(parseFloat(e.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
          />
          <input
            type="number"
            min="1"
            max="8"
            placeholder="Semester (1-8)"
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

      <div className="glass-card overflow-x-auto rounded-2xl">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Branch</th>
              <th className="px-4 py-3">CGPA (10)</th>
              <th className="px-4 py-3">Attendance</th>
              <th className="px-4 py-3">Study Hrs/Wk</th>
              <th className="px-4 py-3">T&amp;P Target Role</th>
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
                    <td className="px-4 py-3">
                      <span
                        className={`font-medium ${
                          s.attendance < 75 ? "text-rose-600 font-semibold" : "text-slate-600"
                        }`}
                      >
                        {s.attendance}%{s.attendance < 75 ? " (Defaulter)" : ""}
                      </span>
                    </td>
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
