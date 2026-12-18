import "server-only";

import {
  type CandidateStatus,
  DEFAULT_ELECTION_SLUG,
  type ElectionCandidateRecord,
  type ElectionSettingsRecord,
  normalizeIssueAnswers,
  sanitizeHttpUrl,
  sortCandidatesByKana,
} from "@mirai-gikai/shared/election/mayor-election";
import { createAdminClient } from "@mirai-gikai/supabase";
import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";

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
    updatedAt: row.updated_at,
  };
}

function mapCandidateRow(row: {
  id: string;
  election_slug: string;
  name: string;
  kana: string;
  age: number | null;
  status: string;
  party_support: string;
  profile_summary: string;
  policy_tags: string[];
  issue_answers: unknown;
  avatar_url: string | null;
  official_url: string | null;
  sns_url: string | null;
  source_note: string;
  is_published: boolean;
  updated_at: string;
}): ElectionCandidateRecord {
  return {
    id: row.id,
    electionSlug: row.election_slug,
    name: row.name,
    kana: row.kana,
    age: row.age,
    status: row.status as CandidateStatus,
    partySupport: row.party_support,
    profileSummary: row.profile_summary,
    policyTags: row.policy_tags ?? [],
    issueAnswers: normalizeIssueAnswers(row.issue_answers),
    avatarUrl: sanitizeHttpUrl(row.avatar_url),
    officialUrl: sanitizeHttpUrl(row.official_url),
    snsUrl: sanitizeHttpUrl(row.sns_url),
    sourceNote: row.source_note,
    isPublished: row.is_published,
    updatedAt: row.updated_at,
  };
}

async function queryElectionSettings(
  slug: string
): Promise<ElectionSettingsRecord | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("election_settings")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch election settings:", error);
    return null;
  }
  return data ? mapSettingsRow(data) : null;
}

async function queryPublishedCandidates(
  slug: string
): Promise<ElectionCandidateRecord[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("election_candidates")
    .select("*")
    .eq("election_slug", slug)
    .eq("is_published", true)
    .order("kana", { ascending: true });

  if (error) {
    console.error("Failed to fetch election candidates:", error);
    return [];
  }
  return sortCandidatesByKana((data ?? []).map(mapCandidateRow));
}

export const getPublicElectionSettings = unstable_cache(
  async (slug: string = DEFAULT_ELECTION_SLUG) => queryElectionSettings(slug),
  ["public-election-settings"],
  { tags: [CACHE_TAGS.ELECTION], revalidate: 3600 }
);

export const getPublicElectionCandidates = unstable_cache(
  async (slug: string = DEFAULT_ELECTION_SLUG) =>
    queryPublishedCandidates(slug),
  ["public-election-candidates"],
  { tags: [CACHE_TAGS.ELECTION], revalidate: 3600 }
);
