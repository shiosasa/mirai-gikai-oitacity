"use client";

import type {
  ElectionCandidateRecord,
  ElectionSettingsRecord,
} from "@mirai-gikai/shared/election/mayor-election";
import { Bot, ExternalLink, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toggleElectionInterviewStatus } from "../../server/actions/toggle-election-interview";
import type { ElectionInterviewConfigSummary } from "../../server/repositories/election-repository";
import { ElectionCandidatesManager } from "./election-candidates-manager";
import { ElectionSettingsForm } from "./election-settings-form";

export function ElectionAdminClient({
  allSettings,
  initialSettings,
  initialCandidates,
  initialInterviewConfig = null,
  isNew = false,
}: {
  allSettings: ElectionSettingsRecord[];
  initialSettings: ElectionSettingsRecord | null;
  initialCandidates: ElectionCandidateRecord[];
  initialInterviewConfig?: ElectionInterviewConfigSummary | null;
  isNew?: boolean;
}) {
  const router = useRouter();
  const [settings, setSettings] = useState(initialSettings);
  const [candidates, setCandidates] = useState(initialCandidates);
  const [interviewConfig, setInterviewConfig] = useState(
    initialInterviewConfig
  );
  const [interviewBusy, setInterviewBusy] = useState(false);
  const [interviewMessage, setInterviewMessage] = useState("");
  const [interviewError, setInterviewError] = useState("");
  const [activeTab, setActiveTab] = useState(isNew ? "settings" : "candidates");

  useEffect(() => {
    setSettings(initialSettings);
    setCandidates(initialCandidates);
    setInterviewConfig(initialInterviewConfig);
    setActiveTab(isNew || !initialSettings ? "settings" : "candidates");
  }, [initialSettings, initialCandidates, initialInterviewConfig, isNew]);

  function handleSelectElection(slug: string) {
    router.push(`/election?slug=${encodeURIComponent(slug)}`);
  }

  function handleCreateNew() {
    router.push("/election?slug=__new__");
  }

  function handleSavedSettings(saved: ElectionSettingsRecord) {
    setSettings(saved);
    if (isNew || !initialSettings || initialSettings.slug !== saved.slug) {
      router.push(`/election?slug=${encodeURIComponent(saved.slug)}`);
    }
    router.refresh();
  }

  async function handleToggleInterview(nextPublic: boolean) {
    if (!settings) return;
    setInterviewBusy(true);
    setInterviewError("");
    setInterviewMessage("");
    try {
      const result = await toggleElectionInterviewStatus({
        electionId: settings.id,
        electionTitle: settings.title,
        isPublic: nextPublic,
      });
      if (result.error) {
        setInterviewError(result.error);
        return;
      }
      if (result.data) {
        setInterviewConfig(result.data);
      }
      setInterviewMessage(
        nextPublic
          ? "匿名AIインタビューを公開しました。"
          : "匿名AIインタビューを非公開（下書き）にしました。"
      );
      router.refresh();
    } finally {
      setInterviewBusy(false);
    }
  }

  const selectorValue = isNew ? "" : (settings?.slug ?? "");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor="election-selector"
            className="text-sm font-semibold text-foreground"
          >
            管理対象の選挙：
          </label>
          <select
            id="election-selector"
            value={selectorValue}
            onChange={(e) => {
              if (e.target.value) {
                handleSelectElection(e.target.value);
              }
            }}
            className="h-9 min-w-[260px] rounded-md border border-input bg-background px-3 text-sm"
          >
            {isNew && (
              <option value="" disabled>
                （新規選挙を作成中）
              </option>
            )}
            {allSettings.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.title}（{item.isPublished ? "公開中" : "非公開"}）
              </option>
            ))}
          </select>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCreateNew}
        >
          <Plus className="mr-1.5 size-4" />
          新規選挙を追加
        </Button>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsList>
          <TabsTrigger value="candidates" disabled={!settings}>
            立候補予定者（{candidates.length}名）
          </TabsTrigger>
          <TabsTrigger value="settings">公開設定・日程・ルール</TabsTrigger>
        </TabsList>

        <TabsContent value="candidates">
          <ElectionCandidatesManager
            key={settings?.slug ?? "new"}
            candidates={candidates}
            onChange={setCandidates}
            electionSlug={settings?.slug}
            electionId={settings?.id ?? null}
            issueFields={settings?.issueFields}
          />
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <ElectionSettingsForm
            key={isNew ? "__new__" : (settings?.slug ?? "default")}
            initial={isNew ? null : settings}
            onSaved={handleSavedSettings}
          />

          {!isNew && settings && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Bot className="size-4" />
                  匿名AIインタビュー（みんなの生の声）
                </CardTitle>
                <CardDescription>
                  有権者・市民向けの匿名AIインタビュー（投票予定・行かない理由・どんな街になってほしいか）を公開します。集まった回答は「インタビューレポート管理」から「生の声」に採用できます。
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <Label
                      htmlFor="election-interview-public"
                      className="font-semibold"
                    >
                      選挙AIインタビューを公開する
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      {interviewConfig
                        ? `設定済み：${interviewConfig.name}（${interviewConfig.isPublic ? "公開中" : "下書き"}）`
                        : "オンにするとデフォルト4問の選挙AIインタビューを自動作成して公開します"}
                    </p>
                  </div>
                  <Switch
                    id="election-interview-public"
                    checked={Boolean(interviewConfig?.isPublic)}
                    disabled={interviewBusy}
                    onCheckedChange={handleToggleInterview}
                  />
                </div>

                {interviewError && (
                  <p className="text-sm text-destructive">{interviewError}</p>
                )}
                {interviewMessage && (
                  <p className="text-sm text-emerald-700">{interviewMessage}</p>
                )}

                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/election/${settings.slug}/interview/edit`}>
                      質問・インタビュー内容を編集
                      <ExternalLink className="ml-1.5 size-3.5" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/election/${settings.slug}/reports`}>
                      「みんなの生の声」・回答レポート管理
                      <ExternalLink className="ml-1.5 size-3.5" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
