import {
  DEFAULT_ELECTION_SLUG,
  ELECTION_CONTACT_STATUSES,
  ELECTION_DIRECT_QUESTION_FIELDS,
  ELECTION_ISSUE_FIELDS,
  ELECTION_SOCIAL_TYPES,
  type ElectionSocialType,
  SHOW_ELECTION_DISTRICT,
} from "@mirai-gikai/shared/election/mayor-election";
import {
  BookOpen,
  Camera,
  Globe,
  type LucideIcon,
  MessageCircle,
  Music2,
  Share2,
  Vote,
  Youtube,
} from "lucide-react";

/**
 * 大分県版（知事選・県議選）へ移植する際は、このファイルの定数を対象選挙向けに調整してください。
 */
export const ELECTION_CONSTANTS = {
  defaultSlug: DEFAULT_ELECTION_SLUG,
  showDistrict: SHOW_ELECTION_DISTRICT,
  /** 首長選など少人数では true、市議選・県議選など大人数では false に切り替え可能 */
  enableCandidateDetailPage: true,
  /** 首長選など少人数では true、大人数では false に切り替え可能 */
  enableComparisonTable: true,
  issueFields: ELECTION_ISSUE_FIELDS,
  directQuestionFields: ELECTION_DIRECT_QUESTION_FIELDS,
  socialTypes: ELECTION_SOCIAL_TYPES,
  contactStatuses: ELECTION_CONTACT_STATUSES,
} as const;

export const ELECTION_SOCIAL_ICON_MAP: Record<ElectionSocialType, LucideIcon> =
  {
    公式サイト: Globe,
    X: Share2,
    Instagram: Camera,
    YouTube: Youtube,
    Facebook: Share2,
    LINE公式: MessageCircle,
    TikTok: Music2,
    note: BookOpen,
    選挙ドットコム: Vote,
  };
