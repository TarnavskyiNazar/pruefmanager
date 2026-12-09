
import {
    Search,
    Filter,
    Plus,
    Building2,
    Layers,
} from "lucide-react";

import type {
    DeviceStatus,
    DeviceCategory,
} from "@/types/device";

import type { Customer } from "@/types/customer";

export type DeviceStatusFilter = "all" | DeviceStatus;

export type DeviceCategoryFilter = "all" | DeviceCategory;

interface DeviceFiltersProps {
    search: string;
    status: DeviceStatusFilter;
    category: DeviceCategoryFilter;
    customerId: string;
    customers: Customer[];
    onSearchChange: (value: string) => void;
    onStatusChange: (value: DeviceStatusFilter) => void;
    onCategoryChange: (value: DeviceCategoryFilter) => void;
    onCustomerChange: (value: string) => void;
    onAddDevice: () => void;
}

const selectClassName =
    "w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-8 text-sm text-gray-700 outline-none transition-colors focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

const iconClassName =
    "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400";

export default function DeviceFilters({
    search,
    status,
    category,
    customerId,
    customers,
    onSearchChange,
    onStatusChange,
    onCategoryChange,
    onCustomerChange,
    onAddDevice,
}: DeviceFiltersProps) {
    return (
        <section
            aria-label="Geräte filtern"
            className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
        >
            {/* Search and add device */}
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
                        placeholder="Geräte suchen..."
                        aria-label="Geräte suchen"
                        className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition-colors focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                </div>

                <button
                    type="button"
                    onClick={onAddDevice}
                    className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-orange-700"
                >
                    <Plus size={19} />
                    Neues Gerät
                </button>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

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
                            onCustomerChange(event.target.value)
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

                {/* Category filter */}
                <div className="relative min-w-0">
                    <Layers
                        size={18}
                        aria-hidden="true"
                        className={iconClassName}
                    />

                    <select
                        value={category}
                        onChange={(event) =>
                            onCategoryChange(
                                event.target.value as DeviceCategoryFilter
                            )
                        }
                        aria-label="Nach Kategorie filtern"
                        className={selectClassName}
                    >
                        <option value="all">
                            Alle Kategorien
                        </option>

                        <option value="IT-Geräte">
                            IT-Geräte
                        </option>

                        <option value="Elektrowerkzeuge">
                            Elektrowerkzeuge
                        </option>

                        <option value="Bürogeräte">
                            Bürogeräte
                        </option>

                        <option value="Produktionsanlagen">
                            Produktionsanlagen
                        </option>

                        <option value="Sonstige">
                            Sonstige
                        </option>
                    </select>
                </div>

                {/* Status filter */}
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
                                event.target.value as DeviceStatusFilter
                            )
                        }
                        aria-label="Nach Gerätestatus filtern"
                        className={selectClassName}
                    >
                        <option value="all">
                            Alle Status
                        </option>

                        <option value="Betriebsbereit">
                            Betriebsbereit
                        </option>

                        <option value="Prüfung fällig">
                            Prüfung fällig
                        </option>

                        <option value="Defekt">
                            Defekt
                        </option>
                    </select>
                </div>
            </div>
        </section>
    );
}
