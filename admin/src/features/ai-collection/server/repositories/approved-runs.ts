import "server-only";

import { createAdminClient } from "@mirai-gikai/supabase";
import type { CollectionRun } from "../../shared/types";
import { approvedRunSchema } from "../../shared/utils/gateway-result";

export async function insertApprovedRun(
  value: unknown
): Promise<CollectionRun> {
  const run = approvedRunSchema.parse(value);
  const { error } = await createAdminClient()
    .from("ai_collection_runs")
    .insert({ id: run.id, created_at: run.createdAt, run });
  if (error)
    throw new Error(`収集履歴を保存できませんでした: ${error.message}`);
  return run;
}

export async function findApprovedRun(
  id: string
): Promise<CollectionRun | null> {
  const { data, error } = await createAdminClient()
    .from("ai_collection_runs")
    .select("run")
    .eq("id", id)
    .maybeSingle();
  if (error)
    throw new Error(`収集履歴を取得できませんでした: ${error.message}`);
  return data ? approvedRunSchema.parse(data.run) : null;
}

export async function listApprovedRuns(): Promise<CollectionRun[]> {
  const { data, error } = await createAdminClient()
    .from("ai_collection_runs")
    .select("run")
    .order("created_at", { ascending: false });
  if (error)
    throw new Error(`収集履歴を取得できませんでした: ${error.message}`);
  return data.map((item) => approvedRunSchema.parse(item.run));
}
