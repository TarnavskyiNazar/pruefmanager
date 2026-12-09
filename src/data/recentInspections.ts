
import type { Inspection } from "@/types/inspection";

export const recentInspections: Inspection[] = [
  {
    id: "1",
    deviceName: "Dell Monitor",
    inventoryNumber: "INV-001",
    customer: "Muster GmbH",
    date: "2026-12-09",
    inspector: "Max Müller",
    status: "Bestanden",
  },
  {
    id: "2",
    deviceName: "Bosch Bohrmaschine",
    inventoryNumber: "INV-002",
    customer: "Technik Nord GmbH",
    date: "2026-12-08",
    inspector: "Thomas Weber",
    status: "Nicht bestanden",
  },
  {
    id: "3",
    deviceName: "HP Notebook",
    inventoryNumber: "INV-003",
    customer: "Digital Office GmbH",
    date: "2026-12-08",
    inspector: "Max Müller",
    status: "Bestanden",
  },
  {
    id: "4",
    deviceName: "Kaffeemaschine",
    inventoryNumber: "INV-004",
    customer: "Muster GmbH",
    date: "2026-12-07",
    inspector: "Anna Schmidt",
    status: "Bestanden",
  },
  {
    id: "5",
    deviceName: "Netzteil",
    inventoryNumber: "INV-005",
    customer: "Industrie West GmbH",
    date: "2026-12-07",
    inspector: "Thomas Weber",
    status: "Nicht bestanden",
  },
];
