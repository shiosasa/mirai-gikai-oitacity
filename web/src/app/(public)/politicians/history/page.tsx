import { FormerOfficeHolders } from "@/features/politicians/server/components/former-office-holders";
export const revalidate = 3600;
export default function HistoryPage() {
  return <FormerOfficeHolders />;
}
