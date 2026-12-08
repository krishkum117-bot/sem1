"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Bookmark, ArrowUpRight } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { QuestionCard } from "@/components/QuestionCard";
import {
  getAllQuestions,
  getTopicGuide,
  type TopicGuide,
} from "@/lib/academic-data";
import { useStudy } from "@/components/StudyProvider";

export default function BookmarksPage() {
  const { bookmarks, bookmarkedTopics } = useStudy();
  const allQuestions = useMemo(() => getAllQuestions(), []);

  const savedQuestions = useMemo(
    () => allQuestions.filter((q) => bookmarks.includes(q.id)),
    [allQuestions, bookmarks]
  );

  const savedTopics = useMemo(
    () =>
      bookmarkedTopics
        .map((id) => getTopicGuide(id))
        .filter(Boolean) as TopicGuide[],
    [bookmarkedTopics]
  );

  const isEmpty = savedQuestions.length === 0 && savedTopics.length === 0;

  return (
    <DashboardShell
      title="Bookmarks"
      subtitle="Your saved topics and high-priority questions for quick revision"
    >
      {isEmpty ? (
        <div className="surface-card flex flex-col items-center justify-center rounded-2xl p-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 text-[#C084FC]">
            <Bookmark className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-[family-name:var(--font-jakarta)] text-lg font-semibold text-white">
            No bookmarks yet
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-[#A1A1AA]">
            Bookmark important topics or questions from the Question Bank or any
            Subject unit to build your custom revision list.
          </p>
          <Link
            href="/question-bank"
            className="mt-6 rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#A855F7]"
          >
            Browse Question Bank
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {savedTopics.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-white">
                Bookmarked Topics ({savedTopics.length})
              </h2>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {savedTopics.map((g) => {
                  const idxMatch = g.topic_id.match(/-T(\d+)$/);
                  const tIdx = idxMatch ? idxMatch[1] : "1";
                  return (
                    <Link
                      key={g.topic_id}
                      href={`/subjects/${g.subject_slug}/units/${g.unit_number}/topics/${tIdx}`}
                      className="surface-card rounded-2xl p-4"
                    >
                      <div className="flex items-center justify-between text-xs text-[#C084FC]">
                        <span>
                          {g.subject} · Unit {g.unit_number}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </div>
                      <div className="mt-1 text-sm font-semibold text-white">
                        {g.topic}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {savedQuestions.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-white">
                Bookmarked Questions ({savedQuestions.length})
              </h2>
              {savedQuestions.map((q) => (
                <QuestionCard key={q.id} q={q} />
              ))}
            </section>
          )}
        </div>
      )}
    </DashboardShell>
  );
}
