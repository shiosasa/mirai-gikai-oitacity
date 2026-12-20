import "server-only";

import {
  type CandidateStatus,
  DEFAULT_ELECTION_SLUG,
  type ElectionCandidateRecord,
  type ElectionContactStatus,
  type ElectionSettingsRecord,
  mergeCandidateSocialLinks,
  normalizeDirectAnswers,
  normalizeElectionResult,
  normalizeIssueAnswers,
  normalizeIssueFields,
  normalizePressSources,
  normalizeSocialLinks,
  normalizeSourceCategory,
  sortCandidatesByKana,
} from "@mirai-gikai/shared/election/mayor-election";
import { createAdminClient } from "@mirai-gikai/supabase";
import type {
  ElectionCandidatePayload,
  ElectionSettingsPayload,
} from "../../shared/utils/election-validation";

function mapSettingsRow(row: {
  id: string;
  slug: string;
  title: string;
  is_published: boolean;
  show_on_top: boolean;
  notice_date: string;
  early_voting_start: string;
  early_voting_end: string;
  voting_date: string;
  policy_note: string;
  issue_fields: unknown;
  updated_at: string;
}): ElectionSettingsRecord {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    isPublished: row.is_published,
    showOnTop: row.show_on_top,
    noticeDate: row.notice_date,
    earlyVotingStart: row.early_voting_start,
    earlyVotingEnd: row.early_voting_end,
    votingDate: row.voting_date,
    policyNote: row.policy_note,
    issueFields: normalizeIssueFields(row.issue_fields),
    updatedAt: row.updated_at,
  };
}

function mapCandidateRow(row: {
  id: string;
  election_id: string | null;
  election_slug: string;
  district: string | null;
  name: string;
  kana: string;
  age: number | null;
  status: string;
  party_support: string;
  profile_summary: string;
  policy_tags: string[];
  avatar_url: string | null;
  social_links: unknown;
  source_category: string;
  gazette_url: string | null;
  gazette_published_at: string | null;
  press_summary: string;
  press_sources: unknown;
  is_ai_summarized: boolean;
  issue_answers: unknown;
  contact_status: string;
  direct_headline: string;
  direct_answers: unknown;
  answered_at: string | null;
  official_url: string | null;
  sns_url: string | null;
  source_note: string;
  election_result: string;
  vote_count: number | null;
  is_published: boolean;
  updated_at: string;
}): ElectionCandidateRecord {
  return {
    id: row.id,
    electionId: row.election_id,
    electionSlug: row.election_slug,
    district: row.district,
    name: row.name,
    kana: row.kana,
    age: row.age,
    status: row.status as CandidateStatus,
    partySupport: row.party_support,
    profileSummary: row.profile_summary,
    policyTags: row.policy_tags ?? [],
    avatarUrl: row.avatar_url,
    socialLinks: mergeCandidateSocialLinks(
      normalizeSocialLinks(row.social_links),
      row.official_url,
      row.sns_url
    ),
    sourceCategory: normalizeSourceCategory(row.source_category),
    gazetteUrl: row.gazette_url,
    gazettePublishedAt: row.gazette_published_at,
    pressSummary: row.press_summary ?? "",
    pressSources: normalizePressSources(row.press_sources),
    isAiSummarized: Boolean(row.is_ai_summarized),
    issueAnswers: normalizeIssueAnswers(row.issue_answers),
    contactStatus: (row.contact_status || "未依頼") as ElectionContactStatus,
    directHeadline: row.direct_headline ?? "",
    directAnswers: normalizeDirectAnswers(row.direct_answers),
    answeredAt: row.answered_at,
    officialUrl: row.official_url,
    snsUrl: row.sns_url,
    sourceNote: row.source_note,
    electionResult: normalizeElectionResult(row.election_result),
    voteCount: row.vote_count ?? null,
    isPublished: row.is_published,
    updatedAt: row.updated_at,
  };
}

export async function fetchAllElectionSettingsAdmin(): Promise<
  ElectionSettingsRecord[]
> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("election_settings")
    .select("*")
    .order("voting_date", { ascending: false });

  if (error) {
    throw new Error(`選挙一覧の取得に失敗しました: ${error.message}`);
  }
  return (data ?? []).map(mapSettingsRow);
}

export async function fetchElectionSettingsAdmin(
  slug: string = DEFAULT_ELECTION_SLUG
): Promise<ElectionSettingsRecord | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("election_settings")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(`選挙設定の取得に失敗しました: ${error.message}`);
  }
  return data ? mapSettingsRow(data) : null;
}

