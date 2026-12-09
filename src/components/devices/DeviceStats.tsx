
import {
    Monitor,
    CircleCheck,
    Clock,
    CircleAlert,
} from "lucide-react";

import StatCard from "@/components/ui/StatCard";
import type { Device } from "@/types/device";

interface DeviceStatsProps {
    devices: Device[];
}

export default function DeviceStats({
    devices,
}: DeviceStatsProps) {
    const totalDevices = devices.length;

    const operationalDevices = devices.filter(
        (device) => device.status === "Betriebsbereit"
    ).length;

    const dueDevices = devices.filter(
        (device) => device.status === "Prüfung fällig"
    ).length;

    const defectiveDevices = devices.filter(
        (device) => device.status === "Defekt"
    ).length;

    return (
        <section
            aria-label="Gerätestatistik"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
            <StatCard
                title="Geräte insgesamt"
                value={totalDevices}
                description="Registrierte Geräte"
                icon={Monitor}
                color="blue"
            />

            <StatCard
                title="Betriebsbereit"
                value={operationalDevices}
                description="Einsatzbereite Geräte"
                icon={CircleCheck}
                color="green"
            />

            <StatCard
                title="Prüfung fällig"
                value={dueDevices}
                description="Geräte mit Prüfbedarf"
                icon={Clock}
                color="orange"
            />

            <StatCard
                title="Defekt"
                value={defectiveDevices}
                description="Nicht einsatzbereite Geräte"
                icon={CircleAlert}
                color="red"
            />
        </section>
    );
}
