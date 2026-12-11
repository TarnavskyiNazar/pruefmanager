import type { Customer } from "@/types/customer";
import type { Device } from "@/types/device";

import type {
    Inspection,
    InspectionRecord,
} from "@/types/inspection";

export interface DashboardStats {
    totalCustomers: number;
    totalDevices: number;
    totalInspections: number;
    passedInspections: number;
    pendingInspections: number;
    failedInspections: number;
    successRate: number;
}

export type UpcomingPriority =
    | "Überfällig"
    | "Dringend"
    | "Geplant";

export interface DashboardUpcomingInspection {
    id: string;
    deviceId: string;
    title: string;
    customer: string;
    inventoryNumber: string;
    date: string;
    priority: UpcomingPriority;
}

export interface DashboardData {
    stats: DashboardStats;
    upcomingInspections: DashboardUpcomingInspection[];
    recentInspections: Inspection[];
}

function getTodayDate(): string {
    return new Intl.DateTimeFormat("sv-SE", {
        timeZone: "Europe/Berlin",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());
}

function getDaysUntil(
    date: string,
    today: string
): number {
    const targetDate = new Date(
        `${date}T00:00:00.000Z`
    );

    const currentDate = new Date(
        `${today}T00:00:00.000Z`
    );

    return Math.round(
        (targetDate.getTime() - currentDate.getTime()) /
            (1000 * 60 * 60 * 24)
    );
}

function getPriority(
    date: string,
    today: string
): UpcomingPriority {
    const daysUntil = getDaysUntil(date, today);

    if (daysUntil < 0) {
        return "Überfällig";
    }

    if (daysUntil <= 7) {
        return "Dringend";
    }

    return "Geplant";
}



export function buildDashboardData(
    customers: Customer[],
    devices: Device[],
    inspections: InspectionRecord[],
    today = getTodayDate()
): DashboardData {
    // Customer and device lookup
    const customerMap = new Map(
        customers.map((customer) => [
            customer.id,
            customer.companyName,
        ])
    );

    const deviceMap = new Map(
        devices.map((device) => [
            device.id,
            device,
        ])
    );

    // Inspection statistics
    const totalInspections = inspections.length;

    const passedInspections = inspections.filter(
        (inspection) =>
            inspection.status === "Bestanden"
    ).length;

    const pendingInspections = inspections.filter(
        (inspection) =>
            inspection.status === "Ausstehend"
    ).length;

    const failedInspections = inspections.filter(
        (inspection) =>
            inspection.status === "Nicht bestanden"
    ).length;

    const successRate =
        totalInspections > 0
            ? (passedInspections / totalInspections) * 100
            : 0;

    const stats: DashboardStats = {
        totalCustomers: customers.length,
        totalDevices: devices.length,
        totalInspections,
        passedInspections,
        pendingInspections,
        failedInspections,
        successRate,
    };

    // Find the next planned inspection per device
    const pendingDates = new Map<string, string>();

    for (const inspection of inspections) {
        if (
            inspection.status !== "Ausstehend" ||
            !inspection.inspectionDate
        ) {
            continue;
        }

        const existingDate = pendingDates.get(
            inspection.deviceId
        );

        if (
            !existingDate ||
            inspection.inspectionDate < existingDate
        ) {
            pendingDates.set(
                inspection.deviceId,
                inspection.inspectionDate
            );
        }
    }

    // Upcoming and overdue inspections
    const upcomingInspections: DashboardUpcomingInspection[] =
        devices.flatMap((device) => {
            const dates = [
                device.nextInspection,
                pendingDates.get(device.id) ?? "",
            ]
                .filter(Boolean)
                .sort();

            const date = dates[0];

            if (!date) {
                return [];
            }

            return [
                {
                    id: device.id,
                    deviceId: device.id,
                    title: device.name,
                    customer:
                        customerMap.get(device.customerId) ??
                        "Unbekannter Kunde",
                    inventoryNumber: device.inventoryNumber,
                    date,
                    priority: getPriority(date, today),
                },
            ];
        })
        .sort(
            (a, b) =>
                a.date.localeCompare(b.date) ||
                a.title.localeCompare(b.title, "de-DE")
        )
        .slice(0, 5);

    // Last five completed inspections
    const recentInspections: Inspection[] = inspections
        .filter(
            (inspection) =>
                inspection.status !== "Ausstehend"
        )
        .sort(
            (a, b) =>
                b.inspectionDate.localeCompare(
                    a.inspectionDate
                ) ||
                b.createdAt.localeCompare(a.createdAt) ||
                b.id.localeCompare(a.id)
        )
        .slice(0, 5)
        .map((inspection) => {
            const device = deviceMap.get(
                inspection.deviceId
            );

            return {
                id: inspection.id,
                deviceName:
                    device?.name ?? "Unbekanntes Gerät",
                inventoryNumber:
                    device?.inventoryNumber ?? "—",
                customer: device
                    ? customerMap.get(device.customerId) ??
                      "Unbekannter Kunde"
                    : "Unbekannter Kunde",
                date: inspection.inspectionDate,
                inspector: inspection.inspector,
                status: inspection.status,
            };
        });

    return {
        stats,
        upcomingInspections,
        recentInspections,
    };
}