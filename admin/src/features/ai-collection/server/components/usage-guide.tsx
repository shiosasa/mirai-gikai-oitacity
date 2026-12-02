import "server-only";

const steps = [
  {
    title: "期間を指定する",
    body: "調べたい期間の開始日と終了日を入れます。定例会の会期（例: 12月1日〜12月19日）を指定するのがおすすめです。",
  },
  {
    title: "必要ならPDFを指定する",
    body: "大分市公式サイトの議案一覧PDFのURLを入れると、収集結果に議案番号の抜けがないか照合します。空欄の場合はウェブ検索だけで収集します。",
  },
  {
    title: "収集を開始する",
    body: "「収集開始」は議案の内容・審議状況・会派見解をまとめて収集します。「ステータス更新チェック」は登録済み議案の審議状況の変化だけを軽く確認します。収集には数分かかるので、画面を開いたまま待ちます。",
  },
  {
    title: "結果を確認する",
    body: "AIの結果には誤りや漏れがあり得ます。各項目の出典リンクを開き、議案名・番号・審議状況・賛否が元の資料と一致しているか全文を確認します。",
  },
  {
    title: "履歴に保存する",
    body: "問題がなければ確認のチェックを入れて「確認して履歴に保存」を押します。やり直す場合は「保存せず破棄」を押します。保存するまで、結果は画面を閉じると消えます。",
  },
] as const;

export function UsageGuide() {
  return (
    <section className="space-y-4 rounded-lg border p-6">
      <h2 className="text-lg font-semibold">使い方</h2>
      <p className="text-sm text-mirai-text-muted">
        大分市議会の議案情報（議案の内容・審議状況・会派の賛否）をAIがウェブ検索で集めて、確認用の下書きを作る機能です。
      </p>
      <ol className="list-decimal space-y-2 pl-5 text-sm">
        {steps.map((step) => (
          <li key={step.title}>
            <span className="font-medium">{step.title}：</span>
            {step.body}
          </li>
        ))}
      </ol>
      <div className="space-y-1 rounded-md border p-4 text-sm">
        <h3 className="font-semibold">注意</h3>
        <ul className="list-disc space-y-1 pl-5">
          <li>収集を実行するたびに検索・AIの利用料金が発生します。</li>
          <li>
            保存した履歴は公開サイトの議案や会派見解には自動反映されません。公開内容の更新は、履歴を見ながら「議案カード」などの各編集画面で行います。
          </li>
          <li>
            収集結果をそのまま公開に使わず、必ず出典との照合を済ませてから反映してください。
          </li>
        </ul>
      </div>
    </section>
  );
}
