import { AiCollectionPage } from "@/features/ai-collection/client/components/ai-collection-page";
import { GatewayCollectionPage } from "@/features/ai-collection/client/components/gateway-collection-page";
import { UsageGuide } from "@/features/ai-collection/server/components/usage-guide";
import { getExistingBillNumbers } from "@/features/ai-collection/server/loaders/get-existing-bill-names";
import { getRuns } from "@/features/ai-collection/server/loaders/get-runs";

export default async function AiCollectionRoute() {
  if (process.env.VERCEL) {
    const runs = await getRuns();
    return (
      <div className="container mx-auto space-y-8 py-8">
        <h1 className="text-2xl font-bold">AI情報収集</h1>
        <UsageGuide />
        <GatewayCollectionPage initialRuns={runs} />
      </div>
    );
  }

  const [runs, existingBillNumbers] = await Promise.all([
    getRuns(),
    getExistingBillNumbers(),
  ]);

  return (
    <div className="container mx-auto py-8">
      <h1 className="mb-8 text-2xl font-bold">AI情報収集</h1>
      <AiCollectionPage
        initialRuns={runs}
        existingBillNumbers={existingBillNumbers}
      />
    </div>
  );
}
