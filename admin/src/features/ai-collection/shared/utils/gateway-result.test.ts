import { describe, expect, it } from "vitest";
import { officialPdfUrl, parseGatewayResult } from "./gateway-result";

const source = "https://www.city.oita.oita.jp/o186/shigikai/result.pdf";
const result = {
  bills: [
    {
      billNumber: "第1号",
      title: "議案",
      summary: "概要",
      status: "approved",
      statusNote: null,
      submitter: null,
      sourceUrls: [`${source}#page=1`],
    },
  ],
  factionStances: [],
  sources: [source],
};

function response(data: unknown = result) {
  return {
    status: "completed",
    output: [
      {
        type: "web_search_call",
        action: { sources: [{ url: source }] },
      },
      {
        type: "message",
        content: [{ type: "output_text", text: JSON.stringify(data) }],
      },
    ],
  };
}

function parse(value: unknown) {
  let id = 0;
  return parseGatewayResult(
    value,
    "2026-01-01",
    "2026-01-31",
    "full",
    () => `${++id}`,
    "2026-02-01T00:00:00Z"
  );
}

describe("Gateway検索結果", () => {
  it("検索結果にある公式資料を出典とする議案を取り込む", () => {
    const run = parse(response());
    expect(run.bills[0]).toMatchObject({
      id: "2",
      title: "議案",
      sourceUrls: [`${source}#page=1`],
    });
    expect(run.sources).toContain(source);
  });

  it("検索が実行されなかった結果を拒否する", () => {
    expect(() =>
      parse({ status: "completed", output: [response().output[1]] })
    ).toThrow("ウェブ検索");
  });

  it("議案を確認できなかった結果を成功扱いしない", () => {
    expect(() => parse(response({ ...result, bills: [] }))).toThrow(
      "PDFを読み取れていない可能性"
    );
  });

  it("検索されていない資料のURLを拒否する", () => {
    const data = {
      ...result,
      bills: [
        {
          ...result.bills[0],
          sourceUrls: ["https://www.city.oita.oita.jp/unseen.pdf"],
        },
      ],
    };
    expect(() => parse(response(data))).toThrow("検索結果で確認できない");
  });

  it("PDFを直接指定した場合は、その資料を出典として付ける", () => {
    const pdfResult = {
      bills: [
        {
          billNumber: "第1号",
          title: "議案",
          summary: "",
          status: "approved",
          statusNote: null,
          submitter: null,
        },
      ],
      factionStances: [],
    };
    const run = parseGatewayResult(
      {
        status: "completed",
        output: [
          {
            type: "message",
            content: [{ type: "output_text", text: JSON.stringify(pdfResult) }],
          },
        ],
      },
      "2026-01-01",
      "2026-01-31",
      "full",
      () => crypto.randomUUID(),
      "2026-02-01T00:00:00Z",
      source
    );
    expect(run.bills[0].sourceUrls).toEqual([source]);
    expect(run.sources).toEqual([source]);
  });

  it("資格情報を含むPDF URLを拒否する", () => {
    expect(() =>
      parseGatewayResult(
        response(),
        "2026-01-01",
        "2026-01-31",
        "full",
        () => crypto.randomUUID(),
        "2026-02-01T00:00:00Z",
        "https://user:password@www.city.oita.oita.jp/file.pdf"
      )
    ).toThrow();
  });

  it("不正なURLを検証エラーとして返す", () => {
    expect(officialPdfUrl.safeParse("not-a-url").success).toBe(false);
  });

  it("公式サイト以外と不正なステータスを拒否する", () => {
    expect(() =>
      parse(response({ ...result, sources: ["https://example.com/"] }))
    ).toThrow();
    expect(() =>
      parse(
        response({
          ...result,
          bills: [{ ...result.bills[0], status: "unknown" }],
        })
      )
    ).toThrow();
  });

  it("議案に対応しない賛否を拒否する", () => {
    expect(() =>
      parse(
        response({
          ...result,
          factionStances: [
            {
              billTitle: "別の議案",
              factionName: "会派",
              stanceType: "for",
              comment: null,
              sourceUrls: [source],
            },
          ],
        })
      )
    ).toThrow("議案と対応しない");
  });
});
