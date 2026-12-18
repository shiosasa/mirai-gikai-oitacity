import "server-only";

import {
  ELECTION_ISSUE_FIELDS,
  type ElectionCandidateRecord,
  type ElectionSettingsRecord,
  formatElectionDateJa,
} from "@mirai-gikai/shared/election/mayor-election";
import {
  ArrowLeft,
  CalendarDays,
  ExternalLink,
  FileText,
  Info,
  Landmark,
  MessagesSquare,
  Scale,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/layouts/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
    <div className="aspect-square w-full overflow-hidden rounded-xl border border-mirai-border bg-mirai-surface-light">
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={`${name}の似顔絵`}
          className="size-full object-cover"
        />
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-2 p-4 text-center text-mirai-text-muted">
          <UserRound className="size-12 stroke-1" aria-hidden="true" />
          <span className="text-xs font-medium">似顔絵作成中</span>
        </div>
      )}
    </div>
  );
}

function CandidateCard({ candidate }: { candidate: ElectionCandidateRecord }) {
  return (
    <Card className="flex h-full flex-col border-mirai-border bg-card shadow-none">
      <CardHeader className="space-y-4 pb-3">
        <CandidateAvatar
          avatarUrl={candidate.avatarUrl}
          name={candidate.name}
        />
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="border-mirai-border">
              {candidate.status}
            </Badge>
            {candidate.age !== null && (
              <span className="text-xs text-mirai-text-secondary">
                {candidate.age}歳
              </span>
            )}
          </div>
          <p className="text-xs text-mirai-text-muted">{candidate.kana}</p>
          <h3 className="text-xl font-bold text-mirai-text">
            {candidate.name}
          </h3>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-4 text-sm">
        <div className="space-y-3">
          <div>
            <p className="text-xs font-semibold text-mirai-text-muted">
              政党推薦・支持状況
            </p>
            <p className="mt-0.5 text-mirai-text">
              {candidate.partySupport || "未発表"}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-mirai-text-muted">
              主な経歴
            </p>
            <p className="mt-0.5 whitespace-pre-wrap leading-relaxed text-mirai-text-secondary">
              {candidate.profileSummary || "確認中"}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-mirai-text-muted">
              主な主張キーワード
            </p>
            {candidate.policyTags.length > 0 ? (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {candidate.policyTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-mirai-surface-tag px-2.5 py-0.5 text-xs text-mirai-text-secondary"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-0.5 text-mirai-text-muted">確認中</p>
            )}
          </div>
        </div>

        <div className="space-y-2 border-t border-mirai-border pt-3">
          <div className="flex flex-wrap gap-3 text-xs">
            {candidate.officialUrl ? (
              <a
                href={candidate.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
              >
                公式サイト
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            ) : (
              <span className="text-mirai-text-muted">公式サイト：未掲載</span>
            )}
            {candidate.snsUrl ? (
              <a
                href={candidate.snsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
              >
                SNS
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            ) : (
              <span className="text-mirai-text-muted">SNS：未掲載</span>
            )}
          </div>
          <p className="text-xs text-mirai-text-muted">
            出典・確認日：{candidate.sourceNote || "確認中"}
          </p>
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
    <Container className="space-y-8 py-8 pt-28">
      {/* ヘッダー */}
      <header className="space-y-3">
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
          <CardHeader className="pb-3">
            <CardTitle
              id="election-schedule-heading"
              className="flex items-center gap-2 text-lg text-mirai-text"
            >
              <CalendarDays
                className="size-5 text-primary"
                aria-hidden="true"
              />
              選挙スケジュール
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-mirai-border bg-mirai-surface p-4">
                <dt className="text-xs font-semibold text-mirai-text-muted">
                  告示日
                </dt>
                <dd className="mt-1 text-base font-bold text-mirai-text">
                  {formatElectionDateJa(settings.noticeDate)}
                </dd>
              </div>
              <div className="rounded-lg border border-mirai-border bg-mirai-surface p-4">
                <dt className="text-xs font-semibold text-mirai-text-muted">
                  期日前投票期間
                </dt>
                <dd className="mt-1 text-base font-bold text-mirai-text">
                  {formatElectionDateJa(settings.earlyVotingStart)} 〜{" "}
                  {formatElectionDateJa(settings.earlyVotingEnd)}
                </dd>
              </div>
              <div className="rounded-lg border border-mirai-border bg-mirai-surface p-4">
                <dt className="text-xs font-semibold text-mirai-text-muted">
                  投開票日
                </dt>
                <dd className="mt-1 text-base font-bold text-mirai-text">
                  {formatElectionDateJa(settings.votingDate)}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </section>

      {/* 掲載基準ボックス */}
      {settings.policyNote && (
        <section aria-labelledby="election-policy-heading">
          <Card className="border-mirai-border bg-mirai-surface-warm shadow-none">
            <CardHeader className="pb-2">
              <CardTitle
                id="election-policy-heading"
                className="flex items-center gap-2 text-base text-mirai-text"
              >
                <Scale className="size-4 text-primary" aria-hidden="true" />
                掲載基準・中立性に関するルール
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-mirai-text-secondary">
                {settings.policyNote}
              </p>
            </CardContent>
          </Card>
        </section>
      )}

      {/* 立候補予定者一覧 */}
      <section
        aria-labelledby="election-candidates-heading"
        className="space-y-4"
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
          <div className="grid gap-6 sm:grid-cols-2 pc:grid-cols-3">
            {candidates.map((candidate) => (
              <CandidateCard key={candidate.id} candidate={candidate} />
            ))}
          </div>
        )}
      </section>

      {/* 争点別比較テーブル */}
      {candidates.length > 0 && (
        <section
          aria-labelledby="election-comparison-heading"
          className="space-y-4"
        >
          <div className="space-y-1">
            <h2
              id="election-comparison-heading"
              className="text-xl font-bold text-mirai-text"
            >
              争点別の比較
            </h2>
            <p className="text-xs text-mirai-text-muted">
              各立候補予定者の公表資料・報道に基づく整理です（未確認項目は「確認中」と表示しています）。
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-mirai-border bg-card">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-mirai-border bg-mirai-surface">
                  <th
                    scope="col"
                    className="w-44 p-4 font-bold text-mirai-text"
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
                {ELECTION_ISSUE_FIELDS.map((field) => (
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
    </Container>
  );
}
