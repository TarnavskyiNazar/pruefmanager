
import {
    Monitor,
    Building2,
    MapPin,
    CalendarDays,
    Pencil,
    Trash2,
    CircleCheck,
    Clock,
    CircleAlert,
} from "lucide-react";

import type { Device, DeviceStatus } from "@/types/device";
import type { Customer } from "@/types/customer";

interface DeviceTableProps {
    devices: Device[];
    customers: Customer[];
    onEdit: (device: Device) => void;
    onDelete: (id: string) => void;
}

interface DeviceActionsProps {
    device: Device;
    onEdit: (device: Device) => void;
    onDelete: (id: string) => void;
}

const statusConfig = {
    Betriebsbereit: {
        className: "bg-green-100 text-green-700",
        icon: CircleCheck,
    },
    "Prüfung fällig": {
        className: "bg-orange-100 text-orange-700",
        icon: Clock,
    },
    Defekt: {
        className: "bg-red-100 text-red-700",
        icon: CircleAlert,
    },
};

function formatDate(date: string) {
    if (!date) {
        return "—";
    }

    return date.split("-").reverse().join(".");
}

// Device status
function DeviceStatusBadge({
    status,
}: {
    status: DeviceStatus;
}) {
    const config = statusConfig[status];
    const Icon = config.icon;

    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${config.className}`}
        >
            <Icon size={14} />
            {status}
        </span>
    );
}

// Reusable action buttons
function DeviceActions({
    device,
    onEdit,
    onDelete,
}: DeviceActionsProps) {
    return (
        <div className="flex items-center gap-2">
            <button
                type="button"
                onClick={() => onEdit(device)}
                aria-label={`${device.name} bearbeiten`}
                title="Bearbeiten"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-orange-100 hover:text-orange-600"
            >
                <Pencil size={18} />
            </button>

            <button
                type="button"
                onClick={() => onDelete(device.id)}
                aria-label={`${device.name} löschen`}
                title="Löschen"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-red-100 hover:text-red-600"
            >
                <Trash2 size={18} />
            </button>
        </div>
    );
}

// Mobile device card
function DeviceCard({
    device,
    customerName,
    onEdit,
    onDelete,
}: DeviceActionsProps & {
    customerName: string;
}) {
    return (
        <article className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">

            {/* Device information */}
            <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                    <Monitor size={22} />
                </div>

                <div className="min-w-0 flex-1">
                    <h3 className="wrap-break-word font-semibold text-gray-900">
                        {device.name}
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                        {device.inventoryNumber}
                    </p>

                    <p className="mt-1 wrap-break-word text-sm text-gray-600">
                        {device.manufacturer} {device.model}
                    </p>
                </div>
            </div>

            {/* Device details */}
            <div className="mt-5 space-y-3 text-sm text-gray-600">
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
                    <MapPin
                        size={17}
                        className="mt-0.5 shrink-0 text-gray-400"
                    />

                    <span className="min-w-0 wrap-break-word">
                        {device.location || "Kein Standort angegeben"}
                    </span>
                </div>

                <div className="flex items-start gap-3">
                    <CalendarDays
                        size={17}
                        className="mt-0.5 shrink-0 text-gray-400"
                    />

                    <div>
                        <p className="text-xs text-gray-500">
                            Nächste Prüfung
                        </p>

                        <p className="mt-1 font-medium text-gray-700">
                            {formatDate(device.nextInspection)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Category and status */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gray-50 p-3">
                <span className="text-xs font-medium text-gray-600">
                    {device.category}
                </span>

                <DeviceStatusBadge status={device.status} />
            </div>

            {/* Actions */}
            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                <span className="text-xs text-gray-400">
                    Aktionen
                </span>

                <DeviceActions
                    device={device}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            </div>
        </article>
    );
}

// Main component
export default function DeviceTable({
    devices,
    customers,
    onEdit,
    onDelete,
}: DeviceTableProps) {
    const customerNames = new Map(
        customers.map((customer) => [
            customer.id,
            customer.companyName,
        ])
    );

    function getCustomerName(customerId: string) {
        return (
            customerNames.get(customerId) ??
            "Unbekannter Kunde"
        );
    }

    return (
        <section className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

            {/* Heading */}
            <div className="flex items-center justify-between gap-4 p-4 sm:p-6">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                        Geräteübersicht
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Alle registrierten Geräte
                    </p>
                </div>

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                    <Monitor size={23} />
                </div>
            </div>

            {/* Empty state */}
            {devices.length === 0 && (
                <div className="flex flex-col items-center justify-center border-t border-gray-200 px-6 py-12 text-center">
                    <Monitor
                        size={36}
                        className="mb-3 text-gray-300"
                    />

                    <p className="font-medium text-gray-700">
                        Keine Geräte gefunden
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                        Ändern Sie Ihre Suchkriterien oder
                        erstellen Sie ein neues Gerät.
                    </p>
                </div>
            )}

            {devices.length > 0 && (
                <>
                    {/* Mobile and tablet cards */}
                    <div className="grid grid-cols-1 gap-4 border-t border-gray-200 bg-gray-50 p-4 sm:grid-cols-2 xl:hidden">
                        {devices.map((device) => (
                            <DeviceCard
                                key={device.id}
                                device={device}
                                customerName={getCustomerName(
                                    device.customerId
                                )}
                                onEdit={onEdit}
                                onDelete={onDelete}
                            />
                        ))}
                    </div>

                    {/* Desktop table */}
                    <div className="hidden overflow-x-auto xl:block">
                        <table
                            aria-label="Geräteübersicht"
                            className="w-full text-left text-sm"
                        >
                            <thead className="border-y border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                <tr>
                                    <th scope="col" className="whitespace-nowrap px-6 py-4">
                                        Gerät
                                    </th>

                                    <th scope="col" className="whitespace-nowrap px-6 py-4">
                                        Kunde
                                    </th>

                                    <th scope="col" className="whitespace-nowrap px-6 py-4">
                                        Kategorie
                                    </th>

                                    <th scope="col" className="whitespace-nowrap px-6 py-4">
                                        Nächste Prüfung
                                    </th>

                                    <th scope="col" className="whitespace-nowrap px-6 py-4">
                                        Status
                                    </th>

                                    <th scope="col" className="whitespace-nowrap px-6 py-4">
                                        Aktionen
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {devices.map((device) => (
                                    <tr
                                        key={device.id}
                                        className="transition-colors hover:bg-gray-50"
                                    >
                                        {/* Device */}
                                        <td className="whitespace-nowrap px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
                                                    <Monitor size={20} />
                                                </div>

                                                <div>
                                                    <p className="font-semibold text-gray-900">
                                                        {device.name}
                                                    </p>

                                                    <p className="mt-1 text-xs text-gray-500">
                                                        {device.inventoryNumber}
                                                    </p>

                                                    <p className="mt-1 text-xs text-gray-500">
                                                        {device.manufacturer}{" "}
                                                        {device.model}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Customer */}
                                        <td className="whitespace-nowrap px-6 py-4">
                                            <p className="font-medium text-gray-700">
                                                {getCustomerName(
                                                    device.customerId
                                                )}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {device.location || "—"}
                                            </p>
                                        </td>

                                        {/* Category */}
                                        <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                                            {device.category}
                                        </td>

                                        {/* Inspection date */}
                                        <td className="whitespace-nowrap px-6 py-4">
                                            <p className="font-medium text-gray-700">
                                                {formatDate(
                                                    device.nextInspection
                                                )}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                Letzte:{" "}
                                                {formatDate(
                                                    device.lastInspection
                                                )}
                                            </p>
                                        </td>

                                        {/* Status */}
                                        <td className="whitespace-nowrap px-6 py-4">
                                            <DeviceStatusBadge
                                                status={device.status}
                                            />
                                        </td>

                                        {/* Actions */}
                                        <td className="whitespace-nowrap px-6 py-4">
                                            <DeviceActions
                                                device={device}
                                                onEdit={onEdit}
                                                onDelete={onDelete}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {/* Footer */}
            <div className="border-t border-gray-200 px-4 py-4 sm:px-6">
                <p className="text-sm text-gray-500">
                    {devices.length}{" "}
                    {devices.length === 1
                        ? "Gerät"
                        : "Geräte"}{" "}
                    angezeigt
                </p>
            </div>
        </section>
    );
}
