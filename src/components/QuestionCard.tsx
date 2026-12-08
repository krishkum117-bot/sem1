"use client";

import React from "react";
import Link from "next/link";
import { Bookmark, Flame, Repeat, ArrowUpRight } from "lucide-react";
import type { EnrichedQuestion, PrepStatus } from "@/lib/academic-data";
import { useStudy } from "@/components/StudyProvider";

const STATUS_OPTIONS: { value: PrepStatus; label: string }[] = [
  { value: "not_started", label: "Not Started" },
  { value: "in_progress", label: "In Progress" },
  { value: "revised", label: "Revised" },
  { value: "mastered", label: "Mastered" },
];

const PRIORITY_STYLES = {
  "HIGH PRIORITY": "border-rose-500/35 bg-rose-500/10 text-rose-300",
  "MEDIUM PRIORITY": "border-amber-500/35 bg-amber-500/10 text-amber-300",
  "LOWER PRIORITY": "border-white/15 bg-white/5 text-[#A1A1AA]",
};

export function QuestionCard({ q }: { q: EnrichedQuestion }) {
  const { getQuestionStatus, setQuestionStatus, isBookmarked, toggleBookmark } =
    useStudy();

  const status = getQuestionStatus(q.id);
  const bookmarked = isBookmarked(q.id);

  return (
    <div className="surface-card rounded-2xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-[#8B5CF6]/35 bg-[#8B5CF6]/15 px-2.5 py-0.5 text-xs font-semibold text-[#C084FC]">
            {q.marks} Marks
          </span>
          <span
            className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
              PRIORITY_STYLES[q.priority_level] || PRIORITY_STYLES["MEDIUM PRIORITY"]
            }`}
          >
            {q.priority_level}
          </span>
          <span className="rounded-md border border-white/10 bg-[#0B0B0F] px-2.5 py-0.5 text-xs text-[#A1A1AA]">
            {q.subjectName} · Unit {q.unit}
          </span>
          {q.is_important && (
            <span className="inline-flex items-center gap-1 rounded-md border border-[#A855F7]/30 bg-[#A855F7]/10 px-2 py-0.5 text-[11px] font-medium text-[#C084FC]">
              <Flame className="h-3 w-3" />
              Important
            </span>
          )}
          {q.is_repeated && (
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
              <Repeat className="h-3 w-3" />
              Repeated ({q.appearance_count}×)
            </span>
          )}
          {q.source_origin?.startsWith("AI-GENERATED") && (
            <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[11px] font-medium text-sky-300">
              AI-Generated (Syllabus)
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleBookmark(q.id, q.question, q.subjectName)}
          aria-label="Toggle bookmark"
          className={`rounded-lg border p-2 transition-colors ${
            bookmarked
              ? "border-[#8B5CF6]/50 bg-[#8B5CF6]/20 text-[#C084FC]"
              : "border-white/10 bg-[#0B0B0F] text-[#A1A1AA] hover:text-white"
          }`}
        >
          <Bookmark className={`h-4 w-4 ${bookmarked ? "fill-current" : ""}`} />
        </button>
      </div>

      <Link
        href={`/questions/${encodeURIComponent(q.id)}`}
        className="group mt-3.5 block"
      >
        <p className="text-[15px] leading-relaxed text-white transition-colors group-hover:text-[#E9D5FF]">
          {q.question}
        </p>
        <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#C084FC]">
          View Full Answer & Evidence
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5">
        <div className="text-xs text-[#A1A1AA]">
          Source: <span className="text-white/80">{q.source_document}</span>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor={`status-${q.id}`} className="sr-only">
            Preparation status
          </label>
          <select
            id={`status-${q.id}`}
            value={status}
            onChange={(e) =>
              setQuestionStatus(
                q.id,
                e.target.value as PrepStatus,
                q.question,
                q.subjectName
              )
            }
            className="rounded-lg border border-white/10 bg-[#0B0B0F] px-3 py-1.5 text-xs font-medium text-white outline-none transition-colors focus:border-[#8B5CF6]"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-[#101014]">
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
