export type LoadMoreState<T> = {
  visibleItems: T[];
  visibleCount: number;
  totalCount: number;
  remainingCount: number;
  hasMore: boolean;
};

/**
 * 次の表示件数を計算する純粋関数。
 */
export function getNextVisibleCount(
  currentCount: number,
  step: number,
  totalCount: number
): number {
  const safeTotal = Math.max(0, totalCount);
  const safeStep = Math.max(1, step);
  const safeCurrent = Math.max(0, currentCount);
  return Math.min(safeTotal, safeCurrent + safeStep);
}

/**
 * 配列と現在の表示件数から、表示対象アイテム・残り件数・もっと見る有無を返す純粋関数。
 */
export function getLoadMoreState<T>(
  items: readonly T[],
  visibleCount: number
): LoadMoreState<T> {
  const totalCount = items.length;
  const clampedVisibleCount = Math.min(totalCount, Math.max(0, visibleCount));
  const remainingCount = Math.max(0, totalCount - clampedVisibleCount);

  return {
    visibleItems: items.slice(0, clampedVisibleCount),
    visibleCount: clampedVisibleCount,
    totalCount,
    remainingCount,
    hasMore: remainingCount > 0,
  };
}
