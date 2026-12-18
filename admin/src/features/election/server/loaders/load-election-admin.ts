import "server-only";

import { DEFAULT_ELECTION_SLUG } from "@mirai-gikai/shared/election/mayor-election";
import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import {
  fetchElectionCandidatesAdmin,
  fetchElectionSettingsAdmin,
} from "../repositories/election-repository";

export async function loadElectionAdmin(slug: string = DEFAULT_ELECTION_SLUG) {
  await requireAdmin();
  const [settings, candidates] = await Promise.all([
    fetchElectionSettingsAdmin(slug),
    fetchElectionCandidatesAdmin(slug),
  ]);
  return { settings, candidates };
}
