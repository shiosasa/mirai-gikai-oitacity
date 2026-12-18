import {
  CANDIDATE_STATUSES,
  DEFAULT_ELECTION_SLUG,
  ELECTION_ISSUE_FIELDS,
  type ElectionCandidateRecord,
  type ElectionSettingsRecord,
  normalizeIssueAnswers,
  normalizePolicyTags,
  sanitizeHttpUrl,
} from "@mirai-gikai/shared/election/mayor-election";
import { z } from "zod";

const dateStringSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "日付は YYYY-MM-DD 形式で入力してください");

const optionalHttpUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || sanitizeHttpUrl(val) !== null,
    "URLは http:// または https:// で始まる有効な形式で入力してください"
  )
  .transform((val) => sanitizeHttpUrl(val));

export const electionSettingsPayloadSchema = z
  .object({
    slug: z.string().trim().min(1).default(DEFAULT_ELECTION_SLUG),
    title: z.string().trim().min(1, "タイトルを入力してください").max(120),
    isPublished: z.boolean(),
    showOnTop: z.boolean(),
    noticeDate: dateStringSchema,
    earlyVotingStart: dateStringSchema,
    earlyVotingEnd: dateStringSchema,
    votingDate: dateStringSchema,
    policyNote: z.string().trim().max(4000),
  })
  .refine(
    (data) =>
      data.noticeDate <= data.earlyVotingStart &&
      data.earlyVotingStart <= data.earlyVotingEnd &&
      data.earlyVotingEnd < data.votingDate,
    {
      message:
        "日程は「告示日 <= 期日前投票開始 <= 期日前投票終了 < 投開票日」の順にしてください",
    }
  );

export type ElectionSettingsPayload = z.infer<
  typeof electionSettingsPayloadSchema
>;

export const electionCandidatePayloadSchema = z.object({
  id: z.string().uuid().optional(),
  electionSlug: z.string().trim().min(1).default(DEFAULT_ELECTION_SLUG),
  name: z.string().trim().min(1, "氏名を入力してください").max(80),
  kana: z.string().trim().min(1, "ふりがなを入力してください").max(120),
  age: z
    .union([z.number().int().min(0).max(120), z.null()])
    .optional()
    .transform((val) => (val === undefined ? null : val)),
  status: z.enum(CANDIDATE_STATUSES),
  partySupport: z.string().trim().max(120).default("未発表"),
  profileSummary: z.string().trim().max(1000).default(""),
  policyTags: z
    .union([z.string(), z.array(z.string())])
    .transform((val) => normalizePolicyTags(val)),
  issueAnswers: z.unknown().transform((val) => normalizeIssueAnswers(val)),
  avatarUrl: optionalHttpUrlSchema.nullable().default(null),
  officialUrl: optionalHttpUrlSchema.nullable().default(null),
  snsUrl: optionalHttpUrlSchema.nullable().default(null),
  sourceNote: z.string().trim().max(300).default(""),
  isPublished: z.boolean().default(false),
});

export type ElectionCandidatePayload = z.infer<
  typeof electionCandidatePayloadSchema
>;

export function createDefaultCandidateFormState(
  electionSlug: string = DEFAULT_ELECTION_SLUG
) {
  return {
    id: undefined as string | undefined,
    electionSlug,
    name: "",
    kana: "",
    age: "",
    status: "新人" as ElectionCandidateRecord["status"],
    partySupport: "無所属・推薦未発表",
    profileSummary: "",
    policyTagsText: "",
    issueAnswers: normalizeIssueAnswers(null),
    avatarUrl: "",
    officialUrl: "",
    snsUrl: "",
    sourceNote: "",
    isPublished: false,
  };
}

export function candidateToFormState(candidate: ElectionCandidateRecord) {
  return {
    id: candidate.id,
    electionSlug: candidate.electionSlug,
    name: candidate.name,
    kana: candidate.kana,
    age: candidate.age !== null ? String(candidate.age) : "",
    status: candidate.status,
    partySupport: candidate.partySupport,
    profileSummary: candidate.profileSummary,
    policyTagsText: candidate.policyTags.join("、"),
    issueAnswers: { ...candidate.issueAnswers },
    avatarUrl: candidate.avatarUrl ?? "",
    officialUrl: candidate.officialUrl ?? "",
    snsUrl: candidate.snsUrl ?? "",
    sourceNote: candidate.sourceNote,
    isPublished: candidate.isPublished,
  };
}

export function settingsToFormState(settings: ElectionSettingsRecord) {
  return {
    slug: settings.slug,
    title: settings.title,
    isPublished: settings.isPublished,
    showOnTop: settings.showOnTop,
    noticeDate: settings.noticeDate,
    earlyVotingStart: settings.earlyVotingStart,
    earlyVotingEnd: settings.earlyVotingEnd,
    votingDate: settings.votingDate,
    policyNote: settings.policyNote,
  };
}

export { ELECTION_ISSUE_FIELDS };
