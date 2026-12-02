import "server-only";

import {
  AI_MODELS,
  DEFAULT_INTERVIEW_CHAT_MODEL,
} from "@mirai-gikai/shared/ai/models";
import type { CollectionMode, CollectionRun } from "../../shared/types";
import {
  buildGatewayPrompt,
  officialPdfUrl,
  parseGatewayResult,
} from "../../shared/utils/gateway-result";
import { verifyPdfBillNumbers } from "../../shared/utils/pdf-bill-numbers";
import { readPdf } from "./verify-pdf";

const nullableString = { type: ["string", "null"] };
const stringArray = { type: "array", items: { type: "string" } };
const schema = {
  type: "object",
  properties: {
    bills: {
      type: "array",
      items: {
        type: "object",
        properties: {
          billNumber: nullableString,
          title: { type: "string" },
          summary: { type: "string" },
          status: {
            type: "string",
            enum: [
              "submitted",
              "in_committee",
              "plenary_session",
              "approved",
              "rejected",
              "adopted",
              "partially_adopted",
            ],
          },
          statusNote: nullableString,
          submitter: nullableString,
          sourceUrls: stringArray,
        },
        required: [
          "billNumber",
          "title",
          "summary",
          "status",
          "statusNote",
          "submitter",
          "sourceUrls",
        ],
        additionalProperties: false,
      },
    },
    factionStances: {
      type: "array",
      items: {
        type: "object",
        properties: {
          billTitle: { type: "string" },
          factionName: { type: "string" },
          stanceType: {
            type: "string",
            enum: ["for", "against", "neutral", "absent"],
          },
          comment: nullableString,
          sourceUrls: stringArray,
        },
        required: [
          "billTitle",
          "factionName",
          "stanceType",
          "comment",
          "sourceUrls",
        ],
        additionalProperties: false,
      },
    },
    sources: stringArray,
  },
  required: ["bills", "factionStances", "sources"],
  additionalProperties: false,
};

const { sourceUrls: _billSources, ...pdfBillProperties } =
  schema.properties.bills.items.properties;
const { sourceUrls: _stanceSources, ...pdfStanceProperties } =
  schema.properties.factionStances.items.properties;
const pdfSchema = {
  type: "object",
  properties: {
    bills: {
      type: "array",
      items: {
        type: "object",
        properties: pdfBillProperties,
        required: schema.properties.bills.items.required.filter(
          (field) => field !== "sourceUrls"
        ),
        additionalProperties: false,
      },
    },
    factionStances: {
      type: "array",
      items: {
        type: "object",
        properties: pdfStanceProperties,
        required: schema.properties.factionStances.items.required.filter(
          (field) => field !== "sourceUrls"
        ),
        additionalProperties: false,
      },
    },
  },
  required: ["bills", "factionStances"],
  additionalProperties: false,
};

export async function collectWithGateway(
  startDate: string,
  endDate: string,
  mode: CollectionMode,
  sourcePdf?: string
): Promise<CollectionRun> {
  const key = process.env.AI_GATEWAY_API_KEY;
  if (!key) throw new Error("AI GatewayのAPIキーが設定されていません");
  const pdfUrl = sourcePdf ? officialPdfUrl.parse(sourcePdf) : undefined;
  const pdf = pdfUrl ? await readPdf(pdfUrl) : undefined;
  const prompt = pdfUrl
    ? `添付された大分市の公式PDFを読み取り、記載された議案・請願・陳情をすべて抽出してください。
期間は${startDate}から${endDate}です。PDFの内容から確認できないことは推測しないでください。
議案の概要が記載されていない場合はsummaryを空文字にしてください。
会派ごとの賛否が明記されていない場合はfactionStancesを空にしてください。
statusはsubmitted（提出）、in_committee（委員会審査）、plenary_session（本会議審議）、approved（可決・承認・同意）、rejected（否決・不採択）、adopted（採択）、partially_adopted（趣旨採択）のいずれか。不明な議案は省略してください。
stanceTypeはfor、against、neutral、absentのいずれか。`
    : buildGatewayPrompt(startDate, endDate);
  const response = await fetch("https://ai-gateway.vercel.sh/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: pdfUrl ? AI_MODELS.gpt4_1 : DEFAULT_INTERVIEW_CHAT_MODEL,
      input: pdf
        ? [
            {
              role: "user",
              content: [
                { type: "input_text", text: prompt },
                {
                  type: "input_file",
                  filename: "council-document.pdf",
                  file_data: `data:application/pdf;base64,${pdf.base64}`,
                },
              ],
            },
          ]
        : prompt,
      ...(pdfUrl
        ? {}
        : {
            tools: [{ type: "web_search", search_context_size: "high" }],
            include: ["web_search_call.action.sources"],
          }),
      text: {
        format: {
          type: "json_schema",
          name: "collection",
          strict: true,
          schema: pdfUrl ? pdfSchema : schema,
        },
      },
      max_output_tokens: 16000,
    }),
    signal: AbortSignal.timeout(260_000),
  });
  if (!response.ok) {
    throw new Error(
      `AI Gatewayのリクエストに失敗しました（${response.status}）`
    );
  }
  const run = parseGatewayResult(
    await response.json(),
    startDate,
    endDate,
    mode,
    () => crypto.randomUUID(),
    new Date().toISOString(),
    pdfUrl
  );
  if (pdf) verifyPdfBillNumbers(pdf.pages, run.bills);
  return run;
}
