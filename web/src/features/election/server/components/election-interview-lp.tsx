import { Undo2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { InterviewActionButtons } from "@/features/interview-config/client/components/interview-action-buttons";
import type { InterviewConfig } from "@/features/interview-config/server/loaders/get-interview-config";
import { formatEstimatedDuration } from "@/features/interview-config/shared/utils/format-estimated-duration";
import {
  getElectionDetailLink,
  getElectionInterviewChatLink,
  getElectionInterviewDisclosureLink,
} from "@/features/interview-config/shared/utils/interview-links";
import { InterviewStatusBadge } from "@/features/interview-session/client/components/interview-status-badge";
import type { LatestInterviewSession } from "@/features/interview-session/server/loaders/get-latest-interview-session";

interface ElectionInterviewLPProps {
  election: {
    slug: string;
    title: string;
  };
  interviewConfig: InterviewConfig;
  sessionInfo: LatestInterviewSession | null;
}

const ELECTION_INTERVIEW_FEATURES = [
  {
    iconSrc: "/icons/interview-ear.svg",
    iconSize: { w: 21, h: 29 },
    text: "投票に行く人・行かない人、有権者以外の方の声も\nAIが中立にお聞きします",
  },
  {
    iconSrc: "/icons/interview-messages.svg",
    iconSize: { w: 33, h: 26 },
    text: "ご意見は匿名で集計し、\n特設ページの「みんなの生の声」として公開されます",
  },
];

export function ElectionInterviewLP({
  election,
  interviewConfig,
  sessionInfo,
}: ElectionInterviewLPProps) {
  const detailLink = getElectionDetailLink(election.slug);
  const chatHref = getElectionInterviewChatLink(election.slug);
  const disclosureHref = getElectionInterviewDisclosureLink(election.slug);
  const durationLabel = formatEstimatedDuration(
    interviewConfig.estimated_duration
  );

  return (
    <div className="min-h-screen bg-background pb-16 pt-8">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-8 px-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="mb-2 inline-flex items-center justify-center rounded-2xl bg-primary px-6 py-2">
            <span className="text-[15px] font-medium leading-tight text-white">
              ちょっと話してみらん？
            </span>
          </div>
          <h1 className="text-2xl font-bold leading-[1.5]">
            選挙・市政についての匿名AIインタビュー
          </h1>
          <Link href={detailLink}>
            <div className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-white px-4 py-2 transition-opacity hover:bg-gray-50">
              <span className="text-[15px] font-bold leading-[1.87] text-black">
                {election.title}
              </span>
            </div>
          </Link>
          {sessionInfo && <InterviewStatusBadge status={sessionInfo.status} />}
        </div>

        <div className="flex w-full max-w-[360px] flex-col gap-4 pl-2">
          {ELECTION_INTERVIEW_FEATURES.map((feature) => (
            <div key={feature.text} className="flex items-center gap-4">
              <div className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-[30px] bg-white">
                <Image
                  src={feature.iconSrc}
                  alt=""
                  width={feature.iconSize.w}
                  height={feature.iconSize.h}
                />
              </div>
              <span className="whitespace-pre-line text-[15px] font-medium leading-[1.73] text-black">
                {feature.text}
              </span>
            </div>
          ))}
        </div>

        <div className="flex w-full max-w-[370px] flex-col gap-3">
          <InterviewActionButtons
            chatHref={chatHref}
            interviewConfigId={interviewConfig.id}
            sessionInfo={sessionInfo}
          />
        </div>

        <div className="w-full space-y-4 rounded-xl border border-mirai-border bg-white p-5 text-sm leading-relaxed text-mirai-text-secondary">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-mirai-text">
              インタビューについて
            </h2>
            {durationLabel && (
              <span className="rounded-full bg-mirai-surface px-3 py-0.5 text-xs font-medium text-mirai-text">
                所要時間：{durationLabel}
              </span>
            )}
          </div>
          <p>
            特定の候補者や政党を推奨・評価するものではありません。投票に行く・行かない理由や、これからの大分市にどんな街になってほしいかを、有権者の方だけでなく市外の方・若い世代からも広くお聞きします。
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-mirai-border pt-3">
            <Link
              href={disclosureHref}
              className="text-xs font-semibold text-oita-pink hover:underline"
            >
              AIインタビューに関する情報開示を見る →
            </Link>
            <Button asChild variant="outline" size="sm">
              <Link href={detailLink}>
                <Undo2 className="mr-1.5 size-4" />
                特設ページへ戻る
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
