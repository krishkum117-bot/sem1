"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Clock,
  Flag,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import {
  getSubjectBySlug,
  type QuestionItem,
} from "@/lib/academic-data";
import { useStudy } from "@/components/StudyProvider";

interface ExamQuestion extends QuestionItem {
  examIndex: number;
  partLabel: "PART A" | "PART B" | "PART C";
  maxMarks: 2 | 4 | 12;
}

function buildMockPaper(questions: QuestionItem[]): ExamQuestion[] {
  const sorted = [...questions].sort(
    (a, b) => b.priority_score - a.priority_score
  );
  const partAPool = sorted.filter((q) => q.marks === 2);
  const partBPool = sorted.filter((q) => q.marks === 4);
  const partCPool = sorted.filter((q) => q.marks === 12);

  // Fallback fill if any pool has fewer items
  const pick = (pool: QuestionItem[], count: number) => {
    const out = pool.slice(0, count);
    if (out.length < count) {
      for (const q of sorted) {
        if (out.length >= count) break;
        if (!out.some((x) => x.id === q.id)) out.push(q);
      }
    }
    return out;
  };

  const a = pick(partAPool, 10).map((q, i) => ({
    ...q,
    examIndex: i + 1,
    partLabel: "PART A" as const,
    maxMarks: 2 as const,
  }));
  const b = pick(partBPool, 7).map((q, i) => ({
    ...q,
    examIndex: 10 + i + 1,
    partLabel: "PART B" as const,
    maxMarks: 4 as const,
  }));
  const c = pick(partCPool, 5).map((q, i) => ({
    ...q,
    examIndex: 17 + i + 1,
    partLabel: "PART C" as const,
    maxMarks: 12 as const,
  }));

  return [...a, ...b, ...c];
}

