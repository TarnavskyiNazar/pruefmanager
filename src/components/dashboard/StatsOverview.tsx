
import {
    Monitor,
    CircleCheck,
    Clock,
    CircleAlert,
} from "lucide-react";

import StatCard from "@/components/ui/StatCard";

export default function StatsOverview() {
    return (
        <section
            aria-label="Prüfstatistik"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
            <StatCard
                title="Geräte insgesamt"
                value={128}
                description="Registrierte Geräte"
                icon={Monitor}
                color="blue"
            />

            <StatCard
                title="Bestanden"
                value={96}
                description="Erfolgreiche Prüfungen"
                icon={CircleCheck}
                color="green"
            />

            <StatCard
                title="Ausstehend"
                value={24}
                description="Offene Prüfungen"
                icon={Clock}
                color="orange"
            />

            <StatCard
                title="Nicht bestanden"
                value={8}
                description="Geräte mit Mängeln"
                icon={CircleAlert}
                color="red"
            />
        </section>
    );
}
