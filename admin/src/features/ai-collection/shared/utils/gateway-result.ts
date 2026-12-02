import { z } from "zod";
import type { CollectionMode, CollectionRun } from "../types";

const sourceUrl = z
  .string()
  .url()
  .refine((value) => {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname === "www.city.oita.oita.jp" &&
      !url.username &&
      !url.password &&
      !url.port
    );
  }, "大分市の公式サイトのURLが必要です");

export const officialPdfUrl = sourceUrl.refine(
  (value) =>
    URL.canParse(value) &&
    new URL(value).pathname.toLowerCase().endsWith(".pdf"),
  "大分市の公式PDFのURLが必要です"
);

const resultSchema = z.object({
  bills: z.array(
    z.object({
      billNumber: z.string().nullable(),
      title: z.string().trim().min(1),
      summary: z.string(),
      status: z.enum([
        "submitted",
        "in_committee",
        "plenary_session",
        "approved",
        "rejected",
        "adopted",
        "partially_adopted",
      ]),
      statusNote: z.string().nullable(),
      submitter: z.string().nullable(),
      sourceUrls: z.array(sourceUrl).min(1),
    })
  ),
  factionStances: z.array(
    z.object({
      billTitle: z.string().trim().min(1),
      factionName: z.string().trim().min(1),
      stanceType: z.enum(["for", "against", "neutral", "absent"]),
      comment: z.string().nullable(),
      sourceUrls: z.array(sourceUrl).min(1),
    })
  ),
  sources: z.array(sourceUrl),
});

const pdfResultSchema = z.object({
  bills: resultSchema.shape.bills.element.omit({ sourceUrls: true }).array(),
  factionStances: resultSchema.shape.factionStances.element
    .omit({ sourceUrls: true })
    .array(),
});

export const approvedRunSchema = resultSchema
  .extend({
    id: z.string().uuid(),
    startDate: z.iso.date(),
    endDate: z.iso.date(),
    mode: z.enum(["full", "status_check"]),
    status: z.literal("completed"),
    createdAt: z.iso.datetime(),
    completedAt: z.iso.datetime(),
    error: z.null(),
    bills: resultSchema.shape.bills.element
      .extend({
        id: z.string().uuid(),
      })
      .array(),
    factionStances: resultSchema.shape.factionStances.element
      .extend({
        id: z.string().uuid(),
      })
      .array(),
  })
  .refine((run) => run.startDate <= run.endDate, "日付の範囲が不正です");

const responseSchema = z.object({
  status: z.literal("completed"),
  output: z.array(
    z.object({
      type: z.string(),
      action: z
        .object({
          url: z.string().optional(),
          sources: z.array(z.object({ url: z.string() })).optional(),
        })
        .optional(),
      content: z
        .array(z.object({ type: z.string(), text: z.string().optional() }))
        .optional(),
    })
  ),
});

function sourceKey(value: string): string {
  const url = new URL(value);
  return `${url.origin}${url.pathname}${url.search}`;
}

export function parseGatewayResult(
  response: unknown,
  startDate: string,
  endDate: string,
  mode: CollectionMode,
  createId: () => string,
  now: string,
  pdfUrl?: string
): CollectionRun {
  const parsed = responseSchema.parse(response);
  const searches = parsed.output.filter(
    (item) => item.type === "web_search_call"
  );
  if (searches.length === 0 && !pdfUrl) {
    throw new Error("ウェブ検索が実行されませんでした");
  }

  const inspectedSources = new Set<string>();
  if (pdfUrl) inspectedSources.add(sourceKey(officialPdfUrl.parse(pdfUrl)));
  for (const search of searches) {
    const urls = [
      ...(search.action?.url ? [search.action.url] : []),
      ...(search.action?.sources?.map((source) => source.url) ?? []),
    ];
    for (const url of urls) {
      if (sourceUrl.safeParse(url).success)
        inspectedSources.add(sourceKey(url));
    }
  }

  const text = parsed.output
    .filter((item) => item.type === "message")
    .flatMap((item) => item.content ?? [])
    .filter((part) => part.type === "output_text")
    .map((part) => part.text ?? "")
    .join("")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  const rawResult: unknown = JSON.parse(text);
  const result = pdfUrl
    ? (() => {
        const pdfResult = pdfResultSchema.parse(rawResult);
        return {
          bills: pdfResult.bills.map((bill) => ({
            ...bill,
            sourceUrls: [pdfUrl],
          })),
          factionStances: pdfResult.factionStances.map((stance) => ({
            ...stance,
            sourceUrls: [pdfUrl],
          })),
          sources: [pdfUrl],
        };
      })()
    : resultSchema.parse(rawResult);
  if (result.bills.length === 0) {
    throw new Error(
      "議案を確認できませんでした。資料がないか、PDFを読み取れていない可能性があります"
    );
  }
  const referenced = [
    ...result.sources,
    ...result.bills.flatMap((bill) => bill.sourceUrls),
    ...result.factionStances.flatMap((stance) => stance.sourceUrls),
  ];
  if (referenced.some((url) => !inspectedSources.has(sourceKey(url)))) {
    throw new Error("検索結果で確認できない参照URLが含まれています");
  }
  if (
    result.factionStances.some(
      (stance) => !result.bills.some((bill) => bill.title === stance.billTitle)
    )
  ) {
    throw new Error("議案と対応しない会派の賛否が含まれています");
  }

  return {
    id: createId(),
    startDate,
    endDate,
    mode,
    status: "completed",
    createdAt: now,
    completedAt: now,
    error: null,
    bills: result.bills.map((bill) => ({ ...bill, id: createId() })),
    factionStances: result.factionStances.map((stance) => ({
      ...stance,
      id: createId(),
    })),
    sources: [...new Set(referenced)],
  };
}

export function buildGatewayPrompt(startDate: string, endDate: string): string {
  return `大分市議会の${startDate}から${endDate}までに審議された議案をウェブ検索で調査してください。
大分市の公式サイトのみを資料とし、資料から確認できない内容は推測しないでください。
提出予定議案: https://www.city.oita.oita.jp/shigikai/honkaigi/yotegian/index.html
議決結果: https://www.city.oita.oita.jp/shigikai/kaiginokekka/giketsu/index.html
各議案の出典と会派の賛否の出典を、それぞれ検索で実際に確認した公式URLで指定してください。
会派名や賛否が明確に確認できない場合は省略してください。ステータスが不明な議案も省略してください。
回答は次の形式のJSONだけにし、前後に文章を付けないでください。
{"bills":[{"billNumber":null,"title":"議案名","summary":"概要","status":"submitted","statusNote":null,"submitter":null,"sourceUrls":["出典URL"]}],"factionStances":[{"billTitle":"議案名","factionName":"会派名","stanceType":"for","comment":null,"sourceUrls":["出典URL"]}],"sources":["出典URL"]}
statusはsubmitted（提出）、in_committee（委員会審査）、plenary_session（本会議審議）、approved（可決・承認・同意）、rejected（否決・不採択）、adopted（採択）、partially_adopted（趣旨採択）のいずれか。
stanceTypeはfor、against、neutral、absentのいずれか。情報がない配列は空にしてください。`;
}
