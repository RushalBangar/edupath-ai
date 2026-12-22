"use client";

import React from "react";
import { BarChart3 } from "lucide-react";
import type { StudentRecord } from "@/components/StudentsModule";

interface BranchAnalyticsProps {
  students: StudentRecord[];
}

interface GroupStats {
  label: string;
  count: number;
  avgCgpa: string;
  avgAtt: string;
  defaulters: number;
  low: number;
  medium: number;
  high: number;
}

function aggregateBy(
  students: StudentRecord[],
  keyFn: (s: StudentRecord) => string
): GroupStats[] {
  const map = new Map<string, StudentRecord[]>();
  for (const s of students) {
    const key = keyFn(s);
    const arr = map.get(key) ?? [];
    arr.push(s);
    map.set(key, arr);
  }
  return Array.from(map.entries()).map(([label, list]) => {
    const count = list.length;
    const avgCgpa = (list.reduce((a, b) => a + b.gpa, 0) / count).toFixed(2);
    const avgAtt = (list.reduce((a, b) => a + b.attendance, 0) / count).toFixed(1);
    const defaulters = list.filter((s) => s.attendance < 75).length;
    const low = list.filter((s) => s.risk === "Low").length;
    const medium = list.filter((s) => s.risk === "Medium").length;
    const high = list.filter((s) => s.risk === "High").length;
    return { label, count, avgCgpa, avgAtt, defaulters, low, medium, high };
  });
}

export default function BranchAnalyticsModule({ students }: BranchAnalyticsProps) {
  const byBranch = aggregateBy(students, (s) => s.program).sort(
    (a, b) => parseFloat(b.avgCgpa) - parseFloat(a.avgCgpa)
  );
  const bySemester = aggregateBy(students, (s) => `Semester ${s.semester}`).sort((a, b) =>
    a.label.localeCompare(b.label, undefined, { numeric: true })
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-[#86F2E4]/70 p-2.5 text-[#005750]">
          <BarChart3 className="h-6 w-6" />
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            Branch &amp; Semester Analytics
          </h2>
          <p className="text-sm text-[#434655]">
            Compare CGPA, attendance compliance, and risk distribution across departments and semesters.
          </p>
        </div>
      </div>

      {/* Branch Comparison Cards */}
      <div className="space-y-3">
        <h3 className="font-display text-sm font-bold text-[#0F172A]">
          Department / Branch Breakdown
        </h3>
        <div className="animate-stagger grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {byBranch.map((b) => (
            <div key={b.label} className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-display text-sm font-bold text-[#0F172A]">{b.label}</h4>
                <span className="rounded-full bg-[#CAD3FF]/50 px-2.5 py-0.5 text-[11px] font-semibold text-[#0037B0]">
                  {b.count} student{b.count === 1 ? "" : "s"}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl bg-white/70 p-2.5 text-center border border-white">
                <div>
                  <p className="text-[10px] font-medium text-[#434655]">Avg CGPA</p>
                  <p className="font-display text-base font-bold text-[#0037B0]">{b.avgCgpa}</p>
                </div>
                <div>
                  <p className="text-[10px] font-medium text-[#434655]">Avg Att</p>
                  <p className="font-display text-base font-bold text-[#0F172A]">{b.avgAtt}%</p>
                </div>
                <div>
                  <p className="text-[10px] font-medium text-[#434655]">Defaulters</p>
                  <p
                    className={`font-display text-base font-bold ${
                      b.defaulters > 0 ? "text-rose-600" : "text-[#006A61]"
                    }`}
                  >
                    {b.defaulters}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-medium text-[#434655]">
                  <span>Low: {b.low}</span>
                  <span>Med: {b.medium}</span>
                  <span>High: {b.high}</span>
                </div>
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="bg-emerald-500 transition-all duration-500"
                    style={{ width: `${(b.low / b.count) * 100}%` }}
                  />
                  <div
                    className="bg-amber-400 transition-all duration-500"
                    style={{ width: `${(b.medium / b.count) * 100}%` }}
                  />
                  <div
                    className="bg-rose-500 transition-all duration-500"
                    style={{ width: `${(b.high / b.count) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Semester Table */}
      <div className="space-y-3">
        <h3 className="font-display text-sm font-bold text-[#0F172A]">
          Semester-Wise Standing
        </h3>
        <div className="glass-card overflow-x-auto rounded-2xl">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#C4C5D7]/50 bg-white/60 text-xs font-semibold uppercase text-[#434655]">
              <tr>
                <th className="px-4 py-3">Semester</th>
                <th className="px-4 py-3">Students</th>
                <th className="px-4 py-3">Avg CGPA</th>
                <th className="px-4 py-3">Avg Attendance</th>
                <th className="px-4 py-3">Defaulters (&lt;75%)</th>
                <th className="px-4 py-3">Risk Mix (L / M / H)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/80">
              {bySemester.map((sem) => (
                <tr key={sem.label} className="hover:bg-white/70 transition-colors">
                  <td className="px-4 py-3 font-semibold text-[#0F172A]">{sem.label}</td>
                  <td className="px-4 py-3 text-[#334155]">{sem.count}</td>
                  <td className="px-4 py-3 font-semibold text-[#0037B0]">{sem.avgCgpa}</td>
                  <td className="px-4 py-3 text-[#334155]">{sem.avgAtt}%</td>
                  <td className="px-4 py-3">
                    <span
                      className={`font-semibold ${
                        sem.defaulters > 0 ? "text-rose-600" : "text-[#006A61]"
                      }`}
                    >
                      {sem.defaulters}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-[#334155]">
                    {sem.low} / {sem.medium} / {sem.high}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
