
export type InspectionStatus =
  | "Bestanden"
  | "Ausstehend"
  | "Nicht bestanden";

export type InspectionPriority =
  | "Dringend"
  | "Geplant";

export interface UpcomingInspection {
  id: string;
  title: string;
  customer: string;
  date: string;
  deviceCount: number;
  priority: InspectionPriority;
}

export interface Inspection {
  id: string;
  deviceName: string;
  inventoryNumber: string;
  customer: string;
  date: string;
  inspector: string;
  status: InspectionStatus;
}
