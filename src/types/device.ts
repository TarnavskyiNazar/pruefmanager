
export type DeviceStatus =
    | "Betriebsbereit"
    | "Prüfung fällig"
    | "Defekt";

export type DeviceCategory =
    | "IT-Geräte"
    | "Elektrowerkzeuge"
    | "Bürogeräte"
    | "Produktionsanlagen"
    | "Sonstige";

export interface Device {
    id: string;
    customerId: string;
    name: string;
    inventoryNumber: string;
    serialNumber: string;
    manufacturer: string;
    model: string;
    category: DeviceCategory;
    location: string;
    lastInspection: string;
    nextInspection: string;
    status: DeviceStatus;
    notes: string;
    createdAt: string;
}
