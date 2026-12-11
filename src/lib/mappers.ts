
import type {
    Customer as PrismaCustomer,
    Device as PrismaDevice,
    Inspection as PrismaInspection,
} from "@/generated/prisma/client";

import type {
    CustomerStatus as PrismaCustomerStatus,
    DeviceStatus as PrismaDeviceStatus,
    DeviceCategory as PrismaDeviceCategory,
    InspectionStatus as PrismaInspectionStatus,
    InspectionType as PrismaInspectionType,
} from "@/generated/prisma/enums";

import type {
    Customer,
    CustomerStatus,
} from "@/types/customer";

import type {
    Device,
    DeviceStatus,
    DeviceCategory,
} from "@/types/device";

import type {
    InspectionRecord,
    InspectionStatus,
    InspectionType,
} from "@/types/inspection";

// Customer status

export const customerStatusToFrontend: Record<
    PrismaCustomerStatus,
    CustomerStatus
> = {
    ACTIVE: "Aktiv",
    INACTIVE: "Inaktiv",
};

export const customerStatusToDatabase: Record<
    CustomerStatus,
    PrismaCustomerStatus
> = {
    Aktiv: "ACTIVE",
    Inaktiv: "INACTIVE",
};

// Device status

export const deviceStatusToFrontend: Record<
    PrismaDeviceStatus,
    DeviceStatus
> = {
    OPERATIONAL: "Betriebsbereit",
    INSPECTION_DUE: "Prüfung fällig",
    DEFECTIVE: "Defekt",
};

export const deviceStatusToDatabase: Record<
    DeviceStatus,
    PrismaDeviceStatus
> = {
    Betriebsbereit: "OPERATIONAL",
    "Prüfung fällig": "INSPECTION_DUE",
    Defekt: "DEFECTIVE",
};

// Device category

export const deviceCategoryToFrontend: Record<
    PrismaDeviceCategory,
    DeviceCategory
> = {
    IT_EQUIPMENT: "IT-Geräte",
    POWER_TOOLS: "Elektrowerkzeuge",
    OFFICE_EQUIPMENT: "Bürogeräte",
    PRODUCTION_EQUIPMENT: "Produktionsanlagen",
    OTHER: "Sonstige",
};

export const deviceCategoryToDatabase: Record<
    DeviceCategory,
    PrismaDeviceCategory
> = {
    "IT-Geräte": "IT_EQUIPMENT",
    Elektrowerkzeuge: "POWER_TOOLS",
    Bürogeräte: "OFFICE_EQUIPMENT",
    Produktionsanlagen: "PRODUCTION_EQUIPMENT",
    Sonstige: "OTHER",
};

// Inspection status

export const inspectionStatusToFrontend: Record<
    PrismaInspectionStatus,
    InspectionStatus
> = {
    PASSED: "Bestanden",
    PENDING: "Ausstehend",
    FAILED: "Nicht bestanden",
};

export const inspectionStatusToDatabase: Record<
    InspectionStatus,
    PrismaInspectionStatus
> = {
    Bestanden: "PASSED",
    Ausstehend: "PENDING",
    "Nicht bestanden": "FAILED",
};

// Inspection type

export const inspectionTypeToFrontend: Record<
    PrismaInspectionType,
    InspectionType
> = {
    INITIAL: "Erstprüfung",
    PERIODIC: "Wiederholungsprüfung",
    FOLLOW_UP: "Nachprüfung",
};

export const inspectionTypeToDatabase: Record<
    InspectionType,
    PrismaInspectionType
> = {
    Erstprüfung: "INITIAL",
    Wiederholungsprüfung: "PERIODIC",
    Nachprüfung: "FOLLOW_UP",
};

// Date helpers

export function formatDate(
    date: Date | null
): string {
    return date
        ? date.toISOString().slice(0, 10)
        : "";
}

export function parseDate(
    value: string
): Date | null {
    return value
        ? new Date(`${value}T00:00:00.000Z`)
        : null;
}

// Customer mapper

type CustomerWithCount = PrismaCustomer & {
    _count: {
        devices: number;
    };
};

export function mapCustomer(
    customer: CustomerWithCount
): Customer {
    return {
        id: customer.id,
        companyName: customer.companyName,
        contactPerson: customer.contactPerson,
        email: customer.email,
        phone: customer.phone,
        street: customer.street,
        postalCode: customer.postalCode,
        city: customer.city,
        status: customerStatusToFrontend[customer.status],
        deviceCount: customer._count.devices,
        createdAt: formatDate(customer.createdAt),
    };
}

// Device mapper

export function mapDevice(
    device: PrismaDevice
): Device {
    return {
        id: device.id,
        customerId: device.customerId,
        name: device.name,
        inventoryNumber: device.inventoryNumber,
        serialNumber: device.serialNumber,
        manufacturer: device.manufacturer,
        model: device.model,
        category: deviceCategoryToFrontend[device.category],
        location: device.location,
        lastInspection: formatDate(device.lastInspection),
        nextInspection: formatDate(device.nextInspection),
        status: deviceStatusToFrontend[device.status],
        notes: device.notes,
        createdAt: formatDate(device.createdAt),
    };
}

// Inspection mapper

export function mapInspection(
    inspection: PrismaInspection
): InspectionRecord {
    return {
        id: inspection.id,
        deviceId: inspection.deviceId,
        inspectionNumber: inspection.inspectionNumber,
        type: inspectionTypeToFrontend[inspection.type],
        inspectionDate: formatDate(
            inspection.inspectionDate
        ),
        nextInspectionDate: formatDate(
            inspection.nextInspectionDate
        ),
        inspector: inspection.inspector,
        status: inspectionStatusToFrontend[inspection.status],
        findings: inspection.findings,
        measures: inspection.measures,
        notes: inspection.notes,
        createdAt: formatDate(inspection.createdAt),
    };
}
