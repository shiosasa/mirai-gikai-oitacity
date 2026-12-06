"use client";

import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

type LoadMoreButtonProps = {
  remainingCount: number;
  onLoadMore: () => void;
  className?: string;
};

export function LoadMoreButton({
  remainingCount,
  onLoadMore,
  className,
}: LoadMoreButtonProps) {
  if (remainingCount <= 0) {
    return null;
  }

  return (
    <div className={className ?? "mt-6 flex justify-center"}>
      <Button
        type="button"
        variant="outline"
        onClick={onLoadMore}
        className="h-auto rounded-full border-mirai-border bg-white px-6 py-2.5 text-sm font-medium text-mirai-text hover:bg-mirai-surface"
      >
        <span>もっと見る（残り{remainingCount}件）</span>
        <ChevronDown
          aria-hidden="true"
          className="ml-1.5 h-4 w-4 text-mirai-text-secondary"
        />
      </Button>
    </div>
  );
}
