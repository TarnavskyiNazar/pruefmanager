
"use client";

import { useState } from "react";

import DashboardLayout from "@/components/layout/DashboardLayout";
import InspectionStats from "@/components/inspections/InspectionStats";
import InspectionTable from "@/components/inspections/InspectionTable";
import InspectionModal from "@/components/inspections/InspectionModal";

import InspectionFilters, {
    type InspectionStatusFilter,
    type InspectionTypeFilter,
} from "@/components/inspections/InspectionFilters";

import { inspections as initialInspections } from "@/data/inspections";
import { devices } from "@/data/devices";
import { customers } from "@/data/customers";

import type { InspectionRecord } from "@/types/inspection";

export default function InspectionsPage() {
    const [inspections, setInspections] =
        useState<InspectionRecord[]>(initialInspections);

    const [search, setSearch] = useState("");

    const [status, setStatus] =
        useState<InspectionStatusFilter>("all");

    const [type, setType] =
        useState<InspectionTypeFilter>("all");

    const [customerId, setCustomerId] =
        useState("all");

    const [deviceId, setDeviceId] =
        useState("all");

    const [isModalOpen, setIsModalOpen] =
        useState(false);

    const [editingInspection, setEditingInspection] =
        useState<InspectionRecord | undefined>(undefined);

    // Device and customer lookup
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

    // Search and filters
    const searchTerm = search.trim().toLowerCase();

    const filteredInspections = inspections.filter(
        (inspection) => {
            const device = deviceMap.get(
                inspection.deviceId
            );

            const customerName = device
                ? customerMap.get(device.customerId) ?? ""
                : "";

            const matchesSearch = [
                inspection.inspectionNumber,
                inspection.type,
                inspection.inspector,
                inspection.status,
                inspection.findings,
                inspection.measures,
                inspection.notes,
                device?.name ?? "",
                device?.inventoryNumber ?? "",
                customerName,
            ].some((value) =>
                value.toLowerCase().includes(searchTerm)
            );

            const matchesStatus =
                status === "all" ||
                inspection.status === status;

            const matchesType =
                type === "all" ||
                inspection.type === type;

            const matchesCustomer =
                customerId === "all" ||
                device?.customerId === customerId;

            const matchesDevice =
                deviceId === "all" ||
                inspection.deviceId === deviceId;

            return (
                matchesSearch &&
                matchesStatus &&
                matchesType &&
                matchesCustomer &&
                matchesDevice
            );
        }
    );

    // Reset all filters
    function handleResetFilters() {
        setSearch("");
        setStatus("all");
        setType("all");
        setCustomerId("all");
        setDeviceId("all");
    }

    // Open create modal
    function handleAddInspection() {
        setEditingInspection(undefined);
        setIsModalOpen(true);
    }

    // Open edit modal
    function handleEditInspection(
        inspection: InspectionRecord
    ) {
        setEditingInspection(inspection);
        setIsModalOpen(true);
    }

    // Close modal
    function handleCloseModal() {
        setIsModalOpen(false);
        setEditingInspection(undefined);
    }

    // Create or update inspection
    function handleSaveInspection(
        inspection: InspectionRecord
    ) {
        setInspections((previousInspections) => {
            const inspectionExists =
                previousInspections.some(
                    (item) => item.id === inspection.id
                );

            if (inspectionExists) {
                return previousInspections.map((item) =>
                    item.id === inspection.id
                        ? inspection
                        : item
                );
            }

            return [
                inspection,
                ...previousInspections,
            ];
        });

        handleCloseModal();
    }

    // Delete inspection
    function handleDeleteInspection(id: string) {
        const inspection = inspections.find(
            (item) => item.id === id
        );

        if (!inspection) {
            return;
        }

        const confirmed = window.confirm(
            `Möchten Sie die Prüfung "${inspection.inspectionNumber}" wirklich löschen?`
        );

        if (!confirmed) {
            return;
        }

        setInspections((previousInspections) =>
            previousInspections.filter(
                (item) => item.id !== id
            )
        );
    }

    return (
        <DashboardLayout
            title="Prüfungen"
            subtitle="Verwalten Sie Ihre Prüfungen"
        >
            <div className="space-y-6">

                {/* Page heading */}
                <section>
                    <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                        Prüfungsverwaltung
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 sm:text-base">
                        Planen, dokumentieren und verwalten
                        Sie Ihre Geräteprüfungen und
                        Prüfergebnisse an einem zentralen Ort.
                    </p>
                </section>

                {/* Inspection statistics */}
                <InspectionStats
                    inspections={inspections}
                />

                {/* Search and filters */}
                <InspectionFilters
                    search={search}
                    status={status}
                    type={type}
                    customerId={customerId}
                    deviceId={deviceId}
                    customers={customers}
                    devices={devices}
                    onSearchChange={setSearch}
                    onStatusChange={setStatus}
                    onTypeChange={setType}
                    onCustomerChange={setCustomerId}
                    onDeviceChange={setDeviceId}
                    onResetFilters={handleResetFilters}
                    onAddInspection={handleAddInspection}
                />

                {/* Inspection table */}
                <InspectionTable
                    inspections={filteredInspections}
                    devices={devices}
                    customers={customers}
                    onEdit={handleEditInspection}
                    onDelete={handleDeleteInspection}
                />

                {/* Create and edit modal */}
                {isModalOpen && (
                    <InspectionModal
                        key={editingInspection?.id ?? "new"}
                        inspection={editingInspection}
                        inspections={inspections}
                        devices={devices}
                        customers={customers}
                        onClose={handleCloseModal}
                        onSave={handleSaveInspection}
                    />
                )}
            </div>
        </DashboardLayout>
    );
}
