import "server-only";

import { Vote } from "lucide-react";
import { ElectionAdminClient } from "../../client/components/election-admin-client";
import { loadElectionAdmin } from "../loaders/load-election-admin";

export async function ElectionAdminView() {
  const { settings, candidates } = await loadElectionAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <Vote className="size-6" />
          大分市長選挙 特設ページ管理
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          特設ページの公開設定・日程・掲載基準・立候補予定者（ふりがな五十音順）を管理します。
        </p>
      </div>

      <ElectionAdminClient
        initialSettings={settings}
        initialCandidates={candidates}
      />
    </div>
  );
}
