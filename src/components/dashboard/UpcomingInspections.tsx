
import { CalendarDays, ArrowRight } from "lucide-react";

import { upcomingInspections } from "@/data/upcomingInspections";
import type { InspectionPriority } from "@/types/inspection";

const priorityStyles: Record<InspectionPriority, string> = {
    Dringend: "bg-red-100 text-red-700",
    Geplant: "bg-blue-100 text-blue-700",
};

export default function UpcomingInspections() {
    const sortedInspections = [...upcomingInspections].sort(
        (a, b) => a.date.localeCompare(b.date)
    );

    return (
        <section className="flex min-w-0 flex-col rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            {/* Heading */}
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                        Anstehende Prüfungen
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Die nächsten geplanten Prüftermine
                    </p>
                </div>

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                    <CalendarDays size={23} />
                </div>
            </div>

            {/* Inspection list */}
            <div className="mt-5 flex-1 divide-y divide-gray-100">
                {sortedInspections.map((inspection) => {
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

                    return (
                        <article
                            key={inspection.id}
                            className="flex flex-wrap items-center gap-3 py-4 sm:flex-nowrap"
                        >
                            {/* Date */}
                            <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg bg-gray-100">
                                <span className="text-xl font-bold text-gray-900">
                                    {day}
                                </span>

                                <span className="text-xs font-medium text-gray-500">
                                    {month}
                                </span>
                            </div>

                            {/* Inspection information */}
                            <div className="min-w-0 flex-1">
                                <h3 className="text-sm font-semibold text-gray-900">
                                    {inspection.title}
                                </h3>

                                <p className="mt-1 text-xs text-gray-500">
                                    {inspection.customer}
                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                    {inspection.deviceCount} Geräte
                                </p>
                            </div>

                            {/* Priority */}
                            <span
                                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${priorityStyles[inspection.priority]}`}
                            >
                                {inspection.priority}
                            </span>
                        </article>
                    );
                })}
            </div>

            {/* Footer */}
            <div className="mt-4 border-t border-gray-200 pt-4">
                <button
                    type="button"
                    disabled
                    className="flex w-full items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium text-orange-600 disabled:cursor-not-allowed"
                >
                    Alle Termine anzeigen
                    <ArrowRight size={17} />
                </button>
            </div>
        </section>
    );
}
