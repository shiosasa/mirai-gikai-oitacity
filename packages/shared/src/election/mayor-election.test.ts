import { describe, expect, it } from "vitest";
import {
  createEmptyIssueAnswers,
  formatElectionDateJa,
  isElectionPubliclyVisible,
  normalizeIssueAnswers,
  normalizePolicyTags,
  sanitizeHttpUrl,
  shouldShowElectionTopBanner,
  sortCandidatesByKana,
} from "./mayor-election";

describe("sortCandidatesByKana", () => {
  it("ふりがな五十音順で安定ソートする", () => {
    const input = [
      { kana: "のだ しんたろう", name: "野田 慎太郎" },
      { kana: "あべ ひろき", name: "阿部 洋樹" },
      { kana: "あだち しんや", name: "足立 信也" },
    ];
    const sorted = sortCandidatesByKana(input);
    expect(sorted.map((c) => c.name)).toEqual([
      "足立 信也",
      "阿部 洋樹",
      "野田 慎太郎",
    ]);
  });

  it("元の配列を変更しない", () => {
    const input = [
      { kana: "のだ", name: "野田" },
      { kana: "あだち", name: "足立" },
    ];
    const sorted = sortCandidatesByKana(input);
    expect(sorted).not.toBe(input);
    expect(input[0]?.name).toBe("野田");
  });
});

describe("normalizeIssueAnswers", () => {
  it("不正値や欠損フィールドでも4分野の空文字を補う", () => {
    expect(normalizeIssueAnswers(null)).toEqual(createEmptyIssueAnswers());
    expect(
      normalizeIssueAnswers({
        childcare_education: "  無償化拡充  ",
        unknown: "ignored",
      })
    ).toEqual({
      childcare_education: "無償化拡充",
      economy_industry: "",
      transport_machizukuri: "",
      admin_dx: "",
    });
  });
});

describe("normalizePolicyTags", () => {
  it("カンマ・読点・改行区切りをトリムし重複を除去する", () => {
    expect(normalizePolicyTags("子育て支援、 DX推進\n子育て支援, 交通網")).toEqual([
      "子育て支援",
      "DX推進",
      "交通網",
    ]);
  });
});

describe("sanitizeHttpUrl", () => {
  it("http/https のみを許可し、javascript: 等を拒否する", () => {
    expect(sanitizeHttpUrl("https://example.com/path")).toBe(
      "https://example.com/path"
    );
    expect(sanitizeHttpUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeHttpUrl("not a url")).toBeNull();
    expect(sanitizeHttpUrl("   ")).toBeNull();
  });
});

describe("formatElectionDateJa", () => {
  it("2027年4月の日程を曜日付きでフォーマットする", () => {
    expect(formatElectionDateJa("2027-04-18")).toBe("2027年4月18日（日）");
    expect(formatElectionDateJa("2027-04-25")).toBe("2027年4月25日（日）");
  });

  it("不正な日付文字列はそのまま返す", () => {
    expect(formatElectionDateJa("2027-02-30")).toBe("2027-02-30");
    expect(formatElectionDateJa("invalid")).toBe("invalid");
  });
});

describe("公開状態判定", () => {
  it("is_published が false のときはトップバナーも非表示にする", () => {
    expect(isElectionPubliclyVisible({ isPublished: false })).toBe(false);
    expect(
      shouldShowElectionTopBanner({ isPublished: false, showOnTop: true })
    ).toBe(false);
    expect(
      shouldShowElectionTopBanner({ isPublished: true, showOnTop: false })
    ).toBe(false);
    expect(
      shouldShowElectionTopBanner({ isPublished: true, showOnTop: true })
    ).toBe(true);
  });
});
