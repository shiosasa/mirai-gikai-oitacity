import type { CollectionRun } from "../types";

type ExistingBill = {
  billNumber: string;
  name: string;
  summary: string;
};

export function matchPeriodBills(
  run: CollectionRun,
  existing: ExistingBill[]
): { run: CollectionRun; skipped: number } {
  const matched = run.bills.flatMap((bill) => {
    const candidates = existing.filter(
      (item) => item.billNumber === bill.billNumber && item.name === bill.title
    );
    const duplicates = run.bills.filter(
      (item) => item.billNumber === bill.billNumber && item.title === bill.title
    );
    if (candidates.length !== 1 || duplicates.length !== 1) return [];
    return [{ ...bill, summary: candidates[0].summary }];
  });
  const matchedTitles = new Set(matched.map((bill) => bill.title));
  return {
    run: {
      ...run,
      bills: matched,
      factionStances: run.factionStances.filter((stance) =>
        matchedTitles.has(stance.billTitle)
      ),
    },
    skipped: run.bills.length - matched.length,
  };
}
