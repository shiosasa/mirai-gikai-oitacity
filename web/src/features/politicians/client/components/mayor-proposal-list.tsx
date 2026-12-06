"use client";

import { ChevronDown, ExternalLink } from "lucide-react";
import { useState } from "react";
import { LoadMoreButton } from "@/components/ui/load-more-button";
import { NewPostBadge } from "@/features/new-posts/client/components/new-post-provider";
import { formatDateJST } from "@/lib/utils/date";
import { getHttpUrl } from "@/lib/utils/external-url";
import { getLoadMoreState, getNextVisibleCount } from "@/lib/utils/load-more";
import type { MayorProposal } from "../../shared/types/mayor";

const INITIAL_COUNT = 5;
const STEP_COUNT = 5;

type MayorProposalListProps = {
  proposals: MayorProposal[];
};

export function MayorProposalList({ proposals }: MayorProposalListProps) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);
  const { visibleItems, remainingCount } = getLoadMoreState(
    proposals,
    visibleCount
  );

  return (
    <>
      <ul className="mt-4 space-y-3">
        {visibleItems.map((proposal) => {
          const sourceUrl = getHttpUrl(proposal.mayor_proposal_source_url);
          return (
            <li key={proposal.id}>
              <details className="group rounded-lg border border-mirai-border bg-card">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 outline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                  <h3 className="min-w-0 font-bold text-mirai-text">
                    <span className="block text-xs font-normal text-mirai-text-secondary">
                      <NewPostBadge
                        contentType="meetings"
                        contentId={proposal.id}
                      />
                      {proposal.date && formatDateJST(proposal.date)}
                    </span>
                    <span className="mt-1 block">
                      {proposal.title || "会議名は準備中です"}
                    </span>
                  </h3>
                  <ChevronDown
                    aria-hidden="true"
                    className="size-5 shrink-0 text-mirai-text-secondary transition-transform group-open:rotate-180"
                  />
                </summary>
                <div className="border-t border-mirai-border px-5 py-5">
                  <p className="whitespace-pre-line break-words text-sm leading-7 text-mirai-text">
                    {proposal.mayor_proposal_summary || "要約は準備中です。"}
                  </p>
                  {proposal.mayor_proposal_source_url && !sourceUrl && (
                    <p className="mt-3 text-sm text-mirai-text-secondary">
                      原文のURLを確認できません。
                    </p>
                  )}
                  <a
                    href={
                      sourceUrl ??
                      "https://www.city.oita.oita.jp/shisejoho/kekakuzaise/shinozaise/teanriyu/index.html"
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary-accent hover:underline"
                  >
                    {sourceUrl
                      ? "公式サイトで原文を見る"
                      : "公式サイトで提案理由を探す"}
                    <ExternalLink aria-hidden="true" className="size-4" />
                  </a>
                </div>
              </details>
            </li>
          );
        })}
      </ul>
      <LoadMoreButton
        remainingCount={remainingCount}
        onLoadMore={() =>
          setVisibleCount((prev) =>
            getNextVisibleCount(prev, STEP_COUNT, proposals.length)
          )
        }
      />
    </>
  );
}