export default function MockExamRunnerPage() {
  const params = useParams<{ slug: string }>();
  const subject = getSubjectBySlug(params?.slug || "");
  const { saveMockTestResult } = useStudy();

  const paper = useMemo(() => {
    if (!subject) return [];
    const all = subject.units.flatMap((u) => u.questions);
    return buildMockPaper(all);
  }, [subject]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [markedReview, setMarkedReview] = useState<string[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(3 * 60 * 60); // 3 hours
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [rubricScores, setRubricScores] = useState<Record<string, number>>({});
  const [savedScoreMsg, setSavedScoreMsg] = useState(false);

  useEffect(() => {
    if (submitted) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted]);

  if (!subject || paper.length === 0) {
    return (
      <DashboardShell title="Mock Test Not Available">
        <div className="surface-card rounded-2xl p-8 text-center">
          <p className="text-[#A1A1AA]">
            Could not load mock test for this subject.
          </p>
          <Link
            href="/mock-tests"
            className="mt-4 inline-flex items-center gap-2 text-sm text-[#C084FC] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Mock Tests
          </Link>
        </div>
      </DashboardShell>
    );
  }

  const currentQ = paper[currentIdx];
  const hrs = Math.floor(secondsLeft / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${String(hrs).padStart(2, "0")}:${String(mins).padStart(
    2,
    "0"
  )}:${String(secs).padStart(2, "0")}`;

  const toggleReview = (id: string) => {
    setMarkedReview((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // Calculate total self-evaluated score (Part B caps at top 5 of 7)
  const partAScore = paper
    .filter((q) => q.partLabel === "PART A")
    .reduce((sum, q) => sum + (rubricScores[q.id] || 0), 0);
  const partBTop5 = paper
    .filter((q) => q.partLabel === "PART B")
    .map((q) => rubricScores[q.id] || 0)
    .sort((a, b) => b - a)
    .slice(0, 5)
    .reduce((sum, s) => sum + s, 0);
  const partCScore = paper
    .filter((q) => q.partLabel === "PART C")
    .reduce((sum, q) => sum + (rubricScores[q.id] || 0), 0);
  const totalScore = partAScore + partBTop5 + partCScore;

  const handleSaveEvaluation = () => {
    const wrongIds = paper
      .filter((q) => (rubricScores[q.id] ?? 0) < q.maxMarks * 0.5)
      .map((q) => q.id);

    saveMockTestResult({
      id: `mock-${Date.now()}`,
      subjectSlug: subject.slug,
      subjectName: subject.subject,
      score: totalScore,
      totalMarks: 100,
      durationUsedSeconds: 3 * 60 * 60 - secondsLeft,
      completedAt: new Date().toLocaleString(),
      wrongQuestionIds: wrongIds,
    });
    setSavedScoreMsg(true);
  };

  return (
    <DashboardShell
      title={`${subject.subject} — 100-Mark Mock Examination`}
      subtitle="SRMIST 2026 Pattern · Part A (10×2M) · Part B (5 of 7 × 4M) · Part C (5×12M)"
    >
      {!submitted ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          {/* Main Question Area */}
          <div className="space-y-5 lg:col-span-3">
            <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
              <div className="flex items-center gap-2">
                <span className="rounded-md border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-2.5 py-1 text-xs font-bold text-[#C084FC]">
                  {currentQ.partLabel} · Q{currentQ.examIndex} of {paper.length}
                </span>
                <span className="text-xs text-[#A1A1AA]">
                  {currentQ.maxMarks} Marks · Unit {currentQ.unit}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0B0B0F] px-3 py-1.5 font-mono text-xs font-semibold text-white">
                  <Clock className="h-3.5 w-3.5 text-[#C084FC]" />
                  {formattedTime}
                </span>
                <button
                  type="button"
                  onClick={() => setConfirmSubmit(true)}
                  className="rounded-xl bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A855F7]"
                >
                  Submit Test
                </button>
              </div>
            </div>

            <div className="surface-card rounded-2xl p-6">
              <p className="font-[family-name:var(--font-jakarta)] text-lg font-semibold leading-relaxed text-white">
                {currentQ.question}
              </p>

              <div className="mt-5">
                <label
                  htmlFor="exam-answer"
                  className="block text-xs font-medium text-[#A1A1AA]"
                >
                  Your Answer (Auto-saved)
                </label>
                <textarea
                  id="exam-answer"
                  rows={8}
                  value={answers[currentQ.id] || ""}
                  onChange={(e) =>
                    setAnswers((prev) => ({
                      ...prev,
                      [currentQ.id]: e.target.value,
                    }))
                  }
                  placeholder="Write your structured exam answer here..."
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0B0B0F] p-4 text-sm text-white placeholder-[#A1A1AA] outline-none focus:border-[#8B5CF6]"
                />
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toggleReview(currentQ.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                    markedReview.includes(currentQ.id)
                      ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                      : "border-white/10 bg-[#0B0B0F] text-[#A1A1AA] hover:text-white"
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  {markedReview.includes(currentQ.id)
                    ? "Marked for Review"
                    : "Mark for Review"}
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#0B0B0F] px-4 py-2 text-xs font-medium text-white disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" /> Previous
                  </button>
                  <button
                    type="button"
                    disabled={currentIdx === paper.length - 1}
                    onClick={() =>
                      setCurrentIdx((i) => Math.min(paper.length - 1, i + 1))
                    }
                    className="inline-flex items-center gap-1 rounded-xl bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Question Navigation Palette */}
          <aside className="surface-card h-fit rounded-2xl p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
              Question Palette
            </h2>
            <p className="mt-1 text-[11px] text-[#A1A1AA]">
              Part A: 1–10 · Part B: 11–17 (5 of 7) · Part C: 18–22
            </p>
            <div className="mt-4 grid grid-cols-5 gap-2">
              {paper.map((q, idx) => {
                const isCurrent = idx === currentIdx;
                const isAnswered = Boolean(answers[q.id]?.trim());
                const isReview = markedReview.includes(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`rounded-lg border py-2 text-xs font-semibold transition-colors ${
                      isCurrent
                        ? "border-[#C084FC] bg-[#8B5CF6]/30 text-white"
                        : isReview
                        ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                        : isAnswered
                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                        : "border-white/10 bg-[#0B0B0F] text-[#A1A1AA]"
                    }`}
                  >
                    {q.examIndex}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Confirmation Modal */}
          {confirmSubmit && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
              <div className="surface-card max-w-md rounded-2xl p-6">
                <div className="flex items-center gap-2 text-amber-300">
                  <AlertTriangle className="h-5 w-5" />
                  <h3 className="font-[family-name:var(--font-jakarta)] text-lg font-bold text-white">
                    Submit Mock Test?
                  </h3>
                </div>
                <p className="mt-2 text-sm text-[#A1A1AA]">
                  You have answered{" "}
                  <strong className="text-white">
                    {Object.values(answers).filter((a) => a.trim()).length}
                  </strong>{" "}
                  of {paper.length} questions. Once submitted, you will unlock
                  model answers and the self-evaluation rubric.
                </p>
                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setConfirmSubmit(false)}
                    className="rounded-xl border border-white/10 bg-[#0B0B0F] px-4 py-2 text-xs font-medium text-white"
                  >
                    Continue Exam
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmSubmit(false);
                      setSubmitted(true);
                    }}
                    className="rounded-xl bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A855F7]"
                  >
                    Confirm & Submit
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Post-Submission Self-Evaluation Rubric & Model Answers */
        <div className="space-y-6">
          <div className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
                Self-Evaluation Rubric
              </div>
              <h2 className="mt-1 font-[family-name:var(--font-jakarta)] text-2xl font-bold text-white">
                Total Score: {totalScore} / 100 Marks
              </h2>
              <p className="mt-1 text-xs text-[#A1A1AA]">
                Part A: {partAScore}/20 · Part B (top 5): {partBTop5}/20 · Part
                C: {partCScore}/60
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleSaveEvaluation}
                className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#A855F7]"
              >
                <CheckCircle2 className="h-4 w-4" />
                Save Test Result
              </button>
              {savedScoreMsg && (
                <span className="text-xs font-medium text-emerald-400">
                  Saved to Progress & Revision!
                </span>
              )}
            </div>
          </div>

          <div className="space-y-4">
            {paper.map((q) => (
              <div key={q.id} className="surface-card rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#C084FC]">
                    {q.partLabel} · Q{q.examIndex} ({q.maxMarks} Marks)
                  </span>
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor={`score-${q.id}`}
                      className="text-xs text-[#A1A1AA]"
                    >
                      Self-Score (0–{q.maxMarks}):
                    </label>
                    <input
                      id={`score-${q.id}`}
                      type="number"
                      min={0}
                      max={q.maxMarks}
                      value={rubricScores[q.id] ?? 0}
                      onChange={(e) =>
                        setRubricScores((prev) => ({
                          ...prev,
                          [q.id]: Math.min(
                            q.maxMarks,
                            Math.max(0, Number(e.target.value) || 0)
                          ),
                        }))
                      }
                      className="w-16 rounded-lg border border-white/10 bg-[#0B0B0F] px-2.5 py-1 text-xs text-white"
                    />
                  </div>
                </div>

                <p className="text-sm font-semibold text-white">{q.question}</p>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-4">
                    <div className="text-[11px] font-semibold uppercase text-[#A1A1AA]">
                      Your Answer
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-xs text-white/85">
                      {answers[q.id]?.trim() || "Not answered"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#8B5CF6]/25 bg-[#0B0B0F] p-4">
                    <div className="text-[11px] font-semibold uppercase text-[#C084FC]">
                      Model Answer ({q.source_document})
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-white/90">
                      {q.complete_answer}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
