"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  AlertCircle,
  Flame,
  XCircle,
  Clock,
  Zap,
  ArrowUpRight,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { QuestionCard } from "@/components/QuestionCard";
import { getAllQuestions, getTopicGuide, type TopicGuide } from "@/lib/academic-data";
import { useStudy } from "@/components/StudyProvider";
import topicGuidesRaw from "@data/topic_guides.json";

export default function RevisionDashboardPage() {
  const {
    bookmarkedTopics,
    difficultTopics,
    reviseLaterTopics,
    wrongQuestionIds,
    getQuestionStatus,
  } = useStudy();

  const [quickMode, setQuickMode] = useState(false);
  const allQuestions = useMemo(() => getAllQuestions(), []);
  const allGuides = useMemo(
    () => Object.values(topicGuidesRaw as Record<string, TopicGuide>),
    []
  );

  const bookmarkedTopicGuides = bookmarkedTopics
    .map((id) => getTopicGuide(id))
    .filter(Boolean) as TopicGuide[];
  const difficultTopicGuides = difficultTopics
    .map((id) => getTopicGuide(id))
    .filter(Boolean) as TopicGuide[];
  const reviseLaterGuides = reviseLaterTopics
    .map((id) => getTopicGuide(id))
    .filter(Boolean) as TopicGuide[];

  const unpreparedImportant = allQuestions.filter((q) => {
    const st = getQuestionStatus(q.id);
    return q.is_important && st !== "revised" && st !== "mastered";
  });

  const wrongQuestions = allQuestions.filter((q) =>
    wrongQuestionIds.includes(q.id)
  );

  const renderTopicCards = (list: TopicGuide[], emptyMsg: string) => {
    if (list.length === 0) {
      return (
        <div className="rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-5 text-xs text-[#A1A1AA]">
          {emptyMsg}
        </div>
      );
    }
    return (
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {list.map((g) => {
          const idxMatch = g.topic_id.match(/-T(\d+)$/);
          const tIdx = idxMatch ? idxMatch[1] : "1";
          return (
            <Link
              key={g.topic_id}
              href={`/subjects/${g.subject_slug}/units/${g.unit_number}/topics/${tIdx}`}
              className="rounded-xl border border-white/[0.07] bg-[#0B0B0F] p-4 transition-colors hover:border-[#8B5CF6]/40"
            >
              <div className="flex items-center justify-between text-[11px] text-[#C084FC]">
                <span>
                  {g.subject} · Unit {g.unit_number}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </div>
              <div className="mt-1 text-sm font-semibold text-white">
                {g.topic}
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-[#A1A1AA]">
                {g.sections.quick_revision_notes[0]}
              </p>
            </Link>
          );
        })}
      </div>
    );
  };

  return (
    <DashboardShell
      title="Revision Dashboard"
      subtitle="Focused revision queues + Quick Revision Mode with concise notes and formulas"
    >
      <div className="space-y-8">
        {/* Quick Revision Mode Toggle */}
        <div className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Zap className="h-4 w-4 text-[#C084FC]" />
              Quick Revision Mode
            </div>
            <p className="mt-0.5 text-xs text-[#A1A1AA]">
              Switch to concise notes and important formulas across all flagged
              and high-priority topics.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setQuickMode(!quickMode)}
            className={`rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
              quickMode
                ? "border-[#8B5CF6] bg-[#8B5CF6] text-white"
                : "border-white/15 bg-[#0B0B0F] text-white hover:border-[#8B5CF6]/50"
            }`}
          >
            {quickMode ? "Exit Quick Revision Mode" : "Enter Quick Revision Mode"}
          </button>
        </div>

        {quickMode ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {(reviseLaterGuides.length > 0 || difficultTopicGuides.length > 0
              ? Array.from(
                  new Map(
                    [...reviseLaterGuides, ...difficultTopicGuides, ...bookmarkedTopicGuides].map(
                      (g) => [g.topic_id, g]
                    )
                  ).values()
                )
              : allGuides.slice(0, 12)
            ).map((g) => (
              <div key={g.topic_id} className="surface-card rounded-2xl p-5 space-y-3">
                <div className="text-[11px] font-semibold text-[#C084FC]">
                  {g.subject} · Unit {g.unit_number}
                </div>
                <h3 className="font-[family-name:var(--font-jakarta)] text-base font-bold text-white">
                  {g.topic}
                </h3>
                <ul className="space-y-1 text-xs text-white/90">
                  {g.sections.quick_revision_notes.map((n, i) => (
                    <li key={i}>• {n}</li>
                  ))}
                </ul>
                {g.sections.important_formulas.length > 0 && (
                  <div className="rounded-xl border border-[#8B5CF6]/25 bg-[#0B0B0F] p-3 font-mono text-[11px] text-[#E9D5FF]">
                    {g.sections.important_formulas.join("  |  ")}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-8">
            {/* 1. Bookmarked Topics */}
            <section className="surface-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Bookmark className="h-4 w-4 text-[#C084FC]" />
                Bookmarked Topics ({bookmarkedTopicGuides.length})
              </div>
              {renderTopicCards(
                bookmarkedTopicGuides,
                "No bookmarked topics yet. Open any topic page and click 'Bookmark Topic'."
              )}
            </section>

            {/* 2. Difficult Topics */}
            <section className="surface-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <AlertCircle className="h-4 w-4 text-amber-400" />
                Difficult Topics ({difficultTopicGuides.length})
              </div>
              {renderTopicCards(
                difficultTopicGuides,
                "No difficult topics flagged. Mark challenging topics inside any Topic Learning Page."
              )}
            </section>

            {/* 3. Topics Marked for Revision */}
            <section className="surface-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Clock className="h-4 w-4 text-sky-400" />
                Topics Marked for Revision ({reviseLaterGuides.length})
              </div>
              {renderTopicCards(
                reviseLaterGuides,
                "No topics marked 'Revise Later' yet."
              )}
            </section>

            {/* 4. Questions Previously Got Wrong */}
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <XCircle className="h-4 w-4 text-rose-400" />
                Questions Previously Got Wrong ({wrongQuestions.length})
              </div>
              {wrongQuestions.length === 0 ? (
                <div className="surface-card rounded-2xl p-6 text-xs text-[#A1A1AA]">
                  No wrong questions logged yet. Complete a Mock Test self-evaluation to track weak questions here.
                </div>
              ) : (
                wrongQuestions.map((q) => <QuestionCard key={q.id} q={q} />)
              )}
            </section>

            {/* 5. Unprepared Important Questions */}
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Flame className="h-4 w-4 text-[#A855F7]" />
                Unprepared Important Questions ({unpreparedImportant.length})
              </div>
              {unpreparedImportant.slice(0, 12).map((q) => (
                <QuestionCard key={q.id} q={q} />
              ))}
            </section>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
