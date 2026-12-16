/**
 * GitHub リポジトリ URL 形式かどうかを判定する。
 * 例: https://github.com/owner/repo
 */
export function isValidGitHubRepoUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    if (
      parsed.hostname !== "github.com" &&
      parsed.hostname !== "www.github.com"
    ) {
      return false;
    }
    const segments = parsed.pathname.split("/").filter(Boolean);
    return segments.length >= 2;
  } catch {
    return false;
  }
}

/**
 * 任意テキストをトリムし、空文字なら null を返す。
 */
export function normalizeOptionalText(
  value: string | null | undefined
): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * 手動登録用のサイト ID を生成する。
 */
export function buildPortalSiteId(now = Date.now()): string {
  return `site-${now}`;
}

export interface ManualSiteValidationInput {
  siteName: string;
  url: string;
  municipality: string;
  githubUrl: string;
}

/**
 * 管理画面からの手動サイト登録入力を検証する。
 */
export function validateManualSiteInput(
  input: ManualSiteValidationInput
): { ok: true } | { ok: false; error: string } {
  if (!input.siteName.trim()) {
    return { ok: false, error: "サイト名は必須です" };
  }
  if (!input.url.trim()) {
    return { ok: false, error: "サイトURLは必須です" };
  }
  try {
    const siteUrl = new URL(input.url.trim());
    if (siteUrl.protocol !== "https:" && siteUrl.protocol !== "http:") {
      return {
        ok: false,
        error: "サイトURLは http/https 形式で入力してください",
      };
    }
  } catch {
    return { ok: false, error: "サイトURLの形式が正しくありません" };
  }
  if (!input.municipality.trim()) {
    return { ok: false, error: "対象自治体名は必須です" };
  }
  if (!isValidGitHubRepoUrl(input.githubUrl)) {
    return {
      ok: false,
      error:
        "フォーク元のGitHubリポジトリURL（https://github.com/owner/repo）を正しく入力してください",
    };
  }
  return { ok: true };
}
