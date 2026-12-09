
import {
    ClipboardCheck,
    Monitor,
    Building2,
    CalendarDays,
    UserRound,
    Pencil,
    Trash2,
} from "lucide-react";

import StatusBadge from "@/components/ui/StatusBadge";

import type { InspectionRecord } from "@/types/inspection";
import type { Device } from "@/types/device";
import type { Customer } from "@/types/customer";

interface InspectionTableProps {
    inspections: InspectionRecord[];
    devices: Device[];
    customers: Customer[];
    onEdit: (inspection: InspectionRecord) => void;
    onDelete: (id: string) => void;
}

interface InspectionActionsProps {
    inspection: InspectionRecord;
    onEdit: (inspection: InspectionRecord) => void;
    onDelete: (id: string) => void;
}

function formatDate(date: string) {
    return date
        ? date.split("-").reverse().join(".")
        : "—";
}

// Reusable action buttons
function InspectionActions({
    inspection,
    onEdit,
    onDelete,
}: InspectionActionsProps) {
    return (
        <div className="flex items-center gap-2">
            <button
                type="button"
                onClick={() => onEdit(inspection)}
                aria-label={`${inspection.inspectionNumber} bearbeiten`}
                title="Bearbeiten"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-orange-100 hover:text-orange-600"
            >
                <Pencil size={18} />
            </button>

            <button
                type="button"
                onClick={() => onDelete(inspection.id)}
                aria-label={`${inspection.inspectionNumber} löschen`}
                title="Löschen"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-red-100 hover:text-red-600"
            >
                <Trash2 size={18} />
            </button>
        </div>
    );
}

