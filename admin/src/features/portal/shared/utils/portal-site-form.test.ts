import { describe, expect, it } from "vitest";
import {
  buildPortalSiteId,
  isValidGitHubRepoUrl,
  normalizeOptionalText,
  validateManualSiteInput,
} from "./portal-site-form";

describe("isValidGitHubRepoUrl", () => {
  it("accepts standard github repo URLs", () => {
    expect(
      isValidGitHubRepoUrl("https://github.com/team-mirai/mirai-gikai")
    ).toBe(true);
    expect(
      isValidGitHubRepoUrl("https://github.com/shiosasa/mirai-gikai-template/")
    ).toBe(true);
  });

  it("rejects profile-only or non-github URLs", () => {
    expect(isValidGitHubRepoUrl("https://github.com/shiosasa")).toBe(false);
    expect(isValidGitHubRepoUrl("https://gitlab.com/owner/repo")).toBe(false);
    expect(isValidGitHubRepoUrl("not-a-url")).toBe(false);
    expect(isValidGitHubRepoUrl("")).toBe(false);
  });
});

describe("normalizeOptionalText", () => {
  it("returns null for empty or whitespace-only values", () => {
    expect(normalizeOptionalText("")).toBeNull();
    expect(normalizeOptionalText("   ")).toBeNull();
    expect(normalizeOptionalText(null)).toBeNull();
    expect(normalizeOptionalText(undefined)).toBeNull();
  });

  it("trims non-empty text", () => {
    expect(normalizeOptionalText("  紹介文です  ")).toBe("紹介文です");
  });
});

describe("buildPortalSiteId", () => {
  it("builds predictable prefixed id", () => {
    expect(buildPortalSiteId(1700000000000)).toBe("site-1700000000000");
  });
});

describe("validateManualSiteInput", () => {
  const valid = {
    siteName: "みらい議会＠テスト市",
    url: "https://example.vercel.app",
    municipality: "テスト市",
    githubUrl: "https://github.com/example/mirai-gikai-test",
  };

  it("passes valid input", () => {
    expect(validateManualSiteInput(valid)).toEqual({ ok: true });
  });

  it("fails when required fields are missing or invalid", () => {
    expect(validateManualSiteInput({ ...valid, siteName: "" }).ok).toBe(false);
    expect(validateManualSiteInput({ ...valid, url: "invalid" }).ok).toBe(
      false
    );
    expect(validateManualSiteInput({ ...valid, municipality: " " }).ok).toBe(
      false
    );
    expect(
      validateManualSiteInput({
        ...valid,
        githubUrl: "https://github.com/only-owner",
      }).ok
    ).toBe(false);
  });
});
