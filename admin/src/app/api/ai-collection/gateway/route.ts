import { NextResponse } from "next/server";
import { z } from "zod";
import { getBillsInPeriod } from "@/features/ai-collection/server/loaders/get-bills-in-period";
import { collectWithGateway } from "@/features/ai-collection/server/services/collect-with-gateway";
import { officialPdfUrl } from "@/features/ai-collection/shared/utils/gateway-result";
import { matchPeriodBills } from "@/features/ai-collection/shared/utils/match-period-bills";
import { getCurrentAdmin } from "@/features/auth/server/lib/auth-server";

export const maxDuration = 300;

const requestSchema = z
  .object({
    startDate: z.iso.date(),
    endDate: z.iso.date(),
    mode: z.enum(["full", "status_check"]),
    sourcePdf: officialPdfUrl.optional(),
  })
  .refine((value) => value.startDate <= value.endDate);

export async function POST(request: Request) {
  if (!(await getCurrentAdmin())) {
    return NextResponse.json(
      { error: "管理者権限が必要です" },
      { status: 401 }
    );
  }
  try {
    const body = requestSchema.safeParse(await request.json());
    if (!body.success) {
      return NextResponse.json(
        { error: "日付または大分市の公式PDFのURLを確認してください" },
        { status: 400 }
      );
    }
    const { startDate, endDate, mode, sourcePdf } = body.data;
    const run = await collectWithGateway(startDate, endDate, mode, sourcePdf);
    if (mode === "status_check") {
      const match = matchPeriodBills(
        run,
        await getBillsInPeriod(startDate, endDate)
      );
      if (match.run.bills.length === 0) {
        return NextResponse.json(
          {
            error:
              "期間内の既存議案と一致する結果がありませんでした。議案番号と名前を確認してください",
          },
          { status: 422 }
        );
      }
      return NextResponse.json({ run: match.run, skipped: match.skipped });
    }
    return NextResponse.json({ run, skipped: 0 });
  } catch (error) {
    console.error("AI collection gateway failed:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "情報収集に失敗しました",
      },
      { status: 500 }
    );
  }
}
