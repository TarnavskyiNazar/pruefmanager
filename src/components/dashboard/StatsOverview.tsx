import {
    Monitor,
    CircleCheck,
    Clock,
    CircleAlert,
} from "lucide-react";

import StatCard from "@/components/ui/StatCard";
import type { DashboardStats } from "@/lib/dashboard";

interface StatsOverviewProps {
    stats: DashboardStats;
}

export default function StatsOverview({
    stats,
}: StatsOverviewProps) {
    return (
        <section
            aria-label="Prüfstatistik"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
            <StatCard
                title="Geräte insgesamt"
                value={stats.totalDevices}
                description="Registrierte Geräte"
                icon={Monitor}
                color="blue"
            />

            <StatCard
                title="Bestanden"
                value={stats.passedInspections}
                description="Erfolgreiche Prüfungen"
                icon={CircleCheck}
                color="green"
            />

            <StatCard
                title="Ausstehend"
                value={stats.pendingInspections}
                description="Offene Prüfungen"
                icon={Clock}
                color="orange"
            />

            <StatCard
                title="Nicht bestanden"
                value={stats.failedInspections}
                description="Nicht bestandene Prüfungen"
                icon={CircleAlert}
                color="red"
            />
        </section>
    );
}