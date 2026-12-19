import "server-only";

import {
  type ElectionCandidateRecord,
  type ElectionSettingsRecord,
  formatElectionDateJa,
} from "@mirai-gikai/shared/election/mayor-election";
import {
  ArrowLeft,
  Bot,
  CalendarDays,
  ChevronDown,
  ExternalLink,
  FileText,
  Info,
  Landmark,
  MessageSquareQuote,
  MessagesSquare,
  Scale,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/layouts/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ELECTION_CONSTANTS,
  ELECTION_SOCIAL_ICON_MAP,
} from "@/lib/electionConstants";

function formatUpdatedAt(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).format(date);
}

function CandidateAvatar({
  avatarUrl,
  name,
}: {
  avatarUrl: string | null;
  name: string;
}) {
  return (
    <div className="size-20 sm:size-24 shrink-0 aspect-square overflow-hidden rounded-xl border border-mirai-border bg-mirai-surface-light">
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={`${name}の似顔絵`}
          className="size-full object-cover"
        />
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-1 p-1.5 text-center text-mirai-text-muted">
          <UserRound className="size-7 stroke-1" aria-hidden="true" />
          <span className="text-[10px] font-medium leading-tight">
            似顔絵作成中
          </span>
        </div>
      )}
    </div>
  );
}

