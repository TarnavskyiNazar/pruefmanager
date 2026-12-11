import Link from "next/link";
import { CalendarDays, ArrowRight } from "lucide-react";

import type {
    DashboardUpcomingInspection,
    UpcomingPriority,
} from "@/lib/dashboard";

interface UpcomingInspectionsProps {
    inspections: DashboardUpcomingInspection[];
}

const priorityStyles: Record<UpcomingPriority, string> = {
    Überfällig: "bg-red-100 text-red-700",
    Dringend: "bg-orange-100 text-orange-700",
    Geplant: "bg-blue-100 text-blue-700",
};

export default function UpcomingInspections({
    inspections,
}: UpcomingInspectionsProps) {
    return (
        <section className="flex min-w-0 flex-col rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            {/* Heading */}
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                        Anstehende Prüfungen
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Anstehende und überfällige Prüftermine
                    </p>
                </div>

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                    <CalendarDays size={23} />
                </div>
            </div>

            {/* Inspection list */}
            <div className="mt-5 flex-1 divide-y divide-gray-100">
                {inspections.length === 0 ? (
                    <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center">
                        <CalendarDays
                            size={36}
                            className="text-gray-300"
                        />

                        <p className="text-sm font-medium text-gray-700">
                            Keine anstehenden Prüfungen
                        </p>

                        <p className="text-xs text-gray-500">
                            Derzeit sind keine Prüftermine vorhanden.
                        </p>
                    </div>
                ) : (
                    inspections.map((inspection) => {
                        const date = new Date(
                            `${inspection.date}T00:00:00`
                        );

                        const day = date.toLocaleDateString("de-DE", {
                            day: "2-digit",
                        });

                        const month = date
                            .toLocaleDateString("de-DE", {
                                month: "short",
                            })
                            .replace(".", "")
                            .toUpperCase();

                        const year = date.getFullYear();

                        return (
                            <article
                                key={inspection.id}
                                className="flex flex-wrap items-center gap-3 py-4 sm:flex-nowrap"
                            >
                                {/* Date */}
                                <div
                                    className={`flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-lg ${inspection.priority === "Überfällig"
                                            ? "bg-red-50 text-red-700"
                                            : "bg-gray-100 text-gray-900"
                                        }`}
                                >
                                    <span className="text-xl font-bold">
                                        {day}
                                    </span>

                                    <span className="text-xs font-medium">
                                        {month}
                                    </span>

                                    <span className="text-[10px]">
                                        {year}
                                    </span>
                                </div>

                                {/* Inspection information */}
                                <div className="min-w-0 flex-1">
                                    <h3 className="wrap-break-word text-sm font-semibold text-gray-900">
                                        {inspection.title}
                                    </h3>

                                    <p className="mt-1 wrap-break-word text-xs text-gray-500">
                                        {inspection.customer}
                                    </p>

                                    <p className="mt-1 font-mono text-xs text-gray-500">
                                        {inspection.inventoryNumber}
                                    </p>
                                </div>

                                {/* Priority */}
                                <span
                                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${priorityStyles[inspection.priority]
                                        }`}
                                >
                                    {inspection.priority}
                                </span>
                            </article>
                        );
                    })
                )}
            </div>

            {/* Footer */}
            <div className="mt-4 border-t border-gray-200 pt-4">
                <Link
                    href="/geraete"
                    className="flex w-full items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium text-orange-600 transition-colors hover:bg-orange-50"
                >
                    Alle Geräte anzeigen
                    <ArrowRight size={17} />
                </Link>
            </div>
        </section>
    );
}