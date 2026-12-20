import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getPublicElectionSettings } from "@/features/election/server/repositories/election-repository";
import { getElectionInterviewConfig } from "@/features/interview-config/server/loaders/get-interview-config";
import { getInterviewQuestions } from "@/features/interview-config/server/loaders/get-interview-questions";
import { getElectionInterviewLPLink } from "@/features/interview-config/shared/utils/interview-links";
import { DEFAULT_INTERVIEW_CHAT_MODEL } from "@/lib/ai/models";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const settings = await getPublicElectionSettings(slug);
  if (!settings || !settings.isPublished) {
    return { title: "AIインタビューに関する情報開示" };
  }
  return {
    title: `AIインタビューに関する情報開示 - ${settings.title}`,
    description: `${settings.title}のAIインタビューにおける透明性および運用方針に関する開示事項`,
  };
}

export default async function ElectionInterviewDisclosurePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const settings = await getPublicElectionSettings(slug);
  if (!settings || !settings.isPublished) {
    notFound();
  }

  const interviewConfig = await getElectionInterviewConfig(settings.id);
  if (!interviewConfig) {
    notFound();
  }

  const questions = await getInterviewQuestions(interviewConfig.id);
  const modelName = interviewConfig.chat_model ?? DEFAULT_INTERVIEW_CHAT_MODEL;

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-oita-pink">情報開示</p>
        <h1 className="text-2xl font-bold text-mirai-text">
          AIインタビューに関する情報開示
        </h1>
        <p className="text-sm text-mirai-text-secondary">
          対象：{settings.title}（{interviewConfig.name}）
        </p>
      </div>

      <div className="space-y-4 rounded-xl border border-mirai-border bg-white p-6 text-sm leading-relaxed text-mirai-text-secondary">
        <section className="space-y-1">
          <h2 className="font-bold text-mirai-text">1. 目的と中立性</h2>
          <p>
            本AIインタビューは、特定の候補者や政党を推奨・評価・批判することなく、有権者や市民・地域に関わる方々の「投票への考え」や「これからのまちづくりへの期待」を匿名で聴き取ることを目的としています。
          </p>
        </section>

        <section className="space-y-1">
          <h2 className="font-bold text-mirai-text">2. 使用AIモデル・モード</h2>
          <p>
            使用モデル：{modelName} ／ 進行モード：
            {interviewConfig.mode === "loop"
              ? "対話深掘りモード"
              : "一括質問モード"}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-bold text-mirai-text">
            3. 事前設定されている質問
          </h2>
          <ol className="list-decimal space-y-1 pl-5">
            {questions.map((q) => (
              <li key={q.id}>{q.question}</li>
            ))}
          </ol>
        </section>
      </div>

      <div>
        <Button asChild variant="outline">
          <Link href={getElectionInterviewLPLink(settings.slug)}>
            インタビューページへ戻る
          </Link>
        </Button>
      </div>
    </div>
  );
}
