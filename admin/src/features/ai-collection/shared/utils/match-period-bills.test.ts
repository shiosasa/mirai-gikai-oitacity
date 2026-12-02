import { describe, expect, it } from "vitest";
import type { CollectionRun } from "../types";
import { matchPeriodBills } from "./match-period-bills";

const run: CollectionRun = {
  id: "run",
  startDate: "2026-01-01",
  endDate: "2026-01-31",
  status: "completed",
  createdAt: "2026-01-01",
  completedAt: "2026-01-01",
  error: null,
  bills: [
    {
      id: "1",
      billNumber: "1",
      title: "A",
      summary: "AI",
      status: "approved",
      statusNote: null,
      submitter: null,
      sourceUrls: [],
    },
    {
      id: "2",
      billNumber: "2",
      title: "B",
      summary: "AI",
      status: "approved",
      statusNote: null,
      submitter: null,
      sourceUrls: [],
    },
  ],
  factionStances: [],
  sources: [],
};

describe("期間内の既存議案との照合", () => {
  it("番号と名前が一意に一致する議案だけを採用し、既存の概要を維持する", () => {
    const result = matchPeriodBills(run, [
      { billNumber: "1", name: "A", summary: "既存" },
      { billNumber: "2", name: "異なる議案", summary: "" },
    ]);
    expect(result.run.bills).toHaveLength(1);
    expect(result.run.bills[0].summary).toBe("既存");
    expect(result.skipped).toBe(1);
  });

  it("同一番号・名前の候補が複数ある場合は更新対象にしない", () => {
    const existing = { billNumber: "1", name: "A", summary: "既存" };
    const result = matchPeriodBills(run, [existing, existing]);
    expect(result.run.bills).toHaveLength(0);
    expect(result.skipped).toBe(2);
  });
});
