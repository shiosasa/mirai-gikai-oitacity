import type { DraftBill } from "../types";

const BILL_NUMBER_PATTERN = /(?:請願|陳情|議|報|承)\s*第\s*\d+\s*号/g;

function normalizeBillNumber(value: string): string {
  return value
    .normalize("NFKC")
    .replace(/\s+/g, "")
    .replace(/^議案第/, "議第");
}

function countNumbers(numbers: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const number of numbers) {
    counts.set(number, (counts.get(number) ?? 0) + 1);
  }
  return counts;
}

export function verifyPdfBillNumbers(
  pages: string[],
  bills: Pick<DraftBill, "billNumber">[]
): void {
  const expected = pages
    .flatMap((page) => page.normalize("NFKC").match(BILL_NUMBER_PATTERN) ?? [])
    .map(normalizeBillNumber);
  if (expected.length === 0) {
    throw new Error(
      "PDFから議案番号を読み取れませんでした。資料を確認してください"
    );
  }
  const actual = bills.map((bill) =>
    bill.billNumber ? normalizeBillNumber(bill.billNumber) : ""
  );
  const expectedCounts = countNumbers(expected);
  const actualCounts = countNumbers(actual);
  if (
    expectedCounts.size !== actualCounts.size ||
    [...expectedCounts].some(
      ([number, count]) => actualCounts.get(number) !== count
    )
  ) {
    throw new Error(
      "PDFの議案番号とAIの収集結果が一致しません。資料を確認してください"
    );
  }
}
