
import {
    Search,
    Plus,
    Building2,
    Monitor,
    ClipboardCheck,
    Filter,
    RotateCcw,
} from "lucide-react";

import type {
    InspectionStatus,
    InspectionType,
} from "@/types/inspection";

import type { Device } from "@/types/device";
import type { Customer } from "@/types/customer";

export type InspectionStatusFilter =
    "all" | InspectionStatus;

export type InspectionTypeFilter =
    "all" | InspectionType;

interface InspectionFiltersProps {
    search: string;
    status: InspectionStatusFilter;
    type: InspectionTypeFilter;
    customerId: string;
    deviceId: string;
    customers: Customer[];
    devices: Device[];
    onSearchChange: (value: string) => void;
    onStatusChange: (value: InspectionStatusFilter) => void;
    onTypeChange: (value: InspectionTypeFilter) => void;
    onCustomerChange: (value: string) => void;
    onDeviceChange: (value: string) => void;
    onResetFilters: () => void;
    onAddInspection: () => void;
}

const selectClassName =
    "w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-8 text-sm text-gray-700 outline-none transition-colors focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

const iconClassName =
    "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400";

export default function InspectionFilters({
    search,
    status,
    type,
    customerId,
    deviceId,
    customers,
    devices,
    onSearchChange,
    onStatusChange,
    onTypeChange,
    onCustomerChange,
    onDeviceChange,
    onResetFilters,
    onAddInspection,
}: InspectionFiltersProps) {

    // Show only devices belonging to the selected customer
    const availableDevices = devices.filter(
        (device) =>
            customerId === "all" ||
            device.customerId === customerId
    );

    const hasActiveFilters =
        search !== "" ||
        status !== "all" ||
        type !== "all" ||
        customerId !== "all" ||
        deviceId !== "all";

    function handleCustomerChange(value: string) {
        onCustomerChange(value);

        // Reset the selected device when the customer changes
        onDeviceChange("all");
    }

    return (
        <section
            aria-label="Prüfungen filtern"
            className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
        >
            {/* Search and add inspection */}
            <div className="flex flex-col gap-4 sm:flex-row">
                <div className="relative min-w-0 flex-1">
                    <Search
                        size={19}
                        aria-hidden="true"
                        className={iconClassName}
                    />

                    <input
                        type="search"
                        value={search}
                        onChange={(event) =>
                            onSearchChange(event.target.value)
                        }
                        placeholder="Prüfungen suchen..."
                        aria-label="Prüfungen suchen"
                        className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition-colors focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                </div>

                <button
                    type="button"
                    onClick={onAddInspection}
                    className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-orange-700"
                >
                    <Plus size={19} />
                    Neue Prüfung
                </button>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">

                {/* Customer filter */}
                <div className="relative min-w-0">
                    <Building2
                        size={18}
                        aria-hidden="true"
                        className={iconClassName}
                    />

                    <select
                        value={customerId}
                        onChange={(event) =>
                            handleCustomerChange(event.target.value)
                        }
                        aria-label="Nach Kunden filtern"
                        className={selectClassName}
                    >
                        <option value="all">
                            Alle Kunden
                        </option>

                        {customers.map((customer) => (
                            <option
                                key={customer.id}
                                value={customer.id}
                            >
                                {customer.companyName}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Device filter */}
                <div className="relative min-w-0">
                    <Monitor
                        size={18}
                        aria-hidden="true"
                        className={iconClassName}
                    />

                    <select
                        value={deviceId}
                        onChange={(event) =>
                            onDeviceChange(event.target.value)
                        }
                        aria-label="Nach Geräten filtern"
                        className={selectClassName}
                    >
                        <option value="all">
                            Alle Geräte
                        </option>

                        {availableDevices.map((device) => (
                            <option
                                key={device.id}
                                value={device.id}
                            >
                                {device.name} – {device.inventoryNumber}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Inspection type filter */}
                <div className="relative min-w-0">
                    <ClipboardCheck
                        size={18}
                        aria-hidden="true"
                        className={iconClassName}
                    />

                    <select
                        value={type}
                        onChange={(event) =>
                            onTypeChange(
                                event.target.value as InspectionTypeFilter
                            )
                        }
                        aria-label="Nach Prüfungsart filtern"
                        className={selectClassName}
                    >
                        <option value="all">
                            Alle Prüfungsarten
                        </option>

                        <option value="Erstprüfung">
                            Erstprüfung
                        </option>

                        <option value="Wiederholungsprüfung">
                            Wiederholungsprüfung
                        </option>

                        <option value="Nachprüfung">
                            Nachprüfung
                        </option>
                    </select>
                </div>

                {/* Inspection status filter */}
                <div className="relative min-w-0">
                    <Filter
                        size={18}
                        aria-hidden="true"
                        className={iconClassName}
                    />

                    <select
                        value={status}
                        onChange={(event) =>
                            onStatusChange(
                                event.target.value as InspectionStatusFilter
                            )
                        }
                        aria-label="Nach Prüfergebnis filtern"
                        className={selectClassName}
                    >
                        <option value="all">
                            Alle Ergebnisse
                        </option>

                        <option value="Bestanden">
                            Bestanden
                        </option>

                        <option value="Ausstehend">
                            Ausstehend
                        </option>

                        <option value="Nicht bestanden">
                            Nicht bestanden
                        </option>
                    </select>
                </div>
            </div>

            {/* Reset filters */}
            {hasActiveFilters && (
                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={onResetFilters}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-500 transition-colors hover:bg-orange-50 hover:text-orange-600"
                    >
                        <RotateCcw size={16} />
                        Filter zurücksetzen
                    </button>
                </div>
            )}
        </section>
    );
}
