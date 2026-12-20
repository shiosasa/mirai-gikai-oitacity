import "server-only";

import {
  DEFAULT_ELECTION_SLUG,
  isElectionPubliclyVisible,
  shouldShowElectionTopBanner,
} from "@mirai-gikai/shared/election/mayor-election";
import { getElectionInterviewConfig } from "@/features/interview-config/server/loaders/get-interview-config";
import {
  getPublicElectionCandidateById,
  getPublicElectionCandidates,
  getPublicElectionSettings,
  getPublicElectionTopicVoices,
  getPublicTopBannerElections,
} from "../repositories/election-repository";

export async function loadPublicElectionPage(
  slug: string = DEFAULT_ELECTION_SLUG
) {
  const settings = await getPublicElectionSettings(slug);
  if (!settings || !isElectionPubliclyVisible(settings)) {
    return {
      settings,
      isVisible: false as const,
      candidates: [],
      hasInterview: false,
      voices: [],
    };
  }

  const [candidates, interviewConfig, voices] = await Promise.all([
    getPublicElectionCandidates(slug),
    getElectionInterviewConfig(settings.id),
    getPublicElectionTopicVoices(settings.id),
  ]);
  return {
    settings,
    isVisible: true as const,
    candidates,
    hasInterview: Boolean(interviewConfig),
    voices,
  };
}

export async function loadPublicCandidateDetailPage(
  slug: string,
  candidateId: string
) {
  const settings = await getPublicElectionSettings(slug);
  if (!settings || !isElectionPubliclyVisible(settings)) {
    return {
      settings,
      isVisible: false as const,
      candidate: null,
    };
  }

  const candidate = await getPublicElectionCandidateById(slug, candidateId);
  return {
    settings,
    isVisible: true as const,
    candidate,
  };
}

export async function loadElectionTopBanner(
  slug: string = DEFAULT_ELECTION_SLUG
) {
  const settings = await getPublicElectionSettings(slug);
  if (!settings || !shouldShowElectionTopBanner(settings)) {
    return null;
  }
  return settings;
}

export async function loadElectionTopBanners() {
  const elections = await getPublicTopBannerElections();
  return elections.filter((item) => shouldShowElectionTopBanner(item));
}
