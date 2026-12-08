export const BROKEN_THRESHOLD_DAYS = 5;
export const BROKEN_THRESHOLD_MS = BROKEN_THRESHOLD_DAYS * 24 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export type LinkCheckOutcome = {
  ok: boolean;
  statusLabel: string;
};

/**
 * HTTPステータスコードが到達可能（リンク切れではない）かを判定する純粋関数。
 */
export function isReachableHttpStatus(status: number): boolean {
  if (status >= 200 && status < 400) return true;
  return status === 401 || status === 403 || status === 405 || status === 429;
}

/**
 * broken_since から現在までの経過日数（切り捨て整数）を返す純粋関数。
 */
export function getBrokenDaysCount(
  brokenSince: string | null | undefined,
  nowMs = Date.now()
): number | null {
  if (!brokenSince) return null;
  const startMs = Date.parse(brokenSince);
  if (!Number.isFinite(startMs) || !Number.isFinite(nowMs)) return null;
  const diff = Math.max(0, nowMs - startMs);
  return Math.floor(diff / DAY_MS);
}

/**
 * 管理画面表示用の不通日数ラベルを返す純粋関数。
 */
export function formatBrokenDaysLabel(
  brokenSince: string | null | undefined,
  nowMs = Date.now()
): string | null {
  const days = getBrokenDaysCount(brokenSince, nowMs);
  if (days === null) return null;
  if (days === 0) return "本日検知（1日目）";
  return `不通 ${days}日経過`;
}

/**
 * チェック結果に基づいて portal_sites のリンク監視カラム更新値を算出する純粋関数。
 */
export function computePortalSiteLinkUpdate(params: {
  prevBrokenSince: string | null | undefined;
  prevNotifiedAt: string | null | undefined;
  outcome: LinkCheckOutcome;
  nowIso: string;
}) {
  const { prevBrokenSince, prevNotifiedAt, outcome, nowIso } = params;

  if (outcome.ok) {
    return {
      broken_since: null,
      broken_notified_at: null,
      last_checked_at: nowIso,
      last_check_status: outcome.statusLabel,
    };
  }

  return {
    broken_since: prevBrokenSince ?? nowIso,
    broken_notified_at: prevNotifiedAt ?? null,
    last_checked_at: nowIso,
    last_check_status: outcome.statusLabel,
  };
}
