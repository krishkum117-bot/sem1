"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Bookmark,
  AlertCircle,
  Clock,
  NotebookPen,
  Sparkles,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { TopicAiTutor } from "@/components/TopicAiTutor";
import {
  getSubjectBySlug,
  getTopicGuide,
  getTopicId,
} from "@/lib/academic-data";
import { useStudy } from "@/components/StudyProvider";

export default function TopicLearningPage() {
  const params = useParams<{ slug: string; unit: string; topicIndex: string }>();
  const slug = params?.slug || "";
  const unitNum = Number(params?.unit || "1");
  const topicIdx = Math.max(0, Number(params?.topicIndex || "1") - 1);

  const subject = getSubjectBySlug(slug);
  const unit = subject?.units.find((u) => u.unit_number === unitNum);
  const topicId = getTopicId(slug, unitNum, topicIdx);
  const guide = getTopicGuide(topicId);

  const {
    isTopicCompleted,
    toggleTopicComplete,
    isTopicBookmarked,
    toggleTopicBookmark,
    isTopicDifficult,
    toggleTopicDifficult,
    isTopicReviseLater,
    toggleTopicReviseLater,
    getTopicNote,
    setTopicNote,
  } = useStudy();

  const [examTab, setExamTab] = useState<"two_mark" | "four_mark" | "twelve_mark">("four_mark");

  if (!subject || !unit || !guide) {
    return (
      <DashboardShell title="Topic Not Found">
        <div className="surface-card rounded-2xl p-8 text-center">
          <p className="text-[#A1A1AA]">We could not find that topic guide.</p>
          <Link
            href="/subjects"
            className="mt-4 inline-flex items-center gap-2 text-sm text-[#C084FC] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Subjects
          </Link>
        </div>
      </DashboardShell>
    );
  }

  const s = guide.sections;
  const completed = isTopicCompleted(topicId);
  const bookmarked = isTopicBookmarked(topicId);
  const difficult = isTopicDifficult(topicId);
  const reviseLater = isTopicReviseLater(topicId);
  const noteText = getTopicNote(topicId);

  return (
    <DashboardShell
      title={guide.topic}
      subtitle={`${subject.subject} · Unit ${unitNum}: ${unit.title}`}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Top Navigation + Learning Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href={`/subjects/${subject.slug}/units/${unitNum}`}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#A1A1AA] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Unit {unitNum}
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleTopicComplete(topicId, guide.topic, subject.subject)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                completed
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  : "border-white/10 bg-[#101014] text-[#A1A1AA] hover:text-white"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {completed ? "Completed" : "Mark as Completed"}
            </button>

            <button
              type="button"
              onClick={() => toggleTopicBookmark(topicId, guide.topic, subject.subject)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                bookmarked
                  ? "border-[#8B5CF6]/50 bg-[#8B5CF6]/20 text-[#C084FC]"
                  : "border-white/10 bg-[#101014] text-[#A1A1AA] hover:text-white"
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              {bookmarked ? "Bookmarked" : "Bookmark Topic"}
            </button>

            <button
              type="button"
              onClick={() => toggleTopicDifficult(topicId, guide.topic, subject.subject)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                difficult
                  ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                  : "border-white/10 bg-[#101014] text-[#A1A1AA] hover:text-white"
              }`}
            >
              <AlertCircle className="h-3.5 w-3.5" />
              Difficult Topic
            </button>

            <button
              type="button"
              onClick={() => toggleTopicReviseLater(topicId, guide.topic, subject.subject)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                reviseLater
                  ? "border-sky-500/40 bg-sky-500/15 text-sky-300"
                  : "border-white/10 bg-[#101014] text-[#A1A1AA] hover:text-white"
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              Revise Later
            </button>
          </div>
        </div>

        {/* 1. What is this topic? & 2. Why do we study it? */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <section className="surface-card rounded-2xl p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
              1. What is this topic?
            </div>
            <p className="mt-3 text-sm leading-relaxed text-white/90">
              {s.what_is_this}
            </p>
          </section>

          <section className="surface-card rounded-2xl p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
              2. Why do we study it?
            </div>
            <p className="mt-3 text-sm leading-relaxed text-white/90">
              {s.why_we_study}
            </p>
          </section>
        </div>

        {/* 3. Basic Concepts */}
        <section className="surface-card rounded-2xl p-6">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
            3. Basic Concepts (Beginner Foundation)
          </div>
          <ul className="mt-3 space-y-2.5 text-sm text-white/90">
            {s.basic_concepts.map((c, i) => (
              <li
                key={i}
                className="rounded-xl border border-white/[0.06] bg-[#0B0B0F] px-4 py-3"
              >
                {c}
              </li>
            ))}
          </ul>
        </section>

        {/* 4. Detailed Explanation + Teacher Excerpts */}
        <section className="surface-card rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
              4. Detailed Explanation
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {guide.source_origin && (
                <span className="rounded-md border border-white/10 bg-[#0B0B0F] px-2 py-0.5 text-[10px] font-semibold text-[#C084FC]">
                  {guide.source_origin}
                </span>
              )}
              <span className="text-[11px] text-[#A1A1AA]">
                Source: {guide.teacher_source}
              </span>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-white/90">
            {s.detailed_explanation}
          </p>

          {guide.teacher_excerpts.length > 0 && (
            <div className="mt-5 space-y-2 border-t border-white/[0.07] pt-4">
              <div className="text-xs font-semibold text-[#C084FC]">
                Direct Excerpts from Your Teacher&apos;s Materials
              </div>
              {guide.teacher_excerpts.map((ex, idx) => (
                <blockquote
                  key={idx}
                  className="rounded-xl border border-[#8B5CF6]/20 bg-[#0B0B0F] p-3.5 text-xs leading-relaxed text-[#A1A1AA]"
                >
                  “{ex}”
                </blockquote>
              ))}
            </div>
          )}
        </section>

        {/* 5. Important Definitions & 6. Important Formulas */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <section className="surface-card rounded-2xl p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
              5. Important Definitions
            </div>
            <ul className="mt-3 space-y-2 text-sm text-white/90">
              {s.important_definitions.map((d, i) => (
                <li
                  key={i}
                  className="rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-3 text-xs leading-relaxed"
                >
                  {d}
                </li>
              ))}
            </ul>
          </section>

          <section className="surface-card rounded-2xl p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
              6. Important Formulas
            </div>
            {s.important_formulas.length === 0 ? (
              <p className="mt-3 text-xs text-[#A1A1AA]">
                No mathematical formulas required for this conceptual topic;
                focus on the key definitions and structured frameworks.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {s.important_formulas.map((f, i) => (
                  <li
                    key={i}
                    className="rounded-xl border border-[#8B5CF6]/25 bg-[#0B0B0F] px-4 py-2.5 font-mono text-xs text-[#E9D5FF]"
                  >
                    {f}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* 7. Step-by-step Derivations & 8. Solved Example */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <section className="surface-card rounded-2xl p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
              7. Step-by-Step Derivations
            </div>
            {s.step_by_step_derivation.length === 0 ? (
              <p className="mt-3 text-xs text-[#A1A1AA]">
                No formal derivation required; follow the step-by-step concepts
                above.
              </p>
            ) : (
              <ol className="mt-3 space-y-2 text-xs leading-relaxed text-white/90">
                {s.step_by_step_derivation.map((step, i) => (
                  <li
                    key={i}
                    className="rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-3"
                  >
                    <strong className="text-[#C084FC]">Step {i + 1}: </strong>
                    {step}
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="surface-card rounded-2xl p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
              8. Solved Example
            </div>
            <div className="mt-3 rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-4 text-xs leading-relaxed text-white/90">
              {s.solved_example}
            </div>
          </section>
        </div>

        {/* 9. Diagrams & Illustrations and 10. Real-World Applications */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <section className="surface-card rounded-2xl p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
              9. Diagram & Visual Structure
            </div>
            <pre className="mt-3 overflow-x-auto rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-4 font-mono text-xs leading-relaxed text-[#E9D5FF]">
              {s.diagram_ascii}
            </pre>
          </section>

          <section className="surface-card rounded-2xl p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
              10. Real-World Applications
            </div>
            <ul className="mt-3 space-y-2 text-xs text-white/90">
              {s.real_world_applications.map((app, i) => (
                <li
                  key={i}
                  className="rounded-xl border border-white/[0.06] bg-[#0B0B0F] px-3.5 py-2.5"
                >
                  • {app}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* 11. Quick Revision Notes */}
        <section className="surface-card rounded-2xl p-6">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
            11. Quick Revision Notes
          </div>
          <ul className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            {s.quick_revision_notes.map((n, i) => (
              <li
                key={i}
                className="rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-3.5 text-xs leading-relaxed text-white/90"
              >
                {n}
              </li>
            ))}
          </ul>
        </section>

        {/* 12. Exam-Ready Answer (2M / 4M / 12M) */}
        <section className="surface-card rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
              <Sparkles className="h-3.5 w-3.5" />
              12. Exam-Ready Answer
            </div>
            <div className="flex gap-2">
              {[
                { key: "two_mark", label: "2-Mark Answer" },
                { key: "four_mark", label: "4-Mark Answer" },
                { key: "twelve_mark", label: "12-Mark Answer" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() =>
                    setExamTab(t.key as "two_mark" | "four_mark" | "twelve_mark")
                  }
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    examTab === t.key
                      ? "border-[#8B5CF6]/50 bg-[#8B5CF6]/20 text-white"
                      : "border-white/10 bg-[#0B0B0F] text-[#A1A1AA] hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 whitespace-pre-wrap rounded-xl border border-white/[0.07] bg-[#0B0B0F] p-5 text-sm leading-relaxed text-white/90">
            {s.exam_ready_answers[examTab]}
          </div>
        </section>

        {/* Personal Notes (Auto-Saved) */}
        <section className="surface-card rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
              <NotebookPen className="h-3.5 w-3.5" />
              Personal Notes (Auto-Saved)
            </div>
            <span className="text-[11px] text-[#A1A1AA]">
              Saved automatically in your browser
            </span>
          </div>
          <textarea
            rows={4}
            value={noteText}
            onChange={(e) => setTopicNote(topicId, e.target.value)}
            placeholder="Write your own summary, formulas to remember, or teacher's class hints..."
            className="mt-3 w-full rounded-xl border border-white/10 bg-[#0B0B0F] p-4 text-sm text-white placeholder-[#A1A1AA] outline-none focus:border-[#8B5CF6]"
          />
        </section>

        {/* AI Doubt-Solving Assistant */}
        <TopicAiTutor
          topicId={topicId}
          topicTitle={guide.topic}
          teacherSource={guide.teacher_source}
        />
      </div>
    </DashboardShell>
  );
}
