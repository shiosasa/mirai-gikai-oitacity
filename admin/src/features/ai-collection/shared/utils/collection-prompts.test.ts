import { describe, expect, it } from "vitest";

import { buildPrompt } from "./build-prompt";
import { buildStatusCheckPrompt } from "./build-status-check-prompt";

describe("大分市のAI情報収集プロンプト", () => {
  const prompts = [
    buildPrompt("2026-01-01", "2026-01-31", "C:\\Temp\\result.json"),
    buildStatusCheckPrompt([], "C:\\Temp\\result.json"),
  ];

  it.each(prompts)("大分市の公式資料を案内し、賛否を推測しない", (prompt) => {
    expect(prompt).toContain(
      "https://www.city.oita.oita.jp/shigikai/honkaigi/yotegian/index.html"
    );
    expect(prompt).toContain(
      "https://www.city.oita.oita.jp/shigikai/kaiginokekka/giketsu/index.html"
    );
    expect(prompt).toContain("推測せず、収集しない");
    expect(prompt).not.toContain("福岡県");
  });
});
