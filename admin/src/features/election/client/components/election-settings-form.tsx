"use client";

import {
  DEFAULT_ELECTION_SLUG,
  type ElectionSettingsRecord,
} from "@mirai-gikai/shared/election/mayor-election";
import { Save } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { saveElectionSettings } from "../../server/actions/save-election-settings";
import { settingsToFormState } from "../../shared/utils/election-validation";

const FALLBACK_SETTINGS: ElectionSettingsRecord = {
  id: "",
  slug: DEFAULT_ELECTION_SLUG,
  title: "2027年 大分市長選挙",
  isPublished: false,
  showOnTop: false,
  noticeDate: "2027-04-18",
  earlyVotingStart: "2027-04-19",
  earlyVotingEnd: "2027-04-24",
  votingDate: "2027-04-25",
  policyNote: "",
  updatedAt: "",
};

export function ElectionSettingsForm({
  initial,
  onSaved,
}: {
  initial: ElectionSettingsRecord | null;
  onSaved: (saved: ElectionSettingsRecord) => void;
}) {
  const [form, setForm] = useState(() =>
    settingsToFormState(initial ?? FALLBACK_SETTINGS)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [warning, setWarning] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    setWarning("");

    try {
      const result = await saveElectionSettings(form);
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.data) {
        onSaved(result.data);
        setForm(settingsToFormState(result.data));
      }
      setMessage("選挙設定を保存しました。");
      if (result.warning) {
        setWarning(result.warning);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>特設ページの公開設定・日程・掲載ルール</CardTitle>
        <CardDescription>
          「特設ページを公開」がオフのときは、トップページ導線の設定にかかわらず非公開（準備中表示）になります。
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5 pr-4">
                <Label htmlFor="election-published" className="font-semibold">
                  特設ページを公開する
                </Label>
                <p className="text-xs text-muted-foreground">
                  オフの場合、直アクセス時は「準備中」を表示します
                </p>
              </div>
              <Switch
                id="election-published"
                checked={form.isPublished}
                onCheckedChange={(checked) =>
                  setForm((prev) => ({ ...prev, isPublished: checked }))
                }
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5 pr-4">
                <Label htmlFor="election-show-on-top" className="font-semibold">
                  トップページに導線を表示する
                </Label>
                <p className="text-xs text-muted-foreground">
                  公開オンのときのみトップページにバナーを表示します
                </p>
              </div>
              <Switch
                id="election-show-on-top"
                checked={form.showOnTop}
                onCheckedChange={(checked) =>
                  setForm((prev) => ({ ...prev, showOnTop: checked }))
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="election-title">特設ページタイトル</Label>
            <Input
              id="election-title"
              value={form.title}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, title: e.target.value }))
              }
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="notice-date">告示日</Label>
              <Input
                id="notice-date"
                type="date"
                value={form.noticeDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, noticeDate: e.target.value }))
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="early-voting-start">期日前投票 開始日</Label>
              <Input
                id="early-voting-start"
                type="date"
                value={form.earlyVotingStart}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    earlyVotingStart: e.target.value,
                  }))
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="early-voting-end">期日前投票 終了日</Label>
              <Input
                id="early-voting-end"
                type="date"
                value={form.earlyVotingEnd}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    earlyVotingEnd: e.target.value,
                  }))
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="voting-date">投開票日</Label>
              <Input
                id="voting-date"
                type="date"
                value={form.votingDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, votingDate: e.target.value }))
                }
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="policy-note">掲載基準・中立性ルール文面</Label>
            <Textarea
              id="policy-note"
              rows={6}
              value={form.policyNote}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, policyNote: e.target.value }))
              }
              placeholder="掲載基準や並び順ルール、更新方針などを記載してください"
            />
          </div>

          {error && (
            <p className="text-sm font-medium text-destructive">{error}</p>
          )}
          {message && (
            <p className="text-sm font-medium text-emerald-700">{message}</p>
          )}
          {warning && (
            <p className="text-sm font-medium text-amber-700">{warning}</p>
          )}

          <div className="flex justify-end">
            <Button type="submit" disabled={saving}>
              <Save className="mr-2 size-4" />
              {saving ? "保存中..." : "設定を保存"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