function CandidateCard({ candidate }: { candidate: ElectionCandidateRecord }) {
  const hasDirectContent =
    candidate.directHeadline.trim() !== "" ||
    ELECTION_CONSTANTS.directQuestionFields.some(
      (q) => candidate.directAnswers[q.key].trim() !== ""
    );

  return (
    <Card className="border-mirai-border bg-card shadow-none">
      <CardContent className="p-4 sm:p-5">
        <div className="grid gap-4 md:grid-cols-12 md:items-start">
          {/* 左：似顔絵・基本情報・SNS・出典メモ */}
          <div className="space-y-3 md:col-span-4 md:border-r md:border-mirai-border md:pr-4">
            <div className="flex items-start gap-3">
              <CandidateAvatar
                avatarUrl={candidate.avatarUrl}
                name={candidate.name}
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="outline" className="border-mirai-border">
                    {candidate.status}
                  </Badge>
                  {ELECTION_CONSTANTS.showDistrict && candidate.district && (
                    <Badge variant="secondary">{candidate.district}</Badge>
                  )}
                  {candidate.age !== null && (
                    <span className="text-xs text-mirai-text-secondary">
                      {candidate.age}歳
                    </span>
                  )}
                </div>
                <p className="text-xs text-mirai-text-muted">
                  {candidate.kana}
                </p>
                <h3 className="text-lg font-bold text-mirai-text">
                  {candidate.name}
                </h3>
                <p className="text-xs text-mirai-text-secondary">
                  {candidate.partySupport || "未発表"}
                </p>
              </div>
            </div>

            {candidate.socialLinks.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {candidate.socialLinks.map((link, idx) => {
                  const Icon = ELECTION_SOCIAL_ICON_MAP[link.type];
                  return (
                    <a
                      key={`${link.type}-${link.url}-${idx}`}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-mirai-border bg-mirai-surface px-2.5 py-1 text-[11px] font-medium text-mirai-text transition-colors hover:border-primary hover:text-primary"
                    >
                      <Icon className="size-3 shrink-0" aria-hidden="true" />
                      <span>{link.label || link.type}</span>
                      <ExternalLink
                        className="size-2.5 shrink-0"
                        aria-hidden="true"
                      />
                    </a>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-mirai-text-muted">
                公式HP・SNS：未掲載
              </p>
            )}

            <p className="text-[11px] text-mirai-text-muted">
              出典・確認日：{candidate.sourceNote || "確認中"}
            </p>
          </div>

          {/* 右：経歴・タグ・AI整理・本人回答 */}
          <div className="space-y-3 md:col-span-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-mirai-text-muted">
                  主な経歴
                </p>
                <p className="whitespace-pre-wrap text-xs leading-relaxed text-mirai-text-secondary">
                  {candidate.profileSummary || "確認中"}
                </p>
              </div>
              {candidate.policyTags.length > 0 && (
                <div className="flex shrink-0 flex-wrap gap-1.5 sm:max-w-xs sm:justify-end">
                  {candidate.policyTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-mirai-surface-tag px-2.5 py-0.5 text-xs text-mirai-text-secondary"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {/* AIが報道・会見を整理した情報 */}
              <div className="space-y-1.5 rounded-lg border border-mirai-border bg-mirai-surface p-3">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-mirai-text">
                  <Bot className="size-3.5 text-primary" aria-hidden="true" />
                  {candidate.isAiSummarized
                    ? "報道・会見をもとにAIで整理"
                    : "報道・会見ベースの情報"}
                </span>
                <p className="whitespace-pre-wrap text-xs leading-relaxed text-mirai-text-secondary">
                  {candidate.pressSummary || "報道・会見内容を確認中です。"}
                </p>
                {candidate.pressSources.length > 0 && (
                  <ul className="space-y-1 border-t border-mirai-border pt-1.5">
                    {candidate.pressSources.map((source, idx) => (
                      <li key={`${source.url}-${idx}`} className="text-[11px]">
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-primary hover:underline"
                        >
                          <span className="line-clamp-1">{source.title}</span>
                          {source.date && (
                            <span className="shrink-0 text-mirai-text-muted">
                              （{source.date}）
                            </span>
                          )}
                          <ExternalLink
                            className="size-3 shrink-0"
                            aria-hidden="true"
                          />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* 本人・事務所の回答情報 */}
              <div className="space-y-1.5 rounded-lg border border-oita-pink-accent bg-oita-pink-light/60 p-3">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-mirai-text">
                    <MessageSquareQuote
                      className="size-3.5 text-oita-pink"
                      aria-hidden="true"
                    />
                    本人・事務所の回答情報
                  </span>
                  <Badge
                    variant="outline"
                    className="border-oita-pink-accent bg-card text-[11px] text-mirai-text"
                  >
                    {candidate.contactStatus}
                  </Badge>
                </div>

                {hasDirectContent ? (
                  <div className="space-y-1.5 text-xs">
                    {candidate.directHeadline && (
                      <p className="font-semibold text-mirai-text">
                        注目政策：{candidate.directHeadline}
                      </p>
                    )}
                    {ELECTION_CONSTANTS.directQuestionFields.map((field) => {
                      const ans = candidate.directAnswers[field.key];
                      if (!ans) return null;
                      return (
                        <div key={field.key}>
                          <p className="font-semibold text-mirai-text-muted">
                            {field.label}
                          </p>
                          <p className="mt-0.5 whitespace-pre-wrap leading-relaxed text-mirai-text-secondary">
                            {ans}
                          </p>
                        </div>
                      );
                    })}
                    {candidate.answeredAt && (
                      <p className="text-[11px] text-mirai-text-muted">
                        回答日：{formatElectionDateJa(candidate.answeredAt)}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-mirai-text-secondary">
                    {candidate.contactStatus === "回答辞退"
                      ? "本人・事務所へのアンケートは回答辞退となっています。"
                      : "本人・事務所への直接取材・アンケート回答は確認中です。"}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function ElectionPreparingView() {
  return (
    <Container className="py-12 pt-28">
      <Card className="mx-auto max-w-2xl border-mirai-border bg-card shadow-none">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-2 text-mirai-text-muted">
            <Info className="size-5" aria-hidden="true" />
            <span className="text-xs font-semibold">公開準備中</span>
          </div>
          <CardTitle className="text-xl text-mirai-text">
            特設ページは現在準備中です
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 text-sm text-mirai-text-secondary">
          <p className="leading-relaxed">
            大分市長選挙に関する特設ページは、掲載情報の確認および中立性・公平性の確認を行っているため、現在公開準備中です。
          </p>
          <Button asChild variant="outline">
            <Link href="/">
              <ArrowLeft className="mr-2 size-4" />
              トップページへ戻る
            </Link>
          </Button>
        </CardContent>
      </Card>
    </Container>
  );
}

export function ElectionDetailView({
  settings,
  candidates,
}: {
  settings: ElectionSettingsRecord;
  candidates: ElectionCandidateRecord[];
}) {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 pt-28 sm:px-6 lg:px-8">
      {/* ヘッダー */}
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full border border-oita-pink-accent bg-oita-pink-light px-3 py-1 text-xs font-bold text-oita-pink">
            特設ページ
          </span>
          <span className="text-xs text-mirai-text-muted">
            最終更新日：{formatUpdatedAt(settings.updatedAt)}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-mirai-text sm:text-3xl">
          {settings.title}
        </h1>
        <p className="text-sm leading-relaxed text-mirai-text-secondary">
          大分市長選挙に関する日程および立候補予定者の事実情報を、ふりがな五十音順・同一規格で掲載しています。
        </p>
      </header>

      {/* 選挙スケジュール */}
      <section aria-labelledby="election-schedule-heading">
        <Card className="border-mirai-border bg-card shadow-none">
          <CardHeader className="pb-2 pt-4">
            <CardTitle
              id="election-schedule-heading"
              className="flex items-center gap-2 text-base text-mirai-text"
            >
              <CalendarDays
                className="size-4 text-primary"
                aria-hidden="true"
              />
              選挙スケジュール
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-4">
            <dl className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-mirai-border bg-mirai-surface p-3">
                <dt className="text-xs font-semibold text-mirai-text-muted">
                  告示日
                </dt>
                <dd className="mt-0.5 text-sm font-bold text-mirai-text sm:text-base">
                  {formatElectionDateJa(settings.noticeDate)}
                </dd>
              </div>
              <div className="rounded-lg border border-mirai-border bg-mirai-surface p-3">
                <dt className="text-xs font-semibold text-mirai-text-muted">
                  期日前投票期間
                </dt>
                <dd className="mt-0.5 text-sm font-bold text-mirai-text sm:text-base">
                  {formatElectionDateJa(settings.earlyVotingStart)} 〜{" "}
                  {formatElectionDateJa(settings.earlyVotingEnd)}
                </dd>
              </div>
              <div className="rounded-lg border border-mirai-border bg-mirai-surface p-3">
                <dt className="text-xs font-semibold text-mirai-text-muted">
                  投開票日
                </dt>
                <dd className="mt-0.5 text-sm font-bold text-mirai-text sm:text-base">
                  {formatElectionDateJa(settings.votingDate)}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </section>

      {/* 掲載基準ボックス（押したら開く折りたたみ） */}
      {settings.policyNote && (
        <section aria-labelledby="election-policy-heading">
          <details className="group rounded-xl border border-oita-pink-accent bg-oita-pink-light p-4 text-sm text-mirai-text-secondary">
            <summary
              id="election-policy-heading"
              className="flex cursor-pointer list-none items-center justify-between gap-2 font-bold leading-snug text-mirai-text"
            >
              <span className="flex items-center gap-2">
                <Scale
                  className="size-4 shrink-0 text-oita-pink"
                  aria-hidden="true"
                />
                <span>
                  掲載基準・中立性に関するルール
                  <span className="ml-2 text-xs font-semibold text-oita-pink">
                    （押したら見れるで！）
                  </span>
                </span>
              </span>
              <ChevronDown
                className="size-4 shrink-0 text-oita-pink transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <div className="mt-3 border-t border-oita-pink-accent pt-3">
              <p className="whitespace-pre-wrap text-xs leading-relaxed text-mirai-text-secondary sm:text-sm">
                {settings.policyNote}
              </p>
            </div>
          </details>
        </section>
      )}

      {/* 立候補予定者一覧（横長カード） */}
      <section
        aria-labelledby="election-candidates-heading"
        className="space-y-3"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="election-candidates-heading"
            className="text-xl font-bold text-mirai-text"
          >
            立候補予定者一覧
          </h2>
          <p className="text-xs text-mirai-text-muted">
            掲載順：ふりがな五十音順（全{candidates.length}名）
          </p>
        </div>

        {candidates.length === 0 ? (
          <Card className="border-mirai-border bg-card shadow-none">
            <CardContent className="py-10 text-center text-sm text-mirai-text-muted">
              現在公開中の立候補予定者情報はありません。
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {candidates.map((candidate) => (
              <CandidateCard key={candidate.id} candidate={candidate} />
            ))}
          </div>
        )}
      </section>

      {/* 争点別比較テーブル（全員均等幅） */}
      {candidates.length > 0 && (
        <section
          aria-labelledby="election-comparison-heading"
          className="space-y-3"
        >
          <div className="space-y-1">
            <h2
              id="election-comparison-heading"
              className="text-xl font-bold text-mirai-text"
            >
              争点別の比較（報道・会見ベース整理）
            </h2>
            <p className="text-xs text-mirai-text-muted">
              各立候補予定者の公表資料・報道に基づく整理です（未確認項目は「確認中」と表示しています）。
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-mirai-border bg-card">
            <table className="w-full min-w-[560px] table-fixed border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-mirai-border bg-mirai-surface">
                  <th
                    scope="col"
                    className="w-36 sm:w-44 p-4 font-bold text-mirai-text"
                  >
                    テーマ
                  </th>
                  {candidates.map((candidate) => (
                    <th
                      key={candidate.id}
                      scope="col"
                      className="border-l border-mirai-border p-4 font-bold text-mirai-text"
                    >
                      <div>{candidate.name}</div>
                      <div className="text-xs font-normal text-mirai-text-muted">
                        {candidate.status}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-mirai-border">
                {ELECTION_CONSTANTS.issueFields.map((field) => (
                  <tr key={field.key} className="align-top">
                    <th
                      scope="row"
                      className="bg-mirai-surface/60 p-4 font-semibold text-mirai-text"
                    >
                      {field.label}
                    </th>
                    {candidates.map((candidate) => {
                      const answer = candidate.issueAnswers[field.key];
                      return (
                        <td
                          key={candidate.id}
                          className="border-l border-mirai-border p-4 leading-relaxed text-mirai-text-secondary"
                        >
                          {answer ? (
                            <span className="whitespace-pre-wrap">
                              {answer}
                            </span>
                          ) : (
                            <span className="text-mirai-text-muted">
                              確認中
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 大分市議会との連携導線 */}
      <section aria-labelledby="election-council-links-heading">
        <Card className="border-mirai-border bg-card shadow-none">
          <CardHeader className="pb-3">
            <CardTitle
              id="election-council-links-heading"
              className="flex items-center gap-2 text-lg text-mirai-text"
            >
              <Landmark className="size-5 text-primary" aria-hidden="true" />
              大分市議会の審議内容をあわせて見る
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <Link
              href="/committees"
              className="flex items-start gap-3 rounded-lg border border-mirai-border p-4 transition-colors hover:border-primary"
            >
              <FileText
                className="mt-0.5 size-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
                <p className="font-bold text-mirai-text">本会議・委員会</p>
                <p className="mt-0.5 text-xs text-mirai-text-secondary">
                  大分市議会における本会議・各常任委員会の議事録要約を確認できます。
                </p>
              </div>
            </Link>
            <Link
              href="/general-questions"
              className="flex items-start gap-3 rounded-lg border border-mirai-border p-4 transition-colors hover:border-primary"
            >
              <MessagesSquare
                className="mt-0.5 size-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
                <p className="font-bold text-mirai-text">一般質問</p>
                <p className="mt-0.5 text-xs text-mirai-text-secondary">
                  市議会議員と市長・執行部との一問一答の質疑内容を確認できます。
                </p>
              </div>
            </Link>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
