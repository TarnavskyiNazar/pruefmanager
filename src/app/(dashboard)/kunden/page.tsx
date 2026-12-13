
"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, LoaderCircle } from "lucide-react";

import DashboardLayout from "@/components/layout/DashboardLayout";
import CustomerStats from "@/components/customers/CustomerStats";
import CustomerFilters, {
    type CustomerStatusFilter,
} from "@/components/customers/CustomerFilters";
import CustomerTable from "@/components/customers/CustomerTable";
import CustomerModal from "@/components/customers/CustomerModal";

import {
    getCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    type CustomerPayload,
} from "@/lib/customers-api";

import { ApiError } from "@/lib/api";

import type { Customer } from "@/types/customer";

export default function CustomersPage() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] =
        useState<CustomerStatusFilter>("all");

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] =
        useState<Customer | undefined>();

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");
    const [modalError, setModalError] = useState("");

    const mutationInProgress = useRef(false);

    // Load customers from PostgreSQL

    useEffect(() => {
        const controller = new AbortController();

        async function loadCustomers() {
            try {
                const data = await getCustomers(
                    controller.signal
                );

                if (!controller.signal.aborted) {
                    setCustomers(data);
                }
            } catch (error) {
                if (controller.signal.aborted) {
                    return;
                }

                setError(
                    error instanceof Error
                        ? error.message
                        : "Die Kunden konnten nicht geladen werden."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        }

        void loadCustomers();

        return () => controller.abort();
    }, []);

    // Filter customers

    const searchTerm = search.trim().toLowerCase();

    const filteredCustomers = customers.filter((customer) => {
        const matchesSearch = [
            customer.companyName,
            customer.contactPerson,
            customer.email,
            customer.phone,
            customer.city,
            customer.postalCode,
            customer.street,
        ].some((value) =>
            value.toLowerCase().includes(searchTerm)
        );

        const matchesStatus =
            status === "all" ||
            customer.status === status;

        return matchesSearch && matchesStatus;
    });

    // Open create modal

    function handleAddCustomer() {
        if (mutationInProgress.current) {
            return;
        }

        setError("");
        setModalError("");
        setEditingCustomer(undefined);
        setIsModalOpen(true);
    }

    // Open edit modal

    function handleEditCustomer(customer: Customer) {
        if (mutationInProgress.current) {
            return;
        }

        setError("");
        setModalError("");
        setEditingCustomer(customer);
        setIsModalOpen(true);
    }

    // Close modal

    function handleCloseModal() {
        if (mutationInProgress.current) {
            return;
        }

        setIsModalOpen(false);
        setEditingCustomer(undefined);
        setModalError("");
    }

    // Create or update customer

    async function handleSaveCustomer(
        payload: CustomerPayload
    ) {
        if (mutationInProgress.current) {
            return;
        }

        mutationInProgress.current = true;
        setIsSaving(true);
        setModalError("");

        try {
            const savedCustomer = editingCustomer
                ? await updateCustomer(
                    editingCustomer.id,
                    payload
                )
                : await createCustomer(payload);

            setCustomers((previous) => {
                const exists = previous.some(
                    (item) => item.id === savedCustomer.id
                );

                const updated = exists
                    ? previous.map((item) =>
                        item.id === savedCustomer.id
                            ? savedCustomer
                            : item
                    )
                    : [...previous, savedCustomer];

                return updated.sort((a, b) =>
                    a.companyName.localeCompare(
                        b.companyName,
                        "de"
                    )
                );
            });

            setIsModalOpen(false);
            setEditingCustomer(undefined);
            setModalError("");
        } catch (error) {
            const message =
                error instanceof ApiError
                    ? error.details
                        .map((detail) => detail.message)
                        .join("\n") || error.message
                    : "Der Kunde konnte nicht gespeichert werden.";

            setModalError(message);
        } finally {
            mutationInProgress.current = false;
            setIsSaving(false);
        }
    }

    // Delete customer

    async function handleDeleteCustomer(id: string) {
        if (mutationInProgress.current) {
            return;
        }

        const customer = customers.find(
            (item) => item.id === id
        );

        if (!customer) {
            return;
        }

        if (customer.deviceCount > 0) {
            setError(
                "Der Kunde kann nicht gelöscht werden, da ihm noch Geräte zugeordnet sind."
            );

            return;
        }

        const confirmed = window.confirm(
            `Möchten Sie "${customer.companyName}" wirklich löschen?`
        );

        if (!confirmed) {
            return;
        }

        mutationInProgress.current = true;
        setError("");
        setIsSaving(true);

        try {
            await deleteCustomer(id);

            setCustomers((previous) =>
                previous.filter((item) => item.id !== id)
            );
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Der Kunde konnte nicht gelöscht werden."
            );
        } finally {
            mutationInProgress.current = false;
            setIsSaving(false);
        }
    }

    return (
        <DashboardLayout
            title="Kunden"
            subtitle="Verwalten Sie Ihre Kunden"
        >
            <div className="space-y-6">
                <section>
                    <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                        Kundenverwaltung
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 sm:text-base">
                        Verwalten Sie Ihre Kunden,
                        Kontaktdaten und zugeordneten Geräte.
                    </p>
                </section>

                {error && (
                    <div
                        role="alert"
                        className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >
                        <AlertCircle
                            size={20}
                            className="mt-0.5 shrink-0"
                        />

                        <p className="flex-1 whitespace-pre-line">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={() => setError("")}
                            className="font-medium hover:underline"
                        >
                            Schließen
                        </button>
                    </div>
                )}

                {isLoading ? (
                    <div
                        role="status"
                        className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white"
                    >
                        <LoaderCircle
                            size={32}
                            className="animate-spin text-orange-500"
                        />

                        <p className="text-sm text-gray-500">
                            Kunden werden geladen...
                        </p>
                    </div>
                ) : (
                    <>
                        <CustomerStats customers={customers} />

                        <CustomerFilters
                            search={search}
                            status={status}
                            onSearchChange={setSearch}
                            onStatusChange={setStatus}
                            onAddCustomer={handleAddCustomer}
                        />

                        <CustomerTable
                            customers={filteredCustomers}
                            onEdit={handleEditCustomer}
                            onDelete={handleDeleteCustomer}
                        />
                    </>
                )}

                {isModalOpen && (
                    <CustomerModal
                        key={editingCustomer?.id ?? "new"}
                        customer={editingCustomer}
                        isSaving={isSaving}
                        serverError={modalError}
                        onClose={handleCloseModal}
                        onSave={handleSaveCustomer}
                    />
                )}
            </div>
        </DashboardLayout>
    );
}
