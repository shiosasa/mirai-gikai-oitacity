import { describe, expect, it } from "vitest";
import {
  electionCandidatePayloadSchema,
  electionSettingsPayloadSchema,
} from "./election-validation";

describe("electionSettingsPayloadSchema", () => {
  it("正常な選挙設定をパースできる", () => {
    const result = electionSettingsPayloadSchema.safeParse({
      slug: "oita-city-mayor-2027",
      title: "2027年 大分市長選挙",
      isPublished: false,
      showOnTop: false,
      noticeDate: "2027-04-18",
      earlyVotingStart: "2027-04-19",
      earlyVotingEnd: "2027-04-24",
      votingDate: "2027-04-25",
      policyNote: "中立・公平に掲載します。",
    });
    expect(result.success).toBe(true);
  });

  it("投開票日が期日前投票より前の場合はエラーになる", () => {
    const result = electionSettingsPayloadSchema.safeParse({
      slug: "oita-city-mayor-2027",
      title: "2027年 大分市長選挙",
      isPublished: true,
      showOnTop: true,
      noticeDate: "2027-04-18",
      earlyVotingStart: "2027-04-19",
      earlyVotingEnd: "2027-04-25",
      votingDate: "2027-04-24",
      policyNote: "",
    });
    expect(result.success).toBe(false);
  });
});

describe("electionCandidatePayloadSchema", () => {
  it("カンマ区切りタグ・URL・争点回答を正規化してパースする", () => {
    const result = electionCandidatePayloadSchema.safeParse({
      electionSlug: "oita-city-mayor-2027",
      name: "大分 太郎",
      kana: "おおいた たろう",
      age: 50,
      status: "新人",
      partySupport: "無所属",
      profileSummary: "経歴サンプル",
      policyTags: "子育て, 経済, 子育て",
      issueAnswers: { childcare_education: "給食費無償化" },
      avatarUrl: "",
      officialUrl: "https://example.com",
      snsUrl: "",
      sourceNote: "公式発表",
      isPublished: true,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.policyTags).toEqual(["子育て", "経済"]);
      expect(result.data.avatarUrl).toBeNull();
      expect(result.data.officialUrl).toBe("https://example.com/");
      expect(result.data.issueAnswers.economy_industry).toBe("");
    }
  });

  it("javascript: スキームのURLを拒否する", () => {
    const result = electionCandidatePayloadSchema.safeParse({
      electionSlug: "oita-city-mayor-2027",
      name: "大分 太郎",
      kana: "おおいた たろう",
      age: 50,
      status: "新人",
      partySupport: "無所属",
      profileSummary: "",
      policyTags: [],
      issueAnswers: {},
      avatarUrl: null,
      officialUrl: "javascript:alert(1)",
      snsUrl: null,
      sourceNote: "",
      isPublished: false,
    });
    expect(result.success).toBe(false);
  });
});