// Mobile inspection card
function InspectionCard({
    inspection,
    device,
    customerName,
    onEdit,
    onDelete,
}: InspectionActionsProps & {
    device?: Device;
    customerName: string;
}) {
    return (
        <article className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">

            {/* Inspection heading */}
            <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                    <ClipboardCheck size={23} />
                </div>

                <div className="min-w-0 flex-1">
                    <h3 className="wrap-break-word font-semibold text-gray-900">
                        {inspection.inspectionNumber}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                        {inspection.type}
                    </p>
                </div>
            </div>

            {/* Inspection details */}
            <div className="mt-5 space-y-3 text-sm text-gray-600">
                <div className="flex items-start gap-3">
                    <Monitor
                        size={17}
                        className="mt-0.5 shrink-0 text-gray-400"
                    />

                    <div className="min-w-0">
                        <p className="wrap-break-word font-medium text-gray-700">
                            {device?.name ?? "Unbekanntes Gerät"}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                            {device?.inventoryNumber ?? "—"}
                        </p>
                    </div>
                </div>

                <div className="flex items-start gap-3">
                    <Building2
                        size={17}
                        className="mt-0.5 shrink-0 text-gray-400"
                    />

                    <span className="min-w-0 wrap-break-word">
                        {customerName}
                    </span>
                </div>

                <div className="flex items-start gap-3">
                    <CalendarDays
                        size={17}
                        className="mt-0.5 shrink-0 text-gray-400"
                    />

                    <div>
                        <p className="text-xs text-gray-500">
                            Prüfdatum
                        </p>

                        <p className="mt-1 font-medium text-gray-700">
                            {formatDate(inspection.inspectionDate)}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                            Nächste Prüfung:{" "}
                            {formatDate(
                                inspection.nextInspectionDate
                            )}
                        </p>
                    </div>
                </div>

                <div className="flex items-start gap-3">
                    <UserRound
                        size={17}
                        className="mt-0.5 shrink-0 text-gray-400"
                    />

                    <span className="min-w-0 wrap-break-word">
                        {inspection.inspector || "Nicht zugewiesen"}
                    </span>
                </div>
            </div>

            {/* Inspection findings */}
            {inspection.findings && (
                <div className="mt-4 rounded-lg bg-gray-50 p-3">
                    <p className="text-xs font-medium text-gray-500">
                        Prüfbefund
                    </p>

                    <p className="mt-1 wrap-break-word text-sm text-gray-700">
                        {inspection.findings}
                    </p>
                </div>
            )}

            {/* Status */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-gray-50 p-3">
                <span className="text-xs font-medium text-gray-600">
                    Prüfergebnis
                </span>

                <StatusBadge status={inspection.status} />
            </div>

            {/* Actions */}
            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                <span className="text-xs text-gray-400">
                    Aktionen
                </span>

                <InspectionActions
                    inspection={inspection}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            </div>
        </article>
    );
}

// Main component
export default function InspectionTable({
    inspections,
    devices,
    customers,
    onEdit,
    onDelete,
}: InspectionTableProps) {
    const deviceMap = new Map(
        devices.map((device) => [
            device.id,
            device,
        ])
    );

    const customerMap = new Map(
        customers.map((customer) => [
            customer.id,
            customer.companyName,
        ])
    );

    function getCustomerName(device?: Device) {
        if (!device) {
            return "Unbekannter Kunde";
        }

        return (
            customerMap.get(device.customerId) ??
            "Unbekannter Kunde"
        );
    }

    const sortedInspections = [...inspections].sort(
        (a, b) =>
            b.inspectionDate.localeCompare(a.inspectionDate)
    );

    return (
        <section className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

            {/* Heading */}
            <div className="flex items-center justify-between gap-4 p-4 sm:p-6">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                        Prüfungsübersicht
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Alle erfassten Prüfungen und Ergebnisse
                    </p>
                </div>

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                    <ClipboardCheck size={23} />
                </div>
            </div>

            {/* Empty state */}
            {inspections.length === 0 && (
                <div className="flex flex-col items-center justify-center border-t border-gray-200 px-6 py-12 text-center">
                    <ClipboardCheck
                        size={36}
                        className="mb-3 text-gray-300"
                    />

                    <p className="font-medium text-gray-700">
                        Keine Prüfungen gefunden
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                        Ändern Sie Ihre Suchkriterien oder
                        erstellen Sie eine neue Prüfung.
                    </p>
                </div>
            )}

            {inspections.length > 0 && (
                <>
                    {/* Mobile and tablet cards */}
                    <div className="grid grid-cols-1 gap-4 border-t border-gray-200 bg-gray-50 p-4 sm:grid-cols-2 xl:hidden">
                        {sortedInspections.map((inspection) => {
                            const device = deviceMap.get(
                                inspection.deviceId
                            );

                            return (
                                <InspectionCard
                                    key={inspection.id}
                                    inspection={inspection}
                                    device={device}
                                    customerName={getCustomerName(device)}
                                    onEdit={onEdit}
                                    onDelete={onDelete}
                                />
                            );
                        })}
                    </div>

                    {/* Desktop table */}
                    <div className="hidden overflow-x-auto xl:block">
                        <table
                            aria-label="Prüfungsübersicht"
                            className="w-full text-left text-sm"
                        >
                            <thead className="border-y border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                <tr>
                                    {[
                                        "Prüfung",
                                        "Gerät / Kunde",
                                        "Prüfdatum",
                                        "Prüfer",
                                        "Ergebnis",
                                        "Aktionen",
                                    ].map((heading) => (
                                        <th
                                            key={heading}
                                            scope="col"
                                            className="whitespace-nowrap px-6 py-4"
                                        >
                                            {heading}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {sortedInspections.map((inspection) => {
                                    const device = deviceMap.get(
                                        inspection.deviceId
                                    );

                                    return (
                                        <tr
                                            key={inspection.id}
                                            className="transition-colors hover:bg-gray-50"
                                        >
                                            {/* Inspection */}
                                            <td className="whitespace-nowrap px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
                                                        <ClipboardCheck size={20} />
                                                    </div>

                                                    <div>
                                                        <p className="font-semibold text-gray-900">
                                                            {inspection.inspectionNumber}
                                                        </p>

                                                        <p className="mt-1 text-xs text-gray-500">
                                                            {inspection.type}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Device and customer */}
                                            <td className="whitespace-nowrap px-6 py-4">
                                                <p className="font-medium text-gray-700">
                                                    {device?.name ??
                                                        "Unbekanntes Gerät"}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-500">
                                                    {device?.inventoryNumber ?? "—"}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-500">
                                                    {getCustomerName(device)}
                                                </p>
                                            </td>

                                            {/* Inspection dates */}
                                            <td className="whitespace-nowrap px-6 py-4">
                                                <p className="font-medium text-gray-700">
                                                    {formatDate(
                                                        inspection.inspectionDate
                                                    )}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-500">
                                                    Nächste:{" "}
                                                    {formatDate(
                                                        inspection.nextInspectionDate
                                                    )}
                                                </p>
                                            </td>

                                            {/* Inspector */}
                                            <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                                                {inspection.inspector || "—"}
                                            </td>

                                            {/* Result */}
                                            <td className="whitespace-nowrap px-6 py-4">
                                                <StatusBadge
                                                    status={inspection.status}
                                                />
                                            </td>

                                            {/* Actions */}
                                            <td className="whitespace-nowrap px-6 py-4">
                                                <InspectionActions
                                                    inspection={inspection}
                                                    onEdit={onEdit}
                                                    onDelete={onDelete}
                                                />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {/* Footer */}
            <div className="border-t border-gray-200 px-4 py-4 sm:px-6">
                <p className="text-sm text-gray-500">
                    {inspections.length}{" "}
                    {inspections.length === 1
                        ? "Prüfung"
                        : "Prüfungen"}{" "}
                    angezeigt
                </p>
            </div>
        </section>
    );
}
