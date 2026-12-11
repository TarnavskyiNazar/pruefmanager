
import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";

import {
    CustomerStatus,
    DeviceStatus,
    DeviceCategory,
    InspectionStatus,
    InspectionType,
} from "../src/generated/prisma/enums";

import { customers } from "../src/data/customers";
import { devices } from "../src/data/devices";
import { inspections } from "../src/data/inspections";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    throw new Error("DATABASE_URL is not defined.");
}

const adapter = new PrismaPg({
    connectionString,
});

const prisma = new PrismaClient({
    adapter,
});

// Customer status mapping
const customerStatusMap = {
    Aktiv: CustomerStatus.ACTIVE,
    Inaktiv: CustomerStatus.INACTIVE,
} as const;

// Device status mapping
const deviceStatusMap = {
    Betriebsbereit: DeviceStatus.OPERATIONAL,
    "Prüfung fällig": DeviceStatus.INSPECTION_DUE,
    Defekt: DeviceStatus.DEFECTIVE,
} as const;

// Device category mapping
const deviceCategoryMap = {
    "IT-Geräte": DeviceCategory.IT_EQUIPMENT,
    Elektrowerkzeuge: DeviceCategory.POWER_TOOLS,
    Bürogeräte: DeviceCategory.OFFICE_EQUIPMENT,
    Produktionsanlagen: DeviceCategory.PRODUCTION_EQUIPMENT,
    Sonstige: DeviceCategory.OTHER,
} as const;

// Inspection status mapping
const inspectionStatusMap = {
    Bestanden: InspectionStatus.PASSED,
    Ausstehend: InspectionStatus.PENDING,
    "Nicht bestanden": InspectionStatus.FAILED,
} as const;

// Inspection type mapping
const inspectionTypeMap = {
    Erstprüfung: InspectionType.INITIAL,
    Wiederholungsprüfung: InspectionType.PERIODIC,
    Nachprüfung: InspectionType.FOLLOW_UP,
} as const;

// Convert optional date strings to Date or null
function parseDate(value: string): Date | null {
    if (!value) {
        return null;
    }

    return new Date(`${value}T00:00:00.000Z`);
}

async function main() {
    console.log("Starting database seed...");

    await prisma.$transaction(async (tx) => {

        // 1. Seed customers
        console.log("Seeding customers...");

        for (const customer of customers) {
            await tx.customer.upsert({
                where: {
                    id: customer.id,
                },

                update: {},

                create: {
                    id: customer.id,
                    companyName: customer.companyName,
                    contactPerson: customer.contactPerson,
                    email: customer.email,
                    phone: customer.phone,
                    street: customer.street,
                    postalCode: customer.postalCode,
                    city: customer.city,
                    status: customerStatusMap[customer.status],
                    createdAt: new Date(customer.createdAt),
                },
            });
        }

        // 2. Seed devices
        console.log("Seeding devices...");

        for (const device of devices) {
            await tx.device.upsert({
                where: {
                    id: device.id,
                },

                update: {},

                create: {
                    id: device.id,
                    customerId: device.customerId,
                    name: device.name,
                    inventoryNumber: device.inventoryNumber,
                    serialNumber: device.serialNumber,
                    manufacturer: device.manufacturer,
                    model: device.model,
                    category: deviceCategoryMap[device.category],
                    location: device.location,
                    lastInspection: parseDate(device.lastInspection),
                    nextInspection: parseDate(device.nextInspection),
                    status: deviceStatusMap[device.status],
                    notes: device.notes,
                    createdAt: new Date(device.createdAt),
                },
            });
        }

        // 3. Seed inspections
        console.log("Seeding inspections...");

        for (const inspection of inspections) {
            await tx.inspection.upsert({
                where: {
                    id: inspection.id,
                },

                update: {},

                create: {
                    id: inspection.id,
                    deviceId: inspection.deviceId,
                    inspectionNumber: inspection.inspectionNumber,
                    type: inspectionTypeMap[inspection.type],
                    inspectionDate: new Date(
                        `${inspection.inspectionDate}T00:00:00.000Z`
                    ),
                    nextInspectionDate: parseDate(
                        inspection.nextInspectionDate
                    ),
                    inspector: inspection.inspector,
                    status: inspectionStatusMap[inspection.status],
                    findings: inspection.findings,
                    measures: inspection.measures,
                    notes: inspection.notes,
                    createdAt: new Date(inspection.createdAt),
                },
            });
        }

    }, {
        maxWait: 10000,
        timeout: 60000,
    });

    // Verify database records
    const [
        customerCount,
        deviceCount,
        inspectionCount,
    ] = await Promise.all([
        prisma.customer.count(),
        prisma.device.count(),
        prisma.inspection.count(),
    ]);

    console.log("-----------------------------");
    console.log("Database seeded successfully!");
    console.log(`Customers: ${customerCount}`);
    console.log(`Devices: ${deviceCount}`);
    console.log(`Inspections: ${inspectionCount}`);
    console.log("-----------------------------");
}

main()
    .catch((error) => {
        console.error("Database seed failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
