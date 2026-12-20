import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { ElectionReportsManager } from "@/features/election/client/components/election-reports-manager";
import {
  fetchElectionInterviewReportsAdmin,
  fetchElectionSettingsAdmin,
} from "@/features/election/server/repositories/election-repository";

export default async function ElectionReportsPage({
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

  const items = await fetchElectionInterviewReportsAdmin(settings.id);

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
          {settings.title}：AIインタビュー「生の声」管理
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          回答内容を確認し、「特設ページの『みんなの生の声』に掲載する」をオンにすると公開ページへ反映されます。
        </p>
      </div>

      <ElectionReportsManager slug={settings.slug} initialItems={items} />
    </div>
  );
}
