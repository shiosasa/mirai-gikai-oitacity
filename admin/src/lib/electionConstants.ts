import {
  DEFAULT_ELECTION_SLUG,
  ELECTION_CONTACT_STATUSES,
  ELECTION_DIRECT_QUESTION_FIELDS,
  ELECTION_ISSUE_FIELDS,
  ELECTION_SOCIAL_TYPES,
  SHOW_ELECTION_DISTRICT,
} from "@mirai-gikai/shared/election/mayor-election";

/**
 * 大分県版（知事選・県議選）へ移植する際は、このファイルの定数を対象選挙向けに調整してください。
 */
export const ELECTION_CONSTANTS = {
  defaultSlug: DEFAULT_ELECTION_SLUG,
  showDistrict: SHOW_ELECTION_DISTRICT,
  issueFields: ELECTION_ISSUE_FIELDS,
  directQuestionFields: ELECTION_DIRECT_QUESTION_FIELDS,
  socialTypes: ELECTION_SOCIAL_TYPES,
  contactStatuses: ELECTION_CONTACT_STATUSES,
} as const;
