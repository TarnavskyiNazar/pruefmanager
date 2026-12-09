
import {
    Building2,
    Pencil,
    Trash2,
    Mail,
    Phone,
    MapPin,
    Monitor,
} from "lucide-react";

import type {
    Customer,
    CustomerStatus,
} from "@/types/customer";

interface CustomerTableProps {
    customers: Customer[];
    onEdit: (customer: Customer) => void;
    onDelete: (id: string) => void;
}

interface CustomerActionsProps {
    customer: Customer;
    onEdit: (customer: Customer) => void;
    onDelete: (id: string) => void;
}

// Customer status badge
function CustomerStatusBadge({
    status,
}: {
    status: CustomerStatus;
}) {
    const isActive = status === "Aktiv";

    return (
        <span
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${isActive
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-600"
                }`}
        >
            <span
                className={`h-2 w-2 rounded-full ${isActive
                        ? "bg-green-500"
                        : "bg-gray-400"
                    }`}
            />

            {status}
        </span>
    );
}

// Reusable action buttons
function CustomerActions({
    customer,
    onEdit,
    onDelete,
}: CustomerActionsProps) {
    return (
        <div className="flex items-center gap-2">
            <button
                type="button"
                onClick={() => onEdit(customer)}
                aria-label={`${customer.companyName} bearbeiten`}
                title="Bearbeiten"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-orange-100 hover:text-orange-600"
            >
                <Pencil size={18} />
            </button>

            <button
                type="button"
                onClick={() => onDelete(customer.id)}
                aria-label={`${customer.companyName} löschen`}
                title="Löschen"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-red-100 hover:text-red-600"
            >
                <Trash2 size={18} />
            </button>
        </div>
    );
}

// Mobile customer card
function CustomerCard({
    customer,
    onEdit,
    onDelete,
}: CustomerActionsProps) {
    return (
        <article className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">

            {/* Company information */}
            <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                    <Building2 size={22} />
                </div>

                <div className="min-w-0 flex-1">
                    <h3 className="wrap-break-word font-semibold text-gray-900">
                        {customer.companyName}
                    </h3>

                    <p className="mt-1 wrap-break-word text-sm text-gray-500">
                        {customer.contactPerson}
                    </p>
                </div>
            </div>

            {/* Contact information */}
            <div className="mt-5 space-y-3 text-sm text-gray-600">
                <div className="flex items-start gap-3">
                    <Mail
                        size={17}
                        className="mt-0.5 shrink-0 text-gray-400"
                    />

                    {customer.email ? (
                        <a
                            href={`mailto:${customer.email}`}
                            className="min-w-0 wrap-break-word hover:text-orange-600"
                        >
                            {customer.email}
                        </a>
                    ) : (
                        <span>Keine E-Mail angegeben</span>
                    )}
                </div>

                <div className="flex items-start gap-3">
                    <Phone
                        size={17}
                        className="mt-0.5 shrink-0 text-gray-400"
                    />

                    {customer.phone ? (
                        <a
                            href={`tel:${customer.phone.replace(/\s/g, "")}`}
                            className="min-w-0 wrap-break-word hover:text-orange-600"
                        >
                            {customer.phone}
                        </a>
                    ) : (
                        <span>Keine Telefonnummer angegeben</span>
                    )}
                </div>

                <div className="flex items-start gap-3">
                    <MapPin
                        size={17}
                        className="mt-0.5 shrink-0 text-gray-400"
                    />

                    <div className="min-w-0 wrap-break-word">
                        {customer.street ||
                            customer.postalCode ||
                            customer.city ? (
                            <>
                                <p>{customer.street}</p>

                                <p>
                                    {customer.postalCode}{" "}
                                    {customer.city}
                                </p>
                            </>
                        ) : (
                            <p>Keine Adresse angegeben</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Devices and status */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gray-50 p-3">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                    <Monitor
                        size={18}
                        className="text-gray-500"
                    />

                    {customer.deviceCount} Geräte
                </div>

                <CustomerStatusBadge
                    status={customer.status}
                />
            </div>

            {/* Actions */}
            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                <span className="text-xs text-gray-400">
                    Aktionen
                </span>

                <CustomerActions
                    customer={customer}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            </div>
        </article>
    );
}

// Main customer table
export default function CustomerTable({
    customers,
    onEdit,
    onDelete,
}: CustomerTableProps) {
    return (
        <section className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

            {/* Heading */}
            <div className="flex items-center justify-between gap-4 p-4 sm:p-6">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                        Kundenübersicht
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Alle registrierten Kunden
                    </p>
                </div>

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                    <Building2 size={23} />
                </div>
            </div>

            {/* Empty state */}
            {customers.length === 0 && (
                <div className="flex flex-col items-center justify-center border-t border-gray-200 px-6 py-12 text-center">
                    <Building2
                        size={36}
                        className="mb-3 text-gray-300"
                    />

                    <p className="font-medium text-gray-700">
                        Keine Kunden gefunden
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                        Ändern Sie Ihre Suchkriterien oder
                        erstellen Sie einen neuen Kunden.
                    </p>
                </div>
            )}

            {customers.length > 0 && (
                <>
                    {/* Mobile and tablet cards */}
                    <div className="grid grid-cols-1 gap-4 border-t border-gray-200 bg-gray-50 p-4 sm:grid-cols-2 xl:hidden">
                        {customers.map((customer) => (
                            <CustomerCard
                                key={customer.id}
                                customer={customer}
                                onEdit={onEdit}
                                onDelete={onDelete}
                            />
                        ))}
                    </div>

                    {/* Desktop table */}
                    <div className="hidden overflow-x-auto xl:block">
                        <table
                            aria-label="Kundenübersicht"
                            className="w-full text-left text-sm"
                        >
                            <thead className="border-y border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                <tr>
                                    <th scope="col" className="whitespace-nowrap px-6 py-4">
                                        Unternehmen
                                    </th>

                                    <th scope="col" className="whitespace-nowrap px-6 py-4">
                                        Kontakt
                                    </th>

                                    <th scope="col" className="whitespace-nowrap px-6 py-4">
                                        Standort
                                    </th>

                                    <th scope="col" className="whitespace-nowrap px-6 py-4">
                                        Geräte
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
                                {customers.map((customer) => (
                                    <tr
                                        key={customer.id}
                                        className="transition-colors hover:bg-gray-50"
                                    >
                                        {/* Company */}
                                        <td className="whitespace-nowrap px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
                                                    <Building2 size={20} />
                                                </div>

                                                <div>
                                                    <p className="font-semibold text-gray-900">
                                                        {customer.companyName}
                                                    </p>

                                                    <p className="mt-1 text-xs text-gray-500">
                                                        {customer.contactPerson}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Contact */}
                                        <td className="whitespace-nowrap px-6 py-4">
                                            <div className="space-y-2 text-xs text-gray-600">
                                                <div className="flex items-center gap-2">
                                                    <Mail size={14} />

                                                    {customer.email ? (
                                                        <a
                                                            href={`mailto:${customer.email}`}
                                                            className="hover:text-orange-600"
                                                        >
                                                            {customer.email}
                                                        </a>
                                                    ) : (
                                                        "—"
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <Phone size={14} />

                                                    {customer.phone ? (
                                                        <a
                                                            href={`tel:${customer.phone.replace(/\s/g, "")}`}
                                                            className="hover:text-orange-600"
                                                        >
                                                            {customer.phone}
                                                        </a>
                                                    ) : (
                                                        "—"
                                                    )}
                                                </div>
                                            </div>
                                        </td>

                                        {/* Address */}
                                        <td className="whitespace-nowrap px-6 py-4">
                                            <p className="font-medium text-gray-700">
                                                {customer.postalCode}{" "}
                                                {customer.city}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {customer.street}
                                            </p>
                                        </td>

                                        {/* Devices */}
                                        <td className="whitespace-nowrap px-6 py-4">
                                            <span className="rounded-lg bg-gray-100 px-3 py-1.5 font-medium text-gray-700">
                                                {customer.deviceCount}
                                            </span>
                                        </td>

                                        {/* Status */}
                                        <td className="whitespace-nowrap px-6 py-4">
                                            <CustomerStatusBadge
                                                status={customer.status}
                                            />
                                        </td>

                                        {/* Actions */}
                                        <td className="whitespace-nowrap px-6 py-4">
                                            <CustomerActions
                                                customer={customer}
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
                    {customers.length}{" "}
                    {customers.length === 1
                        ? "Kunde"
                        : "Kunden"}{" "}
                    angezeigt
                </p>
            </div>
        </section>
    );
}
