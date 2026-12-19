"use client";

import type {
  ElectionCandidateRecord,
  ElectionSettingsRecord,
} from "@mirai-gikai/shared/election/mayor-election";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ElectionCandidatesManager } from "./election-candidates-manager";
import { ElectionSettingsForm } from "./election-settings-form";

export function ElectionAdminClient({
  initialSettings,
  initialCandidates,
}: {
  initialSettings: ElectionSettingsRecord | null;
  initialCandidates: ElectionCandidateRecord[];
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [candidates, setCandidates] = useState(initialCandidates);

  return (
    <Tabs defaultValue="candidates" className="space-y-6">
      <TabsList>
        <TabsTrigger value="candidates">
          立候補予定者（{candidates.length}名）
        </TabsTrigger>
        <TabsTrigger value="settings">公開設定・日程・ルール</TabsTrigger>
      </TabsList>

      <TabsContent value="candidates">
        <ElectionCandidatesManager
          candidates={candidates}
          onChange={setCandidates}
          electionSlug={settings?.slug}
          electionId={settings?.id ?? null}
          issueFields={settings?.issueFields}
        />
      </TabsContent>

      <TabsContent value="settings">
        <ElectionSettingsForm initial={settings} onSaved={setSettings} />
      </TabsContent>
    </Tabs>
  );
}
