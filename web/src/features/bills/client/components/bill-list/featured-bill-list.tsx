"use client";

import { useState } from "react";
import { LoadMoreButton } from "@/components/ui/load-more-button";
import { getLoadMoreState, getNextVisibleCount } from "@/lib/utils/load-more";
import type { BillWithContent } from "../../../shared/types";
import { BillCard } from "./bill-card";

const INITIAL_COUNT = 6;
const STEP_COUNT = 6;

type FeaturedBillListProps = {
  bills: BillWithContent[];
};

export function FeaturedBillList({ bills }: FeaturedBillListProps) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);
  const { visibleItems, remainingCount } = getLoadMoreState(
    bills,
    visibleCount
  );

  return (
    <>
      <div className="flex flex-col gap-4">
        {visibleItems.map((bill) => (
          <BillCard key={bill.id} bill={bill} />
        ))}
      </div>
      <LoadMoreButton
        remainingCount={remainingCount}
        onLoadMore={() =>
          setVisibleCount((prev) =>
            getNextVisibleCount(prev, STEP_COUNT, bills.length)
          )
        }
      />
    </>
  );
}
