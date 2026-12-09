
import type { UpcomingInspection } from "@/types/inspection";

export const upcomingInspections: UpcomingInspection[] = [
  {
    id: "1",
    title: "Bürogeräte",
    customer: "Muster GmbH",
    date: "2026-12-10",
    deviceCount: 12,
    priority: "Dringend",
  },
  {
    id: "2",
    title: "Elektrische Werkzeuge",
    customer: "Technik Nord GmbH",
    date: "2026-12-11",
    deviceCount: 8,
    priority: "Geplant",
  },
  {
    id: "3",
    title: "Produktionsanlagen",
    customer: "Industrie West GmbH",
    date: "2026-12-14",
    deviceCount: 16,
    priority: "Geplant",
  },
  {
    id: "4",
    title: "IT-Ausstattung",
    customer: "Digital Office GmbH",
    date: "2026-12-16",
    deviceCount: 10,
    priority: "Geplant",
  },
];
