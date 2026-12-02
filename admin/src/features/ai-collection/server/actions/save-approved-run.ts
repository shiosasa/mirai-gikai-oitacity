"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import type { CollectionRun } from "../../shared/types";
import { insertApprovedRun } from "../repositories/approved-runs";

export async function saveApprovedRun(run: CollectionRun): Promise<void> {
  await requireAdmin();
  await insertApprovedRun(run);
  revalidatePath("/ai-collection");
}
