
import {
    ClipboardCheck,
    ArrowRight,
    Monitor,
} from "lucide-react";

import { recentInspections } from "@/data/recentInspections";
import StatusBadge from "@/components/ui/StatusBadge";

export default function RecentInspections() {
    const sortedInspections = [...recentInspections].sort(
        (a, b) => b.date.localeCompare(a.date)
    );

    return (
        <section className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            {/* Heading */}
            <div className="flex items-center justify-between gap-4 p-6">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                        Letzte Prüfungen
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Übersicht der zuletzt durchgeführten Prüfungen
                    </p>
                </div>

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                    <ClipboardCheck size={23} />
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table
                    aria-label="Letzte Prüfungen"
                    className="w-full text-left text-sm"
                >
                    <thead className="border-y border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        <tr>
                            <th scope="col" className="whitespace-nowrap px-6 py-4">
                                Gerät
                            </th>

                            <th scope="col" className="whitespace-nowrap px-6 py-4">
                                Inventar-Nr.
                            </th>

                            <th scope="col" className="whitespace-nowrap px-6 py-4">
                                Kunde
                            </th>

                            <th scope="col" className="whitespace-nowrap px-6 py-4">
                                Prüfdatum
                            </th>

                            <th scope="col" className="whitespace-nowrap px-6 py-4">
                                Prüfer
                            </th>

                            <th scope="col" className="whitespace-nowrap px-6 py-4">
                                Status
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                        {sortedInspections.map((inspection) => (
                            <tr
                                key={inspection.id}
                                className="transition-colors hover:bg-gray-50"
                            >
                                <td className="whitespace-nowrap px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-600">
                                            <Monitor size={18} />
                                        </div>

                                        <span className="font-medium text-gray-900">
                                            {inspection.deviceName}
                                        </span>
                                    </div>
                                </td>

                                <td className="whitespace-nowrap px-6 py-4 font-mono text-xs text-gray-600">
                                    {inspection.inventoryNumber}
                                </td>

                                <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                                    {inspection.customer}
                                </td>

                                <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                                    {new Date(
                                        `${inspection.date}T00:00:00`
                                    ).toLocaleDateString("de-DE")}
                                </td>

                                <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                                    {inspection.inspector}
                                </td>

                                <td className="whitespace-nowrap px-6 py-4">
                                    <StatusBadge status={inspection.status} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 p-4">
                <button
                    type="button"
                    disabled
                    className="flex w-full items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium text-orange-600 disabled:cursor-not-allowed"
                >
                    Alle Prüfungen anzeigen
                    <ArrowRight size={17} />
                </button>
            </div>
        </section>
    );
}
