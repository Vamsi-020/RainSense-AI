import { DashboardView } from "@/components/dashboard/DashboardView";
import { getDashboardData } from "@/services/monitoring-service";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  let initialData = undefined;
  try {
    initialData = await getDashboardData({
      rainRange: "24h",
      tankRange: "7d",
    });
  } catch {
    initialData = undefined;
  }

  return <DashboardView initialData={initialData} />;
}
