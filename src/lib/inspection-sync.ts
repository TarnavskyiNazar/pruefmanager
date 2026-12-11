
import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import type { DeviceStatus } from "@/generated/prisma/enums";

// Get today's date in the German time zone

function getToday(): Date {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Berlin",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date());

    const year = parts.find(
        (part) => part.type === "year"
    )?.value;

    const month = parts.find(
        (part) => part.type === "month"
    )?.value;

    const day = parts.find(
        (part) => part.type === "day"
    )?.value;

    return new Date(
        `${year}-${month}-${day}T00:00:00.000Z`
    );
}

// Synchronize a device with its latest completed inspection

export async function syncDeviceInspection(
    tx: Prisma.TransactionClient,
    deviceId: string
): Promise<void> {
    const latestInspection = await tx.inspection.findFirst({
        where: {
            deviceId,
            status: {
                in: ["PASSED", "FAILED"],
            },
        },

        orderBy: [
            { inspectionDate: "desc" },
            { createdAt: "desc" },
            { id: "desc" },
        ],
    });

    // No completed inspections available

    if (!latestInspection) {
        await tx.device.update({
            where: {
                id: deviceId,
            },

            data: {
                lastInspection: null,
                nextInspection: null,
                status: "INSPECTION_DUE",
            },
        });

        return;
    }

    const today = getToday();

    let status: DeviceStatus;

    // Failed inspection

    if (latestInspection.status === "FAILED") {
        status = "DEFECTIVE";
    }

    // Passed inspection without a valid future inspection date

    else if (
        !latestInspection.nextInspectionDate ||
        latestInspection.nextInspectionDate <= today
    ) {
        status = "INSPECTION_DUE";
    }

    // Passed inspection with a valid future inspection date

    else {
        status = "OPERATIONAL";
    }

    // Update device inspection information

    await tx.device.update({
        where: {
            id: deviceId,
        },

        data: {
            lastInspection: latestInspection.inspectionDate,

            nextInspection:
                latestInspection.nextInspectionDate,

            status,
        },
    });
}

// Synchronize multiple devices without duplicate updates

export async function syncDevicesInspection(
    tx: Prisma.TransactionClient,
    deviceIds: string[]
): Promise<void> {
    const uniqueDeviceIds = [...new Set(deviceIds)].sort();

    for (const deviceId of uniqueDeviceIds) {
        await syncDeviceInspection(tx, deviceId);
    }
}
