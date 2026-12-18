export const DEFAULT_ELECTION_SLUG = "oita-city-mayor-2027" as const;

export const CANDIDATE_STATUSES = ["現職", "新人", "元職"] as const;
export type CandidateStatus = (typeof CANDIDATE_STATUSES)[number];

export const ELECTION_ISSUE_FIELDS = [
  { key: "childcare_education", label: "子育て・教育" },
  { key: "economy_industry", label: "経済・産業" },
  { key: "transport_machizukuri", label: "交通・まちづくり" },
  { key: "admin_dx", label: "行財政・DX" },
] as const;

export type ElectionIssueKey = (typeof ELECTION_ISSUE_FIELDS)[number]["key"];
export type ElectionIssueAnswers = Record<ElectionIssueKey, string>;

export interface ElectionSettingsRecord {
  id: string;
  slug: string;
  title: string;
  isPublished: boolean;
  showOnTop: boolean;
  noticeDate: string;
  earlyVotingStart: string;
  earlyVotingEnd: string;
  votingDate: string;
  policyNote: string;
  updatedAt: string;
}

export interface ElectionCandidateRecord {
  id: string;
  electionSlug: string;
  name: string;
  kana: string;
  age: number | null;
  status: CandidateStatus;
  partySupport: string;
  profileSummary: string;
  policyTags: string[];
  issueAnswers: ElectionIssueAnswers;
  avatarUrl: string | null;
  officialUrl: string | null;
  snsUrl: string | null;
  sourceNote: string;
  isPublished: boolean;
  updatedAt: string;
}

export function createEmptyIssueAnswers(): ElectionIssueAnswers {
  return {
    childcare_education: "",
    economy_industry: "",
    transport_machizukuri: "",
    admin_dx: "",
  };
}

/**
 * DBの jsonb 値から4分野の争点回答を安全に正規化する。
 */
export function normalizeIssueAnswers(value: unknown): ElectionIssueAnswers {
  const base = createEmptyIssueAnswers();
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return base;
  }
  const record = value as Record<string, unknown>;
  for (const field of ELECTION_ISSUE_FIELDS) {
    const raw = record[field.key];
    base[field.key] = typeof raw === "string" ? raw.trim() : "";
  }
  return base;
}

/**
 * 主な主張タグを改行・読点・カンマ区切りまたは配列から正規化する。
 */
export function normalizePolicyTags(
  input: string | readonly string[] | null | undefined
): string[] {
  if (!input) return [];
  const rawItems =
    typeof input === "string" ? input.split(/[\n,、，]+/g) : input;
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of rawItems) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    result.push(trimmed);
  }
  return result;
}

/**
 * 外部リンクとして安全な http / https URL のみを許可する。
 */
export function sanitizeHttpUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * 立候補予定者をふりがな五十音順で安定ソートする。
 */
export function sortCandidatesByKana<
  T extends { kana: string; name: string },
>(candidates: readonly T[]): T[] {
  return [...candidates].sort((a, b) => {
    const kanaOrder = a.kana.localeCompare(b.kana, "ja");
    if (kanaOrder !== 0) return kanaOrder;
    return a.name.localeCompare(b.name, "ja");
  });
}

const WEEKDAYS_JA = ["日", "月", "火", "水", "木", "金", "土"] as const;

/**
 * YYYY-MM-DD 形式の日付を「2027年4月18日（日）」形式に整形する。
 */
export function formatElectionDateJa(dateText: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateText.trim());
  if (!match) return dateText;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  if (
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    return dateText;
  }
  const weekday = WEEKDAYS_JA[utcDate.getUTCDay()];
  return `${year}年${month}月${day}日（${weekday}）`;
}

/**
 * 特設ページ自体が公開状態かどうか。
 */
export function isElectionPubliclyVisible(
  settings: Pick<ElectionSettingsRecord, "isPublished"> | null | undefined
): boolean {
  return Boolean(settings?.isPublished);
}

/**
 * トップページ導線を表示してよいか（特設ページ公開 AND トップ表示ON の両方が必要）。
 */
export function shouldShowElectionTopBanner(
  settings:
    | Pick<ElectionSettingsRecord, "isPublished" | "showOnTop">
    | null
    | undefined
): boolean {
  return Boolean(settings?.isPublished && settings?.showOnTop);
}
