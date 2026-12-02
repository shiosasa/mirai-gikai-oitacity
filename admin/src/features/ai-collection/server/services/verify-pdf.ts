import "server-only";

import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { officialPdfUrl } from "../../shared/utils/gateway-result";

const MAX_PDF_BYTES = 25 * 1024 * 1024;
const MAX_PDF_PAGES = 300;

export async function readPdf(pdfUrl: string): Promise<{
  pages: string[];
  base64: string;
}> {
  const url = officialPdfUrl.parse(pdfUrl);
  const response = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    throw new Error(`公式PDFを取得できませんでした（${response.status}）`);
  }
  const reader = response.body?.getReader();
  if (!reader) throw new Error("公式PDFの内容を取得できませんでした");
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.length;
      if (length > MAX_PDF_BYTES) {
        await reader.cancel();
        throw new Error("PDFが大きすぎます（上限25MB）");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const data = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    data.set(chunk, offset);
    offset += chunk.length;
  }
  const base64 = Buffer.from(data).toString("base64");
  const document = getDocument({
    data,
    useSystemFonts: true,
  });
  try {
    const pdf = await document.promise;
    if (pdf.numPages > MAX_PDF_PAGES) {
      throw new Error("PDFのページ数が上限を超えています（上限300ページ）");
    }
    const pages: string[] = [];
    for (let page = 1; page <= pdf.numPages; page++) {
      const content = await (await pdf.getPage(page)).getTextContent();
      pages.push(
        content.items.map((item) => ("str" in item ? item.str : "")).join(" ")
      );
    }
    return { pages, base64 };
  } finally {
    await document.destroy();
  }
}
