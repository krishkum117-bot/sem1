"use client";

import React, { useMemo, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { QuestionCard } from "@/components/QuestionCard";
import { getAllQuestions } from "@/lib/academic-data";

export default function ImportantQuestionsPage() {
  const importantQs = useMemo(
    () =>
      getAllQuestions()
        .filter((q) => q.is_important)
        .sort((a, b) => b.priority_score - a.priority_score),
    []
  );
  const [subject, setSubject] = useState("all");
  const [marks, setMarks] = useState("all");

  const filtered = useMemo(
    () =>
      importantQs.filter((q) => {
        if (subject !== "all" && q.subjectSlug !== subject) return false;
        if (marks !== "all" && String(q.marks) !== marks) return false;
        return true;
      }),
    [importantQs, subject, marks]
  );

  return (
    <DashboardShell
      title="Important Questions"
      subtitle="High-priority questions curated from faculty study resources, checklists, and question banks"
    >
      <div className="space-y-6">
        <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
          <div className="text-xs text-[#A1A1AA]">
            Showing <strong className="text-white">{filtered.length}</strong>{" "}
            important questions
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0B0B0F] px-3 py-2 text-xs text-white outline-none focus:border-[#8B5CF6]"
            >
              <option value="all">All Subjects</option>
              <option value="english">English</option>
              <option value="physics">Physics</option>
              <option value="eee">EEE</option>
            </select>
            <select
              value={marks}
              onChange={(e) => setMarks(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0B0B0F] px-3 py-2 text-xs text-white outline-none focus:border-[#8B5CF6]"
            >
              <option value="all">All Marks</option>
              <option value="2">2 Marks</option>
              <option value="4">4 Marks</option>
              <option value="12">12 Marks</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {filtered.slice(0, 80).map((q) => (
            <QuestionCard key={q.id} q={q} />
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
