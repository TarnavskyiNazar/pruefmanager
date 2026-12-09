
"use client";

import { useState } from "react";

import DashboardLayout from "@/components/layout/DashboardLayout";
import CustomerStats from "@/components/customers/CustomerStats";
import CustomerTable from "@/components/customers/CustomerTable";
import CustomerModal from "@/components/customers/CustomerModal";

import CustomerFilters, {
    type CustomerStatusFilter,
} from "@/components/customers/CustomerFilters";

import { customers as initialCustomers } from "@/data/customers";
import type { Customer } from "@/types/customer";

export default function CustomersPage() {
    const [customers, setCustomers] =
        useState<Customer[]>(initialCustomers);

    const [search, setSearch] = useState("");

    const [status, setStatus] =
        useState<CustomerStatusFilter>("all");

    const [isModalOpen, setIsModalOpen] =
        useState(false);

    const [editingCustomer, setEditingCustomer] =
        useState<Customer | undefined>(undefined);

    // Search and filter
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
        setEditingCustomer(undefined);
        setIsModalOpen(true);
    }

    // Open edit modal
    function handleEditCustomer(customer: Customer) {
        setEditingCustomer(customer);
        setIsModalOpen(true);
    }

    // Close modal
    function handleCloseModal() {
        setIsModalOpen(false);
        setEditingCustomer(undefined);
    }

    // Create or update customer
    function handleSaveCustomer(customer: Customer) {
        setCustomers((previousCustomers) => {
            const customerExists = previousCustomers.some(
                (item) => item.id === customer.id
            );

            if (customerExists) {
                return previousCustomers.map((item) =>
                    item.id === customer.id
                        ? customer
                        : item
                );
            }

            return [customer, ...previousCustomers];
        });

        handleCloseModal();
    }

    // Delete customer
    function handleDeleteCustomer(id: string) {
        const customer = customers.find(
            (item) => item.id === id
        );

        if (!customer) {
            return;
        }

        const confirmed = window.confirm(
            `Möchten Sie "${customer.companyName}" wirklich löschen?`
        );

        if (!confirmed) {
            return;
        }

        setCustomers((previousCustomers) =>
            previousCustomers.filter(
                (item) => item.id !== id
            )
        );
    }

    return (
        <DashboardLayout
            title="Kunden"
            subtitle="Verwalten Sie Ihre Kunden"
        >
            <div className="space-y-6">

                {/* Page heading */}
                <section>
                    <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                        Kundenverwaltung
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 sm:text-base">
                        Verwalten Sie Ihre Kunden,
                        Kontaktdaten und zugeordneten Geräte
                        an einem zentralen Ort.
                    </p>
                </section>

                {/* Customer statistics */}
                <CustomerStats customers={customers} />

                {/* Search and filters */}
                <CustomerFilters
                    search={search}
                    status={status}
                    onSearchChange={setSearch}
                    onStatusChange={setStatus}
                    onAddCustomer={handleAddCustomer}
                />

                {/* Customer table */}
                <CustomerTable
                    customers={filteredCustomers}
                    onEdit={handleEditCustomer}
                    onDelete={handleDeleteCustomer}
                />

                {/* Create and edit modal */}
                {isModalOpen && (
                    <CustomerModal
                        key={editingCustomer?.id ?? "new"}
                        customer={editingCustomer}
                        onClose={handleCloseModal}
                        onSave={handleSaveCustomer}
                    />
                )}
            </div>
        </DashboardLayout>
    );
}
