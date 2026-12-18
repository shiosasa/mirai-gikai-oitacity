import "server-only";

import {
  DEFAULT_ELECTION_SLUG,
  formatElectionDateJa,
} from "@mirai-gikai/shared/election/mayor-election";
import { ArrowRight, Vote } from "lucide-react";
import Link from "next/link";
import { loadElectionTopBanner } from "../loaders/load-election-page";

export async function ElectionTopBanner() {
  const settings = await loadElectionTopBanner(DEFAULT_ELECTION_SLUG);
  if (!settings) return null;

  return (
    <Link
      href={`/elections/${settings.slug}`}
      className="flex items-center justify-between gap-4 rounded-lg border border-oita-pink-accent bg-oita-pink-light px-5 py-4 transition-colors hover:border-primary"
    >
      <div className="flex items-start gap-3">
        <Vote className="mt-0.5 size-6 shrink-0 text-primary" />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-oita-pink-accent bg-card px-2.5 py-0.5 text-[11px] font-bold text-oita-pink">
              特設ページ
            </span>
            <p className="font-bold text-mirai-text">{settings.title}</p>
          </div>
          <p className="mt-1 text-sm text-mirai-text-secondary">
            告示日：{formatElectionDateJa(settings.noticeDate)} ／ 投開票日：
            {formatElectionDateJa(settings.votingDate)}
          </p>
        </div>
      </div>
      <ArrowRight className="size-5 shrink-0 text-mirai-text-muted" />
    </Link>
  );
}