export async function fetchElectionCandidatesAdmin(
  slug: string = DEFAULT_ELECTION_SLUG
): Promise<ElectionCandidateRecord[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("election_candidates")
    .select("*")
    .eq("election_slug", slug)
    .order("kana", { ascending: true });

  if (error) {
    throw new Error(`立候補予定者の取得に失敗しました: ${error.message}`);
  }
  return sortCandidatesByKana((data ?? []).map(mapCandidateRow));
}

export async function upsertElectionSettings(
  payload: ElectionSettingsPayload
): Promise<ElectionSettingsRecord> {
  const supabase = createAdminClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("election_settings")
    .upsert(
      {
        slug: payload.slug,
        title: payload.title,
        is_published: payload.isPublished,
        show_on_top: payload.showOnTop,
        notice_date: payload.noticeDate,
        early_voting_start: payload.earlyVotingStart,
        early_voting_end: payload.earlyVotingEnd,
        voting_date: payload.votingDate,
        policy_note: payload.policyNote,
        issue_fields: payload.issueFields.map(({ key, label }) => ({
          key,
          label,
        })),
        updated_at: now,
      },
      { onConflict: "slug" }
    )
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`選挙設定の保存に失敗しました: ${error?.message ?? ""}`);
  }
  return mapSettingsRow(data);
}

export async function upsertElectionCandidate(
  payload: ElectionCandidatePayload
): Promise<ElectionCandidateRecord> {
  const supabase = createAdminClient();
  const now = new Date().toISOString();

  let resolvedElectionId = payload.electionId ?? null;
  if (!resolvedElectionId) {
    const { data: settingsRow } = await supabase
      .from("election_settings")
      .select("id")
      .eq("slug", payload.electionSlug)
      .maybeSingle();
    resolvedElectionId = settingsRow?.id ?? null;
  }

  const firstOfficial =
    payload.socialLinks.find((link) => link.type === "公式サイト")?.url ??
    payload.officialUrl ??
    null;
  const firstSns =
    payload.socialLinks.find((link) => link.type !== "公式サイト")?.url ??
    payload.snsUrl ??
    null;

  const record = {
    election_id: resolvedElectionId,
    election_slug: payload.electionSlug,
    district: payload.district,
    name: payload.name,
    kana: payload.kana,
    age: payload.age,
    status: payload.status,
    party_support: payload.partySupport,
    profile_summary: payload.profileSummary,
    policy_tags: payload.policyTags,
    avatar_url: payload.avatarUrl,
    social_links: payload.socialLinks,
    source_category: payload.sourceCategory,
    gazette_url: payload.gazetteUrl,
    gazette_published_at: payload.gazettePublishedAt,
    press_summary: payload.pressSummary,
    press_sources: payload.pressSources,
    is_ai_summarized: payload.isAiSummarized,
    issue_answers: payload.issueAnswers,
    contact_status: payload.contactStatus,
    direct_headline: payload.directHeadline,
    direct_answers: payload.directAnswers,
    answered_at: payload.answeredAt,
    official_url: firstOfficial,
    sns_url: firstSns,
    source_note: payload.sourceNote,
    election_result: payload.electionResult,
    vote_count: payload.voteCount,
    is_published: payload.isPublished,
    updated_at: now,
  };

  if (payload.id) {
    const { data, error } = await supabase
      .from("election_candidates")
      .update(record)
      .eq("id", payload.id)
      .select("*")
      .single();
    if (error || !data) {
      throw new Error(
        `立候補予定者の更新に失敗しました: ${error?.message ?? ""}`
      );
    }
    return mapCandidateRow(data);
  }

  const { data, error } = await supabase
    .from("election_candidates")
    .insert(record)
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(
      `立候補予定者の追加に失敗しました: ${error?.message ?? ""}`
    );
  }
  return mapCandidateRow(data);
}

export async function updateCandidatePublished(
  id: string,
  isPublished: boolean
): Promise<ElectionCandidateRecord> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("election_candidates")
    .update({
      is_published: isPublished,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`公開状態の更新に失敗しました: ${error?.message ?? ""}`);
  }
  return mapCandidateRow(data);
}

export async function deleteElectionCandidateById(id: string): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("election_candidates")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(`立候補予定者の削除に失敗しました: ${error.message}`);
  }
}
