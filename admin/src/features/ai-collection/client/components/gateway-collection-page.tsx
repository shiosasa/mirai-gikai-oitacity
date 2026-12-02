"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveApprovedRun } from "../../server/actions/save-approved-run";
import type { CollectionMode, CollectionRun } from "../../shared/types";

const statusLabels: Record<string, string> = {
  submitted: "提出",
  in_committee: "委員会審査中",
  plenary_session: "本会議審議中",
  approved: "可決・承認・同意",
  rejected: "否決・不採択",
  adopted: "採択",
  partially_adopted: "趣旨採択",
};

const stanceLabels: Record<string, string> = {
  for: "賛成",
  against: "反対",
  neutral: "中立",
  absent: "欠席",
};

export function GatewayCollectionPage({
  initialRuns,
}: {
  initialRuns: CollectionRun[];
}) {
  const [runs, setRuns] = useState(initialRuns);
  const [run, setRun] = useState<CollectionRun | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sourcePdf, setSourcePdf] = useState("");
  const [busy, setBusy] = useState(false);
  const [warning, setWarning] = useState("");

  async function collect(mode: CollectionMode) {
    if (!startDate || !endDate || startDate > endDate) {
      toast.error("開始日と終了日を確認してください");
      return;
    }
    setBusy(true);
    setWarning("");
    try {
      const response = await fetch("/api/ai-collection/gateway", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startDate,
          endDate,
          mode,
          ...(sourcePdf.trim() ? { sourcePdf: sourcePdf.trim() } : {}),
        }),
      });
      const data = (await response.json()) as {
        run?: CollectionRun;
        skipped?: number;
        error?: string;
      };
      if (!response.ok || !data.run) {
        throw new Error(data.error ?? "情報収集に失敗しました");
      }
      setRun(data.run);
      setIsSaved(false);
      setConfirmed(false);
      if (data.skipped) {
        setWarning(
          `既存議案と一意に一致しない${data.skipped}件は、更新対象から除外しました。`
        );
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "情報収集に失敗しました"
      );
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (!run || !confirmed) return;
    setBusy(true);
    try {
      await saveApprovedRun(run);
      setRuns((previous) => [run, ...previous]);
      setIsSaved(true);
      toast.success("確認済みの収集結果を履歴に保存しました");
    } catch (error) {
      console.error("Failed to save collection:", error);
      toast.error("履歴を保存できませんでした。時間をおいて再度お試しください");
    } finally {
      setBusy(false);
    }
  }

  const hasUnsaved = !!run && !isSaved;
  return (
    <div className="space-y-8">
      <section className="space-y-4 rounded-lg border p-6">
        <h2 className="text-lg font-semibold">情報収集</h2>
        <p className="text-sm text-mirai-text-muted">
          収集中は画面を開いたままお待ちください。検索・AIの利用料金が発生します。
          結果は確認して保存するまで、画面を閉じると失われます。
          保存した結果は議案や会派見解には自動反映されません。
        </p>
        <div className="flex flex-wrap gap-4">
          <div className="space-y-1">
            <Label htmlFor="collection-start">開始日</Label>
            <Input
              id="collection-start"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              disabled={busy || hasUnsaved}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="collection-end">終了日</Label>
            <Input
              id="collection-end"
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              disabled={busy || hasUnsaved}
            />
          </div>
        </div>
        <div className="space-y-1">
          <Label htmlFor="collection-pdf">大分市の公式PDFのURL（任意）</Label>
          <Input
            id="collection-pdf"
            type="url"
            value={sourcePdf}
            onChange={(event) => setSourcePdf(event.target.value)}
            disabled={busy || hasUnsaved}
            placeholder="https://www.city.oita.oita.jp/..."
          />
          <p className="text-xs text-mirai-text-muted">
            PDFを指定すると議案番号の抜けを照合します。指定がない場合はウェブ検索します。
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            disabled={busy || hasUnsaved}
            onClick={() => void collect("full")}
          >
            {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            収集開始
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={busy || hasUnsaved}
            onClick={() => void collect("status_check")}
          >
            ステータス更新チェック
          </Button>
        </div>
      </section>

      {run && (
        <section className="space-y-4 rounded-lg border p-6">
          <h2 className="text-lg font-semibold">
            {isSaved ? "保存済みの収集結果" : "収集結果の確認"}
          </h2>
          <p className="text-sm text-mirai-text-muted">
            AIの結果は誤りや漏れがあり得ます。すべての内容を出典と照合してください。
            PDFの番号照合は、本文や賛否の正確さを保証するものではありません。
          </p>
          {warning && (
            <p role="status" className="text-sm">
              {warning}
            </p>
          )}
          <p className="text-sm">
            {run.startDate} 〜 {run.endDate}／議案 {run.bills.length}
            件／会派見解 {run.factionStances.length}件
          </p>
          <div className="space-y-4">
            {run.bills.map((bill) => (
              <article
                key={bill.id}
                className="space-y-1 rounded-md border p-4 text-sm"
              >
                <h3 className="font-semibold">
                  {bill.billNumber ?? "番号なし"} {bill.title}
                </h3>
                <p>
                  状態: {statusLabels[bill.status] ?? bill.status}{" "}
                  {bill.statusNote ?? ""}
                </p>
                <p>提出者: {bill.submitter ?? "不明"}</p>
                <p className="whitespace-pre-wrap">
                  概要: {bill.summary || "記載なし"}
                </p>
                {bill.sourceUrls.map((url) => (
                  <a
                    key={url}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block break-all text-primary underline"
                  >
                    {url}
                  </a>
                ))}
              </article>
            ))}
            {run.factionStances.map((stance) => (
              <article
                key={stance.id}
                className="space-y-1 rounded-md border p-4 text-sm"
              >
                <h3 className="font-semibold">
                  {stance.billTitle}／{stance.factionName}
                </h3>
                <p>
                  賛否: {stanceLabels[stance.stanceType] ?? stance.stanceType}
                </p>
                <p className="whitespace-pre-wrap">
                  コメント: {stance.comment ?? "なし"}
                </p>
                {stance.sourceUrls.map((url) => (
                  <a
                    key={url}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block break-all text-primary underline"
                  >
                    {url}
                  </a>
                ))}
              </article>
            ))}
          </div>
          <div className="space-y-1 text-sm">
            <h3 className="font-semibold">参照資料</h3>
            {run.sources.map((url) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="block break-all text-primary underline"
              >
                {url}
              </a>
            ))}
          </div>
          {!isSaved && (
            <div className="space-y-3 rounded-md border p-4">
              <div className="flex items-start gap-2">
                <Checkbox
                  id="collection-confirmed"
                  checked={confirmed}
                  onCheckedChange={(value) => setConfirmed(value === true)}
                />
                <Label htmlFor="collection-confirmed">
                  全文を確認し、出典との整合性、日本語・文字の品質、議案間の混入がないことを確認しました
                </Label>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  disabled={!confirmed || busy}
                  onClick={() => void save()}
                >
                  確認して履歴に保存
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={() => {
                    setRun(null);
                    setConfirmed(false);
                  }}
                >
                  保存せず破棄
                </Button>
              </div>
            </div>
          )}
        </section>
      )}

      <section className="space-y-3 rounded-lg border p-6">
        <h2 className="text-lg font-semibold">収集履歴</h2>
        {runs.length === 0 && (
          <p className="text-sm text-mirai-text-muted">
            保存された履歴はありません。
          </p>
        )}
        {runs.map((item) => (
          <Button
            key={item.id}
            type="button"
            variant="outline"
            className="mr-2"
            disabled={busy || hasUnsaved}
            onClick={() => {
              setRun(item);
              setIsSaved(true);
              setConfirmed(false);
              setWarning("");
            }}
          >
            {item.startDate} 〜 {item.endDate}（{item.bills.length}件）
          </Button>
        ))}
      </section>
    </div>
  );
}
