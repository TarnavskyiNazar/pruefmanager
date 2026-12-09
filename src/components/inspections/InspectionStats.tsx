
import {
    ClipboardCheck,
    CircleCheck,
    Clock,
    CircleAlert,
} from "lucide-react";

import StatCard from "@/components/ui/StatCard";
import type { InspectionRecord } from "@/types/inspection";

interface InspectionStatsProps {
    inspections: InspectionRecord[];
}

export default function InspectionStats({
    inspections,
}: InspectionStatsProps) {
    const totalInspections = inspections.length;

    const passedInspections = inspections.filter(
        (inspection) => inspection.status === "Bestanden"
    ).length;

    const pendingInspections = inspections.filter(
        (inspection) => inspection.status === "Ausstehend"
    ).length;

    const failedInspections = inspections.filter(
        (inspection) => inspection.status === "Nicht bestanden"
    ).length;

    return (
        <section
            aria-label="Prüfungsstatistik"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
            <StatCard
                title="Prüfungen insgesamt"
                value={totalInspections}
                description="Erfasste Prüfungen"
                icon={ClipboardCheck}
                color="blue"
            />

            <StatCard
                title="Bestanden"
                value={passedInspections}
                description="Erfolgreiche Prüfungen"
                icon={CircleCheck}
                color="green"
            />

            <StatCard
                title="Ausstehend"
                value={pendingInspections}
                description="Offene Prüfungen"
                icon={Clock}
                color="orange"
            />

            <StatCard
                title="Nicht bestanden"
                value={failedInspections}
                description="Prüfungen mit negativem Ergebnis"
                icon={CircleAlert}
                color="red"
            />
        </section>
    );
}
