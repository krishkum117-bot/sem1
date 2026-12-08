"use client";

import React from "react";
import Link from "next/link";
import {
  Clock,
  FileCheck2,
  ArrowRight,
  Flame,
  Repeat,
  Layers,
  Trophy,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { EXAM_PATTERN, SUBJECTS } from "@/lib/academic-data";
import { useStudy } from "@/components/StudyProvider";

export default function MockTestsHubPage() {
  const { mockTestResults } = useStudy();

  return (
    <DashboardShell
      title="Mock Tests & Practice"
      subtitle="Full 100-Mark, 3-Hour SRMIST 2026 Pattern Examinations + Targeted Unit Practice"
    >
      <div className="space-y-8">
        {/* Exam Pattern Summary */}
        <section className="surface-card rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
                {EXAM_PATTERN.regulation}
              </div>
              <h2 className="mt-1 font-[family-name:var(--font-jakarta)] text-lg font-bold text-white">
                Examination Pattern: {EXAM_PATTERN.total_marks} Marks ·{" "}
                {EXAM_PATTERN.duration_hours} Hours
              </h2>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {EXAM_PATTERN.parts.map((p) => (
              <div
                key={p.part}
                className="rounded-xl border border-white/[0.07] bg-[#0B0B0F] p-4"
              >
                <div className="flex items-center justify-between text-xs font-bold text-[#C084FC]">
                  <span>{p.part}</span>
                  <span>{p.total_marks} Marks</span>
                </div>
                <div className="mt-1 text-sm font-semibold text-white">
                  {p.questions_to_answer} × {p.marks_per_question} Marks
                </div>
                <div className="mt-1 text-xs text-[#A1A1AA]">
                  {p.type} · {p.choice_rule}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Three Subject Mock Tests */}
        <section>
          <h2 className="mb-4 font-[family-name:var(--font-jakarta)] text-lg font-semibold text-white">
            Start Full-Length Mock Test
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {SUBJECTS.map((subj) => {
              const past = mockTestResults.filter(
                (r) => r.subjectSlug === subj.slug
              );
              const best =
                past.length > 0
                  ? Math.max(...past.map((r) => r.score))
                  : null;

              return (
                <div
                  key={subj.slug}
                  className="surface-card flex flex-col justify-between rounded-2xl p-6"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-md border border-[#8B5CF6]/35 bg-[#8B5CF6]/15 px-2.5 py-1 text-xs font-semibold text-[#C084FC]">
                        {subj.course_code.split(" ")[0]}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[#A1A1AA]">
                        <Clock className="h-3.5 w-3.5" /> 3 Hours
                      </span>
                    </div>
                    <h3 className="mt-4 font-[family-name:var(--font-jakarta)] text-xl font-bold text-white">
                      {subj.subject} Mock Exam
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                      10 Part-A (2M) + 7 Part-B (choose 5 × 4M) + 5 Part-C (12M)
                      from your teacher&apos;s question pool.
                    </p>
                    {best !== null && (
                      <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
                        <Trophy className="h-3.5 w-3.5" />
                        Best Score: {best} / 100
                      </div>
                    )}
                  </div>

                  <Link
                    href={`/mock-tests/${subj.slug}`}
                    className="mt-6 flex w-full items-center justify-between rounded-xl bg-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#A855F7]"
                  >
                    <span>Launch Mock Test</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        {/* Practice by Unit & Mode */}
        <section className="surface-card rounded-2xl p-6">
          <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-white">
            Practice by Unit, Topic & Marks
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/units"
              className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#0B0B0F] p-4 text-sm font-medium text-white hover:border-[#8B5CF6]/40"
            >
              <Layers className="h-4 w-4 text-[#C084FC]" />
              Practice by Unit & Topic
            </Link>
            <Link
              href="/important-questions"
              className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#0B0B0F] p-4 text-sm font-medium text-white hover:border-[#8B5CF6]/40"
            >
              <Flame className="h-4 w-4 text-[#A855F7]" />
              Important Questions
            </Link>
            <Link
              href="/repeated-questions"
              className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#0B0B0F] p-4 text-sm font-medium text-white hover:border-[#8B5CF6]/40"
            >
              <Repeat className="h-4 w-4 text-emerald-400" />
              Repeated Questions
            </Link>
            <Link
              href="/question-bank"
              className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#0B0B0F] p-4 text-sm font-medium text-white hover:border-[#8B5CF6]/40"
            >
              <FileCheck2 className="h-4 w-4 text-[#C084FC]" />
              2M / 4M / 12M Question Bank
            </Link>
          </div>
        </section>

        {/* Past Mock Test Attempts */}
        {mockTestResults.length > 0 && (
          <section className="surface-card rounded-2xl p-6">
            <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-white">
              Recent Mock Test Scores
            </h2>
            <div className="mt-4 space-y-2.5">
              {mockTestResults.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#0B0B0F] px-4 py-3 text-xs"
                >
                  <div>
                    <strong className="text-white">{r.subjectName}</strong> ·{" "}
                    <span className="text-[#A1A1AA]">{r.completedAt}</span>
                  </div>
                  <div className="font-semibold text-[#C084FC]">
                    {r.score} / {r.totalMarks} Marks
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </DashboardShell>
  );
}
