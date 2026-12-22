"use client";

import React, { useState } from "react";
import { Briefcase, CheckCircle2, Filter, XCircle } from "lucide-react";
import type { StudentRecord } from "@/components/StudentsModule";

interface PlacementReadinessProps {
  students: StudentRecord[];
  roles: string[];
}

export default function PlacementReadinessModule({
  students,
  roles,
}: PlacementReadinessProps) {
  const [minCgpa, setMinCgpa] = useState(7.0);
  const [minAttendance, setMinAttendance] = useState(75);
  const [roleFilter, setRoleFilter] = useState<string>("All");

  const filteredByRole =
    roleFilter === "All"
      ? students
      : students.filter((s) => s.target_career === roleFilter);

  const eligible = filteredByRole.filter(
    (s) => s.gpa >= minCgpa && s.attendance >= minAttendance
  );
  const readinessPct = filteredByRole.length
    ? Math.round((eligible.length / filteredByRole.length) * 100)
    : 0;

  const roleBreakdown = roles.map((role) => {
    const group = students.filter((s) => s.target_career === role);
    const ready = group.filter(
      (s) => s.gpa >= minCgpa && s.attendance >= minAttendance
    ).length;
    return { role, total: group.length, ready };
  }).filter((r) => r.total > 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-[#CAD3FF]/65 p-2.5 text-[#0037B0]">
          <Briefcase className="h-6 w-6" />
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            T&amp;P Placement Readiness
          </h2>
          <p className="text-sm text-[#434655]">
            Filter batch eligibility by company CGPA cutoffs, attendance, and target roles.
          </p>
        </div>
      </div>

      {/* Cutoff Controls */}
      <div className="glass-card grid grid-cols-1 gap-4 rounded-2xl p-5 md:grid-cols-3">
        <div>
          <label className="flex justify-between text-xs font-semibold text-[#1E293B]">
            <span>Company Minimum CGPA Cutoff</span>
            <span className="text-[#0037B0]">{minCgpa.toFixed(1)}</span>
          </label>
          <input
            type="range"
            min="5.5"
            max="9.0"
            step="0.5"
            value={minCgpa}
            onChange={(e) => setMinCgpa(parseFloat(e.target.value))}
            className="mt-3 w-full"
          />
        </div>

        <div>
          <label className="flex justify-between text-xs font-semibold text-[#1E293B]">
            <span>Minimum Attendance Cutoff</span>
            <span className="text-[#0037B0]">{minAttendance}%</span>
          </label>
          <input
            type="range"
            min="65"
            max="90"
            step="5"
            value={minAttendance}
            onChange={(e) => setMinAttendance(parseInt(e.target.value, 10))}
            className="mt-3 w-full"
          />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-semibold text-[#1E293B]">
            <Filter className="h-3.5 w-3.5 text-[#0037B0]" /> Target T&amp;P Role
          </label>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#C4C5D7]/80 bg-white/85 px-3 py-2 text-sm text-[#0F172A] focus:border-[#0037B0] focus:outline-none"
          >
            <option value="All">All Target Roles</option>
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="glass-card rounded-2xl p-4">
          <span className="text-xs font-medium text-[#434655]">Drive-Eligible Students</span>
          <p className="font-display mt-1.5 text-3xl font-bold text-[#006A61]">
            {eligible.length} / {filteredByRole.length}
          </p>
          <p className="mt-1 text-xs text-[#434655]">
            Meet CGPA ≥ {minCgpa.toFixed(1)} &amp; Att ≥ {minAttendance}%
          </p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <span className="text-xs font-medium text-[#434655]">Batch Eligibility Rate</span>
          <p className="font-display mt-1.5 text-3xl font-bold text-[#0037B0]">
            {readinessPct}%
          </p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0037B0] to-[#006A61] transition-all duration-500 ease-out"
              style={{ width: `${readinessPct}%` }}
            />
          </div>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <span className="text-xs font-medium text-[#434655]">Needs Academic Recovery</span>
          <p className="font-display mt-1.5 text-3xl font-bold text-amber-600">
            {filteredByRole.length - eligible.length}
          </p>
          <p className="mt-1 text-xs text-[#434655]">Require CGPA or attendance mentoring</p>
        </div>
      </div>

      {/* Role Breakdown + Student Eligibility */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-2xl p-5 lg:col-span-5 space-y-3">
          <h3 className="font-display text-sm font-bold text-[#0F172A]">
            Readiness by Target Role
          </h3>
          <div className="space-y-3">
            {roleBreakdown.map((item) => {
              const pct = Math.round((item.ready / item.total) * 100);
              return (
                <div key={item.role} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-[#1E293B]">
                    <span>{item.role}</span>
                    <span className="font-semibold text-[#0037B0]">
                      {item.ready}/{item.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className="h-full rounded-full bg-[#0037B0] transition-all duration-500 ease-out"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="glass-card overflow-x-auto rounded-2xl lg:col-span-7">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#C4C5D7]/50 bg-white/60 text-xs font-semibold uppercase text-[#434655]">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">CGPA</th>
                <th className="px-4 py-3">Att %</th>
                <th className="px-4 py-3">Target Role</th>
                <th className="px-4 py-3">Drive Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/80">
              {filteredByRole.map((s) => {
                const isEligible = s.gpa >= minCgpa && s.attendance >= minAttendance;
                return (
                  <tr key={s.id} className="hover:bg-white/70 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#0F172A]">{s.name}</div>
                      <div className="text-xs text-[#434655]">{s.program}</div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#0F172A]">
                      {s.gpa.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#334155]">{s.attendance}%</td>
                    <td className="px-4 py-3 text-xs text-[#334155]">{s.target_career}</td>
                    <td className="px-4 py-3">
                      {isEligible ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                          <CheckCircle2 className="h-3 w-3" /> Eligible
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                          <XCircle className="h-3 w-3" /> Below Cutoff
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
