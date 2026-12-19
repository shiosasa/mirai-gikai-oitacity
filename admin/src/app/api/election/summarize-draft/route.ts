import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import {
  buildElectionPressSummaryPrompt,
  buildStructuredDraftFallback,
  parseElectionPressSummaryResponse,
} from "@/features/election/shared/utils/ai-draft";

const requestSchema = z.object({
  candidateName: z.string().trim().max(80).default(""),
  rawText: z.string().trim().min(1, "会見・報道テキストを入力してください"),
  sourceTitle: z.string().trim().max(160).optional(),
  sourceUrl: z.string().trim().max(500).optional(),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const json = await req.json().catch(() => null);
  const parsed = requestSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues.map((i) => i.message).join("、") },
      { status: 400 }
    );
  }

  const { candidateName, rawText, sourceTitle, sourceUrl } = parsed.data;
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      buildStructuredDraftFallback({ rawText, sourceTitle })
    );
  }

  try {
    const prompt = buildElectionPressSummaryPrompt({
      candidateName,
      rawText,
      sourceTitle,
      sourceUrl,
    });
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.2,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API status ${response.status}`);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content ?? "";
    const extracted = parseElectionPressSummaryResponse(content);
    if (!extracted) {
      return NextResponse.json(
        buildStructuredDraftFallback({ rawText, sourceTitle })
      );
    }

    return NextResponse.json({
      ...extracted,
      mode: "ai" as const,
    });
  } catch (error) {
    console.error("Election AI draft error:", error);
    return NextResponse.json(
      buildStructuredDraftFallback({ rawText, sourceTitle })
    );
  }
}
