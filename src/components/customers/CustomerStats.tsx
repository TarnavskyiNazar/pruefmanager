
import {
    Building2,
    Users,
    Monitor,
} from "lucide-react";

import StatCard from "@/components/ui/StatCard";
import type { Customer } from "@/types/customer";

interface CustomerStatsProps {
    customers: Customer[];
}

export default function CustomerStats({
    customers,
}: CustomerStatsProps) {
    const totalCustomers = customers.length;

    const activeCustomers = customers.filter(
        (customer) => customer.status === "Aktiv"
    ).length;

    const totalDevices = customers.reduce(
        (sum, customer) => sum + customer.deviceCount,
        0
    );

    return (
        <section
            aria-label="Kundenstatistik"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
            <StatCard
                title="Kunden insgesamt"
                value={totalCustomers}
                description="Registrierte Kunden"
                icon={Building2}
                color="blue"
            />

            <StatCard
                title="Aktive Kunden"
                value={activeCustomers}
                description="Aktive Geschäftsbeziehungen"
                icon={Users}
                color="green"
            />

            <StatCard
                title="Geräte insgesamt"
                value={totalDevices}
                description="Zugeordnete Geräte"
                icon={Monitor}
                color="orange"
            />
        </section>
    );
}
