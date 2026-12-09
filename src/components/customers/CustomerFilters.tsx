
import { Search, Filter, Plus } from "lucide-react";

import type { CustomerStatus } from "@/types/customer";

export type CustomerStatusFilter = "all" | CustomerStatus;

interface CustomerFiltersProps {
    search: string;
    status: CustomerStatusFilter;
    onSearchChange: (value: string) => void;
    onStatusChange: (value: CustomerStatusFilter) => void;
    onAddCustomer: () => void;
}

export default function CustomerFilters({
    search,
    status,
    onSearchChange,
    onStatusChange,
    onAddCustomer,
}: CustomerFiltersProps) {
    return (
        <section
            aria-label="Kunden filtern"
            className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center"
        >
            {/* Search */}
            <div className="relative min-w-0 flex-1">
                <Search
                    size={19}
                    aria-hidden="true"
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                    type="search"
                    value={search}
                    onChange={(event) =>
                        onSearchChange(event.target.value)
                    }
                    placeholder="Kunden suchen..."
                    aria-label="Kunden suchen"
                    className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition-colors focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
            </div>

            {/* Status filter */}
            <div className="relative">
                <Filter
                    size={18}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <select
                    value={status}
                    onChange={(event) =>
                        onStatusChange(
                            event.target.value as CustomerStatusFilter
                        )
                    }
                    aria-label="Nach Kundenstatus filtern"
                    className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-8 text-sm text-gray-700 outline-none transition-colors focus:border-orange-500 focus:ring-2 focus:ring-orange-100 lg:w-44"
                >
                    <option value="all">
                        Alle Status
                    </option>

                    <option value="Aktiv">
                        Aktiv
                    </option>

                    <option value="Inaktiv">
                        Inaktiv
                    </option>
                </select>
            </div>

            {/* Add customer */}
            <button
                type="button"
                onClick={onAddCustomer}
                className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-orange-700"
            >
                <Plus size={19} />
                Neuer Kunde
            </button>
        </section>
    );
}
