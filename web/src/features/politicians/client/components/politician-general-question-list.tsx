"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { LoadMoreButton } from "@/components/ui/load-more-button";
import { getLoadMoreState, getNextVisibleCount } from "@/lib/utils/load-more";

const INITIAL_COUNT = 5;
const STEP_COUNT = 5;

type GeneralQuestionItem = {
  id: string;
  summary: string | null;
  topics: Array<{ title: string }>;
};

type PoliticianGeneralQuestionListProps = {
  generalQuestions: GeneralQuestionItem[];
};

export function PoliticianGeneralQuestionList({
  generalQuestions,
}: PoliticianGeneralQuestionListProps) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);
  const { visibleItems, remainingCount } = getLoadMoreState(
    generalQuestions,
    visibleCount
  );

  return (
    <>
      <div className="mt-4 space-y-3">
        {visibleItems.map((gq) => (
          <Link
            key={gq.id}
            href={`/general-questions?id=${gq.id}`}
            className="flex items-center justify-between gap-4 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary hover:bg-oita-pink-light/30"
          >
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-bold text-mirai-text">
                {gq.topics.map((t) => t.title).join(" / ") || "一般質問"}
              </p>
              {gq.summary ? (
                <p className="line-clamp-2 text-xs text-mirai-text-secondary">
                  {gq.summary}
                </p>
              ) : null}
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary">
              一問一答を見る
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </span>
          </Link>
        ))}
      </div>
      <LoadMoreButton
        remainingCount={remainingCount}
        onLoadMore={() =>
          setVisibleCount((prev) =>
            getNextVisibleCount(prev, STEP_COUNT, generalQuestions.length)
          )
        }
      />
    </>
  );
}
