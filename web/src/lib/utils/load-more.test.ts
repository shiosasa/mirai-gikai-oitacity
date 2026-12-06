import { describe, expect, it } from "vitest";
import { getLoadMoreState, getNextVisibleCount } from "./load-more";

describe("getNextVisibleCount", () => {
  it("現在の表示件数にstepを加算し、totalCountを上限として返す", () => {
    expect(getNextVisibleCount(5, 5, 12)).toBe(10);
    expect(getNextVisibleCount(10, 5, 12)).toBe(12);
    expect(getNextVisibleCount(12, 5, 12)).toBe(12);
  });

  it("負の値や0以下のstepが渡されても安全にクランプする", () => {
    expect(getNextVisibleCount(-3, 5, 10)).toBe(5);
    expect(getNextVisibleCount(2, 0, 10)).toBe(3);
    expect(getNextVisibleCount(5, 5, -1)).toBe(0);
  });
});

describe("getLoadMoreState", () => {
  const items = ["a", "b", "c", "d", "e", "f", "g"];

  it("指定件数でスライスし、残り件数とhasMoreを正しく計算する", () => {
    const state = getLoadMoreState(items, 5);
    expect(state).toEqual({
      visibleItems: ["a", "b", "c", "d", "e"],
      visibleCount: 5,
      totalCount: 7,
      remainingCount: 2,
      hasMore: true,
    });
  });

  it("全件表示済みの場合はremainingCount=0, hasMore=falseになる", () => {
    const state = getLoadMoreState(items, 10);
    expect(state).toEqual({
      visibleItems: items,
      visibleCount: 7,
      totalCount: 7,
      remainingCount: 0,
      hasMore: false,
    });
  });

  it("空配列や0以下の表示件数でも安全に動作する", () => {
    expect(getLoadMoreState([], 5)).toEqual({
      visibleItems: [],
      visibleCount: 0,
      totalCount: 0,
      remainingCount: 0,
      hasMore: false,
    });
    expect(getLoadMoreState(items, -2)).toEqual({
      visibleItems: [],
      visibleCount: 0,
      totalCount: 7,
      remainingCount: 7,
      hasMore: true,
    });
  });
});
