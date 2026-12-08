import { describe, expect, it } from "vitest";
import {
  computePortalSiteLinkUpdate,
  formatBrokenDaysLabel,
  getBrokenDaysCount,
  isReachableHttpStatus,
} from "./portal-link-check";

describe("isReachableHttpStatus", () => {
  it("2xx/3xxとWAF応答401/403/405/429は到達可能と判定する", () => {
    expect(isReachableHttpStatus(200)).toBe(true);
    expect(isReachableHttpStatus(302)).toBe(true);
    expect(isReachableHttpStatus(403)).toBe(true);
    expect(isReachableHttpStatus(429)).toBe(true);
    expect(isReachableHttpStatus(404)).toBe(false);
    expect(isReachableHttpStatus(500)).toBe(false);
  });
});

describe("getBrokenDaysCount / formatBrokenDaysLabel", () => {
  it("経過日数と表示ラベルを正しく計算する", () => {
    const start = "2026-12-01T00:00:00.000Z";
    expect(getBrokenDaysCount(null)).toBeNull();
    expect(
      getBrokenDaysCount(start, Date.parse("2026-12-01T12:00:00.000Z"))
    ).toBe(0);
    expect(
      formatBrokenDaysLabel(start, Date.parse("2026-12-01T12:00:00.000Z"))
    ).toBe("本日検知（1日目）");
    expect(
      getBrokenDaysCount(start, Date.parse("2026-12-06T00:00:00.000Z"))
    ).toBe(5);
    expect(
      formatBrokenDaysLabel(start, Date.parse("2026-12-06T00:00:00.000Z"))
    ).toBe("不通 5日経過");
  });
});

describe("computePortalSiteLinkUpdate", () => {
  it("初回NG時はbroken_sinceをnowIsoで設定し、継続NG時は初回日時を保持する", () => {
    const t0 = "2026-12-01T00:00:00.000Z";
    const t1 = "2026-12-03T00:00:00.000Z";

    const first = computePortalSiteLinkUpdate({
      prevBrokenSince: null,
      prevNotifiedAt: null,
      outcome: { ok: false, statusLabel: "HTTP 404" },
      nowIso: t0,
    });
    expect(first).toEqual({
      broken_since: t0,
      broken_notified_at: null,
      last_checked_at: t0,
      last_check_status: "HTTP 404",
    });

    const second = computePortalSiteLinkUpdate({
      prevBrokenSince: first.broken_since,
      prevNotifiedAt: null,
      outcome: { ok: false, statusLabel: "HTTP 404" },
      nowIso: t1,
    });
    expect(second).toEqual({
      broken_since: t0,
      broken_notified_at: null,
      last_checked_at: t1,
      last_check_status: "HTTP 404",
    });
  });

  it("復旧時はbroken_sinceとbroken_notified_atをリセットする", () => {
    const t2 = "2026-12-04T00:00:00.000Z";
    const recovered = computePortalSiteLinkUpdate({
      prevBrokenSince: "2026-12-01T00:00:00.000Z",
      prevNotifiedAt: "2026-12-03T00:00:00.000Z",
      outcome: { ok: true, statusLabel: "HTTP 200" },
      nowIso: t2,
    });
    expect(recovered).toEqual({
      broken_since: null,
      broken_notified_at: null,
      last_checked_at: t2,
      last_check_status: "HTTP 200",
    });
  });
});
