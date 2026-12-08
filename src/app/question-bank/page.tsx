"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { QuestionCard } from "@/components/QuestionCard";
import { getAllQuestions } from "@/lib/academic-data";
import { useStudy } from "@/components/StudyProvider";

export default function QuestionBankPage() {
  const allQuestions = useMemo(() => getAllQuestions(), []);
  const { getQuestionStatus } = useStudy();

  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [unitFilter, setUnitFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [marksFilter, setMarksFilter] = useState("all");
  const [onlyRepeated, setOnlyRepeated] = useState(false);
  const [preparedFilter, setPreparedFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"list" | "exam_pattern">("list");

  const filtered = useMemo(() => {
    return allQuestions
      .filter((q) => {
        if (subjectFilter !== "all" && q.subjectSlug !== subjectFilter)
          return false;
        if (unitFilter !== "all" && String(q.unit) !== unitFilter)
          return false;
        if (priorityFilter !== "all" && q.priority_level !== priorityFilter)
          return false;
        if (marksFilter !== "all" && String(q.marks) !== marksFilter)
          return false;
        if (onlyRepeated && !q.is_repeated) return false;

        const st = getQuestionStatus(q.id);
        const isPrepared = st === "revised" || st === "mastered";
        if (preparedFilter === "prepared" && !isPrepared) return false;
        if (preparedFilter === "not_prepared" && isPrepared) return false;

        if (
          search.trim() &&
          !q.question.toLowerCase().includes(search.toLowerCase()) &&
          !q.topic.toLowerCase().includes(search.toLowerCase()) &&
          !q.matched_topic.toLowerCase().includes(search.toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.priority_score - a.priority_score);
  }, [
    allQuestions,
    subjectFilter,
    unitFilter,
    priorityFilter,
    marksFilter,
    onlyRepeated,
    preparedFilter,
    search,
    getQuestionStatus,
  ]);

  const partA = useMemo(() => filtered.filter((q) => q.marks === 2), [filtered]);
  const partB = useMemo(() => filtered.filter((q) => q.marks === 4), [filtered]);
  const partC = useMemo(() => filtered.filter((q) => q.marks === 12), [filtered]);

  return (
    <DashboardShell
      title="Intelligent Question Bank"
      subtitle="Evidence-ranked questions across English, Physics, and EEE organized by exam pattern"
    >
      <div className="space-y-6">
        {/* Search + 6 Filters */}
        <div className="surface-card space-y-4 rounded-2xl p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search questions, topics, or keywords..."
                className="w-full rounded-xl border border-white/10 bg-[#0B0B0F] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#A1A1AA] outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                  viewMode === "list"
                    ? "border-[#8B5CF6]/50 bg-[#8B5CF6]/20 text-white"
                    : "border-white/10 bg-[#0B0B0F] text-[#A1A1AA] hover:text-white"
                }`}
              >
                Priority List
              </button>
              <button
                type="button"
                onClick={() => setViewMode("exam_pattern")}
                className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                  viewMode === "exam_pattern"
                    ? "border-[#8B5CF6]/50 bg-[#8B5CF6]/20 text-white"
                    : "border-white/10 bg-[#0B0B0F] text-[#A1A1AA] hover:text-white"
                }`}
              >
                Exam Pattern (Part A / B / C)
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 1. Subject */}
            <select
              aria-label="Filter by subject"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0B0B0F] px-3 py-2 text-xs text-white outline-none focus:border-[#8B5CF6]"
            >
              <option value="all">All Subjects</option>
              <option value="english">English</option>
              <option value="physics">Physics</option>
              <option value="eee">EEE</option>
            </select>

            {/* 2. Unit 1-5 */}
            <select
              aria-label="Filter by unit"
              value={unitFilter}
              onChange={(e) => setUnitFilter(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0B0B0F] px-3 py-2 text-xs text-white outline-none focus:border-[#8B5CF6]"
            >
              <option value="all">All Units (1–5)</option>
              <option value="1">Unit 1</option>
              <option value="2">Unit 2</option>
              <option value="3">Unit 3</option>
              <option value="4">Unit 4</option>
              <option value="5">Unit 5</option>
            </select>

            {/* 3. Priority */}
            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0B0B0F] px-3 py-2 text-xs text-white outline-none focus:border-[#8B5CF6]"
            >
              <option value="all">All Priorities</option>
              <option value="HIGH PRIORITY">HIGH PRIORITY</option>
              <option value="MEDIUM PRIORITY">MEDIUM PRIORITY</option>
              <option value="LOWER PRIORITY">LOWER PRIORITY</option>
            </select>

            {/* 4. Marks */}
            <select
              aria-label="Filter by marks"
              value={marksFilter}
              onChange={(e) => setMarksFilter(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0B0B0F] px-3 py-2 text-xs text-white outline-none focus:border-[#8B5CF6]"
            >
              <option value="all">All Marks</option>
              <option value="2">Part A · 2 Marks</option>
              <option value="4">Part B · 4 Marks</option>
              <option value="12">Part C · 12 Marks</option>
            </select>

            {/* 5. Prepared / Not Prepared */}
            <select
              aria-label="Filter by preparation status"
              value={preparedFilter}
              onChange={(e) => setPreparedFilter(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0B0B0F] px-3 py-2 text-xs text-white outline-none focus:border-[#8B5CF6]"
            >
              <option value="all">All Statuses</option>
              <option value="not_prepared">Not Prepared</option>
              <option value="prepared">Prepared</option>
            </select>

            {/* 6. Repeated Toggle */}
            <button
              type="button"
              onClick={() => setOnlyRepeated(!onlyRepeated)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                onlyRepeated
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  : "border-white/10 bg-[#0B0B0F] text-[#A1A1AA] hover:text-white"
              }`}
            >
              Repeated Only
            </button>
          </div>
        </div>

        <div className="text-xs text-[#A1A1AA]">
          Showing <strong className="text-white">{filtered.length}</strong> of{" "}
          {allQuestions.length} teacher-provided questions
        </div>

        {viewMode === "list" ? (
          <div className="space-y-3">
            {filtered.slice(0, 60).map((q) => (
              <QuestionCard key={q.id} q={q} />
            ))}
            {filtered.length > 60 && (
              <div className="rounded-xl border border-white/[0.07] bg-[#0B0B0F] p-4 text-center text-xs text-[#A1A1AA]">
                Showing top 60 ranked matches. Refine your filters to view more.
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {[
              { title: "PART A — 2 MARKS (Short Answer)", list: partA },
              { title: "PART B — 4 MARKS (Focused Answer)", list: partB },
              { title: "PART C — 12 MARKS (Long Answer)", list: partC },
            ].map((section) => (
              <section key={section.title} className="space-y-3">
                <h2 className="font-[family-name:var(--font-jakarta)] text-base font-bold text-[#C084FC]">
                  {section.title} ({section.list.length})
                </h2>
                {section.list.length === 0 ? (
                  <div className="surface-card rounded-2xl p-5 text-xs text-[#A1A1AA]">
                    No questions match the current filters in this section.
                  </div>
                ) : (
                  section.list.slice(0, 25).map((q) => (
                    <QuestionCard key={q.id} q={q} />
                  ))
                )}
              </section>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
