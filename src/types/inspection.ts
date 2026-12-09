
export type InspectionStatus =
    | "Bestanden"
    | "Ausstehend"
    | "Nicht bestanden";

export type InspectionPriority =
    | "Dringend"
    | "Geplant";

// Dashboard: upcoming inspections
export interface UpcomingInspection {
    id: string;
    title: string;
    customer: string;
    date: string;
    deviceCount: number;
    priority: InspectionPriority;
}

// Dashboard: recent inspections
export interface Inspection {
    id: string;
    deviceName: string;
    inventoryNumber: string;
    customer: string;
    date: string;
    inspector: string;
    status: InspectionStatus;
}

// Inspection management
export type InspectionType =
    | "Erstprüfung"
    | "Wiederholungsprüfung"
    | "Nachprüfung";

export interface InspectionRecord {
    id: string;
    deviceId: string;
    inspectionNumber: string;
    type: InspectionType;
    inspectionDate: string;
    nextInspectionDate: string;
    inspector: string;
    status: InspectionStatus;
    findings: string;
    measures: string;
    notes: string;
    createdAt: string;
}
