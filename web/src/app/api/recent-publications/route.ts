import { findRecentPublications } from "@/features/new-posts/server/repositories/publication-repository";

export const revalidate = 3600;

export async function GET() {
  return Response.json(await findRecentPublications(), {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
