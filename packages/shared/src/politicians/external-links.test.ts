import { describe, expect, it } from "vitest";
import {
  isValidExternalLinkUrl,
  normalizePoliticianExternalLinks,
  parsePoliticianExternalLinks,
} from "./external-links";

describe("politician external links", () => {
  it("normalizes whitespace and drops completely blank rows", () => {
    expect(
      normalizePoliticianExternalLinks([
        { label: "  まる見え大分  ", url: "  https://marumie-oita.com/  " },
        { label: "   ", url: "" },
        { label: "活動ブログ", url: "" },
      ])
    ).toEqual([
      { label: "まる見え大分", url: "https://marumie-oita.com/" },
      { label: "活動ブログ", url: "" },
    ]);
  });

  it("parses valid external_links arrays and ignores malformed or unsafe entries", () => {
    expect(
      parsePoliticianExternalLinks([
        { label: " まる見え大分 ", url: " https://marumie-oita.com/ " },
        { label: "XSS", url: "javascript:alert(1)" },
        { label: "空URL", url: "" },
        { label: "", url: "https://example.com" },
        null,
        "invalid",
      ])
    ).toEqual([{ label: "まる見え大分", url: "https://marumie-oita.com/" }]);
  });

  it("returns empty array when raw value is not an array", () => {
    expect(parsePoliticianExternalLinks(null)).toEqual([]);
    expect(parsePoliticianExternalLinks(undefined)).toEqual([]);
    expect(parsePoliticianExternalLinks({})).toEqual([]);
  });

  it("validates http and https URLs", () => {
    expect(isValidExternalLinkUrl("https://marumie-oita.com/")).toBe(true);
    expect(isValidExternalLinkUrl("http://example.com/path?a=1#b")).toBe(true);
    expect(isValidExternalLinkUrl("javascript:alert(1)")).toBe(false);
    expect(isValidExternalLinkUrl("/relative")).toBe(false);
  });
});
