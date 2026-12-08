"use client";

import React, { useMemo, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { QuestionCard } from "@/components/QuestionCard";
import { getAllQuestions } from "@/lib/academic-data";

export default function RepeatedQuestionsPage() {
  const repeatedQs = useMemo(
    () =>
      getAllQuestions()
        .filter((q) => q.is_repeated)
        .sort((a, b) => b.priority_score - a.priority_score),
    []
  );
  const [subject, setSubject] = useState("all");

  const filtered = useMemo(
    () =>
      repeatedQs.filter((q) =>
        subject === "all" ? true : q.subjectSlug === subject
      ),
    [repeatedQs, subject]
  );

  return (
    <DashboardShell
      title="Repeated Questions"
      subtitle="Questions verified as repeated across question banks, old question papers, and handwritten important lists"
    >
      <div className="space-y-6">
        <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
          <div className="text-xs text-[#A1A1AA]">
            Showing <strong className="text-white">{filtered.length}</strong>{" "}
            repeated questions
          </div>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#0B0B0F] px-3 py-2 text-xs text-white outline-none focus:border-[#8B5CF6]"
          >
            <option value="all">All Subjects</option>
            <option value="physics">Physics</option>
            <option value="eee">EEE</option>
            <option value="english">English</option>
          </select>
        </div>

        <div className="space-y-3">
          {filtered.map((q) => (
            <div key={q.id} className="space-y-1.5">
              <QuestionCard q={q} />
              {q.repeated_in.length > 0 && (
                <div className="px-2 text-[11px] text-emerald-300/80">
                  Repeated in: {q.repeated_in.join(" · ")}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
