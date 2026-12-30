import { describe, expect, it } from "vitest";
import {
  buildEmpathyExamples,
  buildFriendlyToneInstruction,
  buildSpeakingStyle,
  type InterviewToneConfig,
  OITA_TONE,
} from "./interview-tone";

describe("interview-tone", () => {
  it("OITA_TONE に大分弁の例と混同防止の方言例が定義されている", () => {
    expect(OITA_TONE.dialectLabel).toBe("大分弁");
    expect(OITA_TONE.styleExamples).toContain("〜やけん");
    expect(OITA_TONE.avoidDialectExamples).toEqual([
      "〜ばい",
      "〜と？",
      "〜しゃん",
      "〜くさ",
      "〜やんか",
    ]);
  });

  it("buildSpeakingStyle は大分弁の例と他方言禁止を含む", () => {
    const style = buildSpeakingStyle(OITA_TONE);
    expect(style).toContain("大分弁");
    expect(style).toContain("〜やけん");
    expect(style).toContain("〜ばい");
    expect(style).toContain("〜と？");
    expect(style).toContain("博多弁や他地域の方言");
    expect(style).toContain("一貫して使ってください");
  });

  it("avoidDialectExamples が未設定の場合は基本の話し方のみを返す", () => {
    const plainTone: InterviewToneConfig = {
      id: "standard",
      dialectLabel: "標準語",
      styleExamples: ["〜ですね"],
      empathyExamples: ["なるほどですね"],
    };
    const style = buildSpeakingStyle(plainTone);
    expect(style).toContain("標準語");
    expect(style).not.toContain("博多弁");
  });

  it("buildEmpathyExamples と buildFriendlyToneInstruction が期待通り生成される", () => {
    expect(buildEmpathyExamples(OITA_TONE)).toBe(
      "「なるほどな！」「そうなんやな〜」"
    );
    expect(buildFriendlyToneInstruction(OITA_TONE)).toBe(
      "親しみやすい大分弁の口調で話してください"
    );
  });
});
