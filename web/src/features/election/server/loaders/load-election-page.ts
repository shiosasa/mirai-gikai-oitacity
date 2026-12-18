import "server-only";

import {
  DEFAULT_ELECTION_SLUG,
  isElectionPubliclyVisible,
  shouldShowElectionTopBanner,
} from "@mirai-gikai/shared/election/mayor-election";
import {
  getPublicElectionCandidates,
  getPublicElectionSettings,
} from "../repositories/election-repository";

export async function loadPublicElectionPage(
  slug: string = DEFAULT_ELECTION_SLUG
) {
  const settings = await getPublicElectionSettings(slug);
  if (!isElectionPubliclyVisible(settings)) {
    return {
      settings,
      isVisible: false as const,
      candidates: [],
    };
  }

  const candidates = await getPublicElectionCandidates(slug);
  return {
    settings,
    isVisible: true as const,
    candidates,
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
