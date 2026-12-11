import Link from "next/link";

import {
    ClipboardCheck,
    ArrowRight,
    Monitor,
} from "lucide-react";

import StatusBadge from "@/components/ui/StatusBadge";
import type { Inspection } from "@/types/inspection";

interface RecentInspectionsProps {
    inspections: Inspection[];
}

function formatDate(date: string): string {
    return date
        ? date.split("-").reverse().join(".")
        : "—";
}

export default function RecentInspections({
    inspections,
}: RecentInspectionsProps) {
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

            {inspections.length === 0 ? (
                <div className="flex min-h-48 flex-col items-center justify-center gap-3 border-t border-gray-100 p-6 text-center">
                    <ClipboardCheck
                        size={36}
                        className="text-gray-300"
                    />

                    <p className="text-sm font-medium text-gray-700">
                        Keine abgeschlossenen Prüfungen
                    </p>

                    <p className="text-xs text-gray-500">
                        Abgeschlossene Prüfungen werden hier angezeigt.
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table
                        aria-label="Letzte Prüfungen"
                        className="w-full text-left text-sm"
                    >
                        <thead className="border-y border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                            <tr>
                                <th
                                    scope="col"
                                    className="whitespace-nowrap px-6 py-4"
                                >
                                    Gerät
                                </th>

                                <th
                                    scope="col"
                                    className="whitespace-nowrap px-6 py-4"
                                >
                                    Inventar-Nr.
                                </th>

                                <th
                                    scope="col"
                                    className="whitespace-nowrap px-6 py-4"
                                >
                                    Kunde
                                </th>

                                <th
                                    scope="col"
                                    className="whitespace-nowrap px-6 py-4"
                                >
                                    Prüfdatum
                                </th>

                                <th
                                    scope="col"
                                    className="whitespace-nowrap px-6 py-4"
                                >
                                    Prüfer
                                </th>

                                <th
                                    scope="col"
                                    className="whitespace-nowrap px-6 py-4"
                                >
                                    Status
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {inspections.map((inspection) => (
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
                                        {formatDate(inspection.date)}
                                    </td>

                                    <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                                        {inspection.inspector || "—"}
                                    </td>

                                    <td className="whitespace-nowrap px-6 py-4">
                                        <StatusBadge
                                            status={inspection.status}
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Footer */}
            <div className="border-t border-gray-200 p-4">
                <Link
                    href="/pruefungen"
                    className="flex w-full items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium text-orange-600 transition-colors hover:bg-orange-50"
                >
                    Alle Prüfungen anzeigen
                    <ArrowRight size={17} />
                </Link>
            </div>
        </section>
    );
}