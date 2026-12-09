
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatsOverview from "@/components/dashboard/StatsOverview";
import InspectionChart from "@/components/dashboard/InspectionChart";
import UpcomingInspections from "@/components/dashboard/UpcomingInspections";
import RecentInspections from "@/components/dashboard/RecentInspections";

export default function Home() {
  return (
    <DashboardLayout
      title="Übersicht"
      subtitle="Verwalten Sie Ihre Prüfungen"
    >
      <div className="space-y-6">
        <section>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Willkommen im PrüfManager
          </h1>

          <p className="mt-2 text-sm text-gray-500 sm:text-base">
            Hier finden Sie alle wichtigen Informationen zu Ihren
            Kunden, Geräten und Prüfungen auf einen Blick.
          </p>
        </section>

        <StatsOverview />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <InspectionChart />
          <UpcomingInspections />
        </div>

        <RecentInspections />
      </div>
    </DashboardLayout>
  );
}
