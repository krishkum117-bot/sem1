"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Flame,
  Repeat,
  BookOpen,
  Sparkles,
  FileText,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { getQuestionById, type PrepStatus } from "@/lib/academic-data";
import { useStudy } from "@/components/StudyProvider";

type FormatKey = "two_mark" | "four_mark" | "twelve_mark";

const FORMAT_LABELS: Record<FormatKey, string> = {
  two_mark: "2 MARKS — SHORT ANSWER",
  four_mark: "4 MARKS — MEDIUM ANSWER",
  twelve_mark: "12 MARKS — DETAILED ANSWER",
};

export default function QuestionDetailPage() {
  const params = useParams<{ id: string }>();
  const qid = decodeURIComponent(params?.id || "");
  const q = getQuestionById(qid);

  const { getQuestionStatus, setQuestionStatus, isBookmarked, toggleBookmark } =
    useStudy();

  const defaultFormat: FormatKey =
    q?.marks === 2 ? "two_mark" : q?.marks === 12 ? "twelve_mark" : "four_mark";
  const [selectedFormat, setSelectedFormat] = useState<FormatKey>(defaultFormat);

  if (!q) {
    return (
      <DashboardShell title="Question Not Found">
        <div className="surface-card rounded-2xl p-8 text-center">
          <p className="text-[#A1A1AA]">We could not find that question.</p>
          <Link
            href="/question-bank"
            className="mt-4 inline-flex items-center gap-2 text-sm text-[#C084FC] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Question Bank
          </Link>
        </div>
      </DashboardShell>
    );
  }

  const status = getQuestionStatus(q.id);
  const prepared = status === "revised" || status === "mastered";
  const bookmarked = isBookmarked(q.id);

  const topicIndexMatch = q.matched_topic_id?.match(/-T(\d+)$/);
  const topicIndex = topicIndexMatch ? topicIndexMatch[1] : null;

  const displayedAnswer =
    q.answers_by_marks?.[selectedFormat] || q.complete_answer;
  const activeLengthLabel = FORMAT_LABELS[selectedFormat];

  return (
    <DashboardShell
      title={`${q.subjectName} · Unit ${q.unit} Question`}
      subtitle={`${q.exam_part} · ${q.classification}`}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Top Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/question-bank"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#A1A1AA] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Question Bank
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setQuestionStatus(
                  q.id,
                  prepared ? "not_started" : "mastered",
                  q.question,
                  q.subjectName
                )
              }
              className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                prepared
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  : "border-[#8B5CF6]/40 bg-[#8B5CF6]/15 text-white hover:bg-[#8B5CF6]/25"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {prepared ? "Prepared" : "Mark as Prepared"}
            </button>

            <select
              value={status}
              onChange={(e) =>
                setQuestionStatus(
                  q.id,
                  e.target.value as PrepStatus,
                  q.question,
                  q.subjectName
                )
              }
              className="rounded-xl border border-white/10 bg-[#101014] px-3 py-2 text-xs text-white outline-none focus:border-[#8B5CF6]"
            >
              <option value="not_started">Not Started</option>
              <option value="in_progress">In Progress</option>
              <option value="revised">Revised</option>
              <option value="mastered">Mastered</option>
            </select>

            <button
              type="button"
              onClick={() => toggleBookmark(q.id, q.question, q.subjectName)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                bookmarked
                  ? "border-[#8B5CF6]/50 bg-[#8B5CF6]/20 text-[#C084FC]"
                  : "border-white/10 bg-[#101014] text-[#A1A1AA] hover:text-white"
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              {bookmarked ? "Bookmarked" : "Bookmark"}
            </button>
          </div>
        </div>

        {/* Original Question Card */}
        <section className="surface-card rounded-2xl p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-[#8B5CF6]/35 bg-[#8B5CF6]/15 px-2.5 py-0.5 text-xs font-semibold text-[#C084FC]">
              {q.marks} Marks ({q.exam_part})
            </span>
            <span className="rounded-md border border-white/10 bg-[#0B0B0F] px-2.5 py-0.5 text-xs text-[#A1A1AA]">
              {q.source_origin || "TEACHER-PROVIDED"}
            </span>
            <span className="rounded-md border border-rose-500/35 bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-300">
              {q.priority_level} (Score {q.priority_score})
            </span>
          </div>

          <h2 className="mt-4 font-[family-name:var(--font-jakarta)] text-xl font-semibold leading-relaxed text-white">
            {q.question}
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-white/[0.07] pt-4 text-xs sm:grid-cols-2">
            <div className="text-[#A1A1AA]">
              Subject & Unit:{" "}
              <strong className="text-white">
                {q.subjectName} — Unit {q.unit}
              </strong>
            </div>
            <div className="text-[#A1A1AA]">
              Relevant Topic:{" "}
              {topicIndex ? (
                <Link
                  href={`/subjects/${q.subjectSlug}/units/${q.unit}/topics/${topicIndex}`}
                  className="font-semibold text-[#C084FC] hover:underline"
                >
                  {q.matched_topic} →
                </Link>
              ) : (
                <strong className="text-white">{q.matched_topic}</strong>
              )}
            </div>
          </div>
        </section>

        {/* Priority & Repetition Evidence */}
        <section className="surface-card rounded-2xl p-6">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
            <FileText className="h-3.5 w-3.5" />
            Priority Ranking & Repetition Evidence
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-4">
              <div className="text-[11px] text-[#A1A1AA]">Priority Level</div>
              <div className="mt-1 text-sm font-bold text-white">
                {q.priority_level}
              </div>
              {q.priority_basis && (
                <div className="mt-1 text-[10px] font-semibold text-[#C084FC]">
                  {q.priority_basis}
                </div>
              )}
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-4">
              <div className="text-[11px] text-[#A1A1AA]">
                Document Appearances
              </div>
              <div className="mt-1 text-sm font-bold text-white">
                {q.appearance_count} time{q.appearance_count === 1 ? "" : "s"}
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-4">
              <div className="text-[11px] text-[#A1A1AA]">Importance Flag</div>
              <div className="mt-1 flex items-center gap-2 text-sm font-bold text-white">
                {q.is_repeated ? (
                  <>
                    <Repeat className="h-4 w-4 text-emerald-400" /> Repeated
                  </>
                ) : q.is_important ? (
                  <>
                    <Flame className="h-4 w-4 text-[#C084FC]" /> Important
                  </>
                ) : (
                  "Syllabus Practice"
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2 rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-4 text-xs leading-relaxed text-[#A1A1AA]">
            <div>
              <strong className="text-white">Ranking Reason: </strong>
              {q.ranking_reason}
            </div>
            <div>
              <strong className="text-white">Primary Source Document: </strong>
              {q.source_document}
            </div>
            {q.repeated_in.length > 0 && (
              <div>
                <strong className="text-emerald-300">
                  Additional Appearances:{" "}
                </strong>
                {q.repeated_in.join(" · ")}
              </div>
            )}
          </div>
        </section>

        {/* Complete Exam-Ready Answer with Format Switcher */}
        <section className="surface-card rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
                <Sparkles className="h-3.5 w-3.5" />
                {activeLengthLabel}
              </div>
              <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
                Allotted marks: {q.marks}M · Switch format below if needed
              </p>
            </div>

            {q.answers_by_marks && (
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { key: "two_mark", label: "2M Short" },
                    { key: "four_mark", label: "4M Medium" },
                    { key: "twelve_mark", label: "12M Detailed" },
                  ] as const
                ).map((fmt) => (
                  <button
                    key={fmt.key}
                    type="button"
                    onClick={() => setSelectedFormat(fmt.key)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      selectedFormat === fmt.key
                        ? "border-[#8B5CF6]/50 bg-[#8B5CF6]/20 text-white"
                        : "border-white/10 bg-[#0B0B0F] text-[#A1A1AA] hover:text-white"
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 whitespace-pre-wrap rounded-xl border border-white/[0.07] bg-[#0B0B0F] p-5 text-sm leading-relaxed text-white/90">
            {displayedAnswer}
          </div>
        </section>

        {/* Important Points to Remember */}
        <section className="surface-card rounded-2xl p-6">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
            <BookOpen className="h-3.5 w-3.5" />
            Important Points to Remember
          </div>
          <ul className="mt-4 space-y-2">
            {q.key_points.map((pt, idx) => (
              <li
                key={idx}
                className="rounded-xl border border-white/[0.06] bg-[#0B0B0F] px-4 py-3 text-xs leading-relaxed text-white/90"
              >
                • {pt}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </DashboardShell>
  );
}
