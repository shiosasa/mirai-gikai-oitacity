import { describe, expect, it } from "vitest";
import { verifyPdfBillNumbers } from "./pdf-bill-numbers";

describe("PDFの議案番号照合", () => {
  it("全角・空白を正規化し、複数ページと重複番号を照合する", () => {
    expect(() =>
      verifyPdfBillNumbers(
        ["議第１号 請願第２号", "議第１号"],
        [
          { billNumber: "議案第1号" },
          { billNumber: "請願第2号" },
          { billNumber: "議第1号" },
        ]
      )
    ).not.toThrow();
  });

  it("欠落、余分、重複回数の違いを拒否する", () => {
    for (const bills of [
      [{ billNumber: "議第1号" }],
      [{ billNumber: "議第1号" }, { billNumber: "議第3号" }],
      [{ billNumber: "議第1号" }, { billNumber: "議第1号" }],
    ]) {
      expect(() => verifyPdfBillNumbers(["議第1号 議第2号"], bills)).toThrow(
        "一致しません"
      );
    }
  });

  it("番号を読み取れないPDFは成功扱いしない", () => {
    expect(() => verifyPdfBillNumbers(["画像のみ"], [])).toThrow(
      "読み取れません"
    );
  });
});
