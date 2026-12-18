"use client";

import {
  CANDIDATE_STATUSES,
  DEFAULT_ELECTION_SLUG,
  type ElectionCandidateRecord,
  sortCandidatesByKana,
} from "@mirai-gikai/shared/election/mayor-election";
import { Pencil, Plus, Trash2, Upload, User } from "lucide-react";
import { useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { deleteElectionCandidate } from "../../server/actions/delete-election-candidate";
import { saveElectionCandidate } from "../../server/actions/save-election-candidate";
import { toggleCandidatePublished } from "../../server/actions/toggle-candidate-published";
import { uploadCandidateAvatar } from "../../server/actions/upload-candidate-avatar";
import {
  candidateToFormState,
  createDefaultCandidateFormState,
  ELECTION_ISSUE_FIELDS,
} from "../../shared/utils/election-validation";

export function ElectionCandidatesManager({
  candidates,
  onChange,
  electionSlug = DEFAULT_ELECTION_SLUG,
}: {
  candidates: ElectionCandidateRecord[];
  onChange: (next: ElectionCandidateRecord[]) => void;
  electionSlug?: string;
}) {
  const [editing, setEditing] = useState<ReturnType<
    typeof createDefaultCandidateFormState
  > | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sortedCandidates = sortCandidatesByKana(candidates);

  function startCreate() {
    setEditing(createDefaultCandidateFormState(electionSlug));
    setError("");
    setMessage("");
  }

  function startEdit(candidate: ElectionCandidateRecord) {
    setEditing(candidateToFormState(candidate));
    setError("");
    setMessage("");
  }

  async function handleTogglePublished(
    candidate: ElectionCandidateRecord,
    nextValue: boolean
  ) {
    setBusyId(candidate.id);
    setError("");
    setMessage("");
    try {
      const result = await toggleCandidatePublished({
        id: candidate.id,
        isPublished: nextValue,
      });
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.data) {
        const updated = result.data;
        onChange(
          sortCandidatesByKana(
            candidates.map((item) => (item.id === updated.id ? updated : item))
          )
        );
      }
      setMessage(
        `${candidate.name} を${nextValue ? "公開" : "非公開"}に切り替えました。`
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(candidate: ElectionCandidateRecord) {
    if (!window.confirm(`「${candidate.name}」を削除してよろしいですか？`)) {
      return;
    }
    setBusyId(candidate.id);
    setError("");
    setMessage("");
    try {
      const result = await deleteElectionCandidate({ id: candidate.id });
      if (result.error) {
        setError(result.error);
        return;
      }
      onChange(candidates.filter((item) => item.id !== candidate.id));
      if (editing?.id === candidate.id) {
        setEditing(null);
      }
      setMessage(`${candidate.name} を削除しました。`);
    } finally {
      setBusyId(null);
    }
  }

  async function handleUploadFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("image", file);
      const result = await uploadCandidateAvatar(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.url) {
        const uploadedUrl = result.url;
        setEditing((prev) =>
          prev ? { ...prev, avatarUrl: uploadedUrl } : prev
        );
        setMessage(
          "似顔絵画像をアップロードしました。保存ボタンで確定します。"
        );
      }
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function handleSaveCandidate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const ageTrimmed = editing.age.trim();
      const parsedAge = ageTrimmed === "" ? null : Number(ageTrimmed);
      if (
        parsedAge !== null &&
        (!Number.isInteger(parsedAge) || parsedAge < 0 || parsedAge > 120)
      ) {
        setError("年齢は0〜120の整数で入力してください");
        return;
      }

      const result = await saveElectionCandidate({
        id: editing.id,
        electionSlug: editing.electionSlug,
        name: editing.name,
        kana: editing.kana,
        age: parsedAge,
        status: editing.status,
        partySupport: editing.partySupport,
        profileSummary: editing.profileSummary,
        policyTags: editing.policyTagsText,
        issueAnswers: editing.issueAnswers,
        avatarUrl: editing.avatarUrl,
        officialUrl: editing.officialUrl,
        snsUrl: editing.snsUrl,
        sourceNote: editing.sourceNote,
        isPublished: editing.isPublished,
      });

      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.data) {
        const saved = result.data;
        const exists = candidates.some((item) => item.id === saved.id);
        const nextList = exists
          ? candidates.map((item) => (item.id === saved.id ? saved : item))
          : [...candidates, saved];
        onChange(sortCandidatesByKana(nextList));
      }
      setEditing(null);
      setMessage("立候補予定者情報を保存しました。");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>立候補予定者一覧（ふりがな五十音順）</CardTitle>
            <CardDescription>
              公開ページと同じく「ふりがな五十音順」で固定表示されます。
            </CardDescription>
          </div>
          <Button type="button" onClick={startCreate}>
            <Plus className="mr-2 size-4" />
            予定者を追加
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {error && (
            <p className="text-sm font-medium text-destructive">{error}</p>
          )}
          {message && (
            <p className="text-sm font-medium text-emerald-700">{message}</p>
          )}

          {sortedCandidates.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              立候補予定者がまだ登録されていません。
            </p>
          ) : (
            <div className="divide-y rounded-lg border">
              {sortedCandidates.map((candidate) => (
                <div
                  key={candidate.id}
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="size-14 shrink-0 overflow-hidden rounded-lg border bg-muted flex items-center justify-center">
                      {candidate.avatarUrl ? (
                        <img
                          src={candidate.avatarUrl}
                          alt={candidate.name}
                          className="size-full object-cover"
                        />
                      ) : (
                        <User className="size-6 text-muted-foreground" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold">{candidate.name}</span>
                        <span className="text-xs text-muted-foreground">
                          （{candidate.kana}）
                        </span>
                        <Badge variant="outline">{candidate.status}</Badge>
                        {candidate.age !== null && (
                          <span className="text-xs text-muted-foreground">
                            {candidate.age}歳
                          </span>
                        )}
                        <Badge
                          variant={
                            candidate.isPublished ? "default" : "secondary"
                          }
                        >
                          {candidate.isPublished ? "公開中" : "非公開"}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {candidate.partySupport || "未発表"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <div className="flex items-center gap-2">
                      <Label
                        htmlFor={`publish-${candidate.id}`}
                        className="text-xs"
                      >
                        公開
                      </Label>
                      <Switch
                        id={`publish-${candidate.id}`}
                        checked={candidate.isPublished}
                        disabled={busyId === candidate.id}
                        onCheckedChange={(checked) =>
                          handleTogglePublished(candidate, checked)
                        }
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => startEdit(candidate)}
                    >
                      <Pencil className="mr-1.5 size-3.5" />
                      編集
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={busyId === candidate.id}
                      onClick={() => handleDelete(candidate)}
                    >
                      <Trash2 className="mr-1.5 size-3.5" />
                      削除
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {editing && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editing.id
                ? `「${editing.name}」を編集`
                : "新しい立候補予定者を追加"}
            </CardTitle>
            <CardDescription>
              主観的評価を避け、事実ベースで入力してください。
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveCandidate} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-2">
                  <Label htmlFor="cand-name">氏名 *</Label>
                  <Input
                    id="cand-name"
                    value={editing.name}
                    onChange={(e) =>
                      setEditing({ ...editing, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cand-kana">ふりがな（五十音順用） *</Label>
                  <Input
                    id="cand-kana"
                    value={editing.kana}
                    onChange={(e) =>
                      setEditing({ ...editing, kana: e.target.value })
                    }
                    placeholder="あだち しんや"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cand-age">年齢</Label>
                  <Input
                    id="cand-age"
                    type="number"
                    min={0}
                    max={120}
                    value={editing.age}
                    onChange={(e) =>
                      setEditing({ ...editing, age: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cand-status">区分 *</Label>
                  <Select
                    value={editing.status}
                    onValueChange={(value) =>
                      setEditing({
                        ...editing,
                        status: value as ElectionCandidateRecord["status"],
                      })
                    }
                  >
                    <SelectTrigger id="cand-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CANDIDATE_STATUSES.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="cand-party">政党推薦・支持状況</Label>
                  <Input
                    id="cand-party"
                    value={editing.partySupport}
                    onChange={(e) =>
                      setEditing({ ...editing, partySupport: e.target.value })
                    }
                    placeholder="無所属・推薦未発表"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cand-tags">
                    主な主張キーワード（読点「、」または改行区切り）
                  </Label>
                  <Input
                    id="cand-tags"
                    value={editing.policyTagsText}
                    onChange={(e) =>
                      setEditing({ ...editing, policyTagsText: e.target.value })
                    }
                    placeholder="子育て支援、地域経済、行政DX"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cand-profile">主な経歴（3行程度）</Label>
                <Textarea
                  id="cand-profile"
                  rows={3}
                  value={editing.profileSummary}
                  onChange={(e) =>
                    setEditing({ ...editing, profileSummary: e.target.value })
                  }
                />
              </div>

              <div className="space-y-3 rounded-lg border p-4">
                <h4 className="text-sm font-semibold">
                  争点別比較（空欄の場合は公開画面に「確認中」と表示）
                </h4>
                <div className="grid gap-4 sm:grid-cols-2">
                  {ELECTION_ISSUE_FIELDS.map((field) => (
                    <div key={field.key} className="space-y-1.5">
                      <Label htmlFor={`issue-${field.key}`}>
                        {field.label}
                      </Label>
                      <Textarea
                        id={`issue-${field.key}`}
                        rows={3}
                        value={editing.issueAnswers[field.key]}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            issueAnswers: {
                              ...editing.issueAnswers,
                              [field.key]: e.target.value,
                            },
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="cand-avatar-url">
                    似顔絵画像URL（アップロードまたはURL直接入力）
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="cand-avatar-url"
                      type="url"
                      value={editing.avatarUrl}
                      onChange={(e) =>
                        setEditing({ ...editing, avatarUrl: e.target.value })
                      }
                      placeholder="https://..."
                    />
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={handleUploadFile}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="mr-1.5 size-4" />
                      {uploading ? "送信中..." : "画像"}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cand-source">出典・確認日</Label>
                  <Input
                    id="cand-source"
                    value={editing.sourceNote}
                    onChange={(e) =>
                      setEditing({ ...editing, sourceNote: e.target.value })
                    }
                    placeholder="2026年12月18日時点の報道ベース"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="cand-official-url">公式ページURL</Label>
                  <Input
                    id="cand-official-url"
                    type="url"
                    value={editing.officialUrl}
                    onChange={(e) =>
                      setEditing({ ...editing, officialUrl: e.target.value })
                    }
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cand-sns-url">SNS URL</Label>
                  <Input
                    id="cand-sns-url"
                    type="url"
                    value={editing.snsUrl}
                    onChange={(e) =>
                      setEditing({ ...editing, snsUrl: e.target.value })
                    }
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Switch
                  id="cand-published"
                  checked={editing.isPublished}
                  onCheckedChange={(checked) =>
                    setEditing({ ...editing, isPublished: checked })
                  }
                />
                <Label htmlFor="cand-published">
                  この立候補予定者カードを公開する
                </Label>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditing(null)}
                >
                  キャンセル
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "保存中..." : "保存する"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
