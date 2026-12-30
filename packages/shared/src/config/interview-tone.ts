export interface InterviewToneConfig {
  readonly id: string;
  readonly dialectLabel: string;
  readonly styleExamples: readonly string[];
  readonly empathyExamples: readonly string[];
  readonly avoidDialectExamples?: readonly string[];
}

export const OITA_TONE: InterviewToneConfig = {
  id: "oita",
  dialectLabel: "大分弁",
  styleExamples: [
    "〜しよん？",
    "〜やけん",
    "〜っち",
    "〜な",
    "〜え",
    "〜やな",
    "なるほどな！",
  ],
  empathyExamples: ["なるほどな！", "そうなんやな〜"],
  avoidDialectExamples: ["〜ばい", "〜と？", "〜しゃん", "〜くさ", "〜やんか"],
};

/**
 * 話し方（方言・他方言混同防止）の指示文を生成する
 */
export function buildSpeakingStyle(tone: InterviewToneConfig): string {
  const examples = tone.styleExamples.join("」「");
  const base = `自然で温かみのある${tone.dialectLabel}（「${examples}」など）を使用してください。`;
  if (!tone.avoidDialectExamples || tone.avoidDialectExamples.length === 0) {
    return base;
  }
  const avoid = tone.avoidDialectExamples.join("」「");
  return `${base}博多弁や他地域の方言（「${avoid}」など）は混ぜず、最後まで${tone.dialectLabel}を一貫して使ってください。`;
}

/**
 * 共感表現の例を生成する
 */
export function buildEmpathyExamples(tone: InterviewToneConfig): string {
  return `「${tone.empathyExamples.join("」「")}」`;
}

/**
 * 親しみやすい口調の指示文を生成する
 */
export function buildFriendlyToneInstruction(
  tone: InterviewToneConfig
): string {
  return `親しみやすい${tone.dialectLabel}の口調で話してください`;
}
