import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import {
  fetchElectionInterviewConfigAdmin,
  fetchElectionSettingsAdmin,
  upsertElectionInterviewStatus,
} from "@/features/election/server/repositories/election-repository";
import { InterviewConfigEditClient } from "@/features/interview-config/client/components/interview-config-edit-client";
import { getInterviewConfigById } from "@/features/interview-config/server/loaders/get-interview-config";
import { getInterviewQuestions } from "@/features/interview-config/server/loaders/get-interview-questions";

export default async function ElectionInterviewEditPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await requireAdmin();
  const { slug } = await params;
  const settings = await fetchElectionSettingsAdmin(slug);
  if (!settings) {
    notFound();
  }

  const summary =
    (await fetchElectionInterviewConfigAdmin(settings.id)) ??
    (await upsertElectionInterviewStatus({
      electionId: settings.id,
      electionTitle: settings.title,
      isPublic: false,
    }));

  const [config, questions] = await Promise.all([
    getInterviewConfigById(summary.id),
    getInterviewQuestions(summary.id),
  ]);

  if (!config) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/election?slug=${encodeURIComponent(settings.slug)}`}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          選挙特設ページ管理へ戻る
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">
          {settings.title}：AIインタビュー設定・質問編集
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          設定名・公開状態・進行モード・テーマ・知識ソース・予定時間・使用モデル・質問項目を編集できます。
        </p>
      </div>

      <InterviewConfigEditClient config={config} questions={questions} />
    </div>
  );
}
