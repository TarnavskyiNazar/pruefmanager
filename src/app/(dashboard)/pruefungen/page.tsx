"use client";

import { useEffect, useRef, useState } from "react";
import { LoaderCircle, AlertCircle, RefreshCw } from "lucide-react";

import DashboardLayout from "@/components/layout/DashboardLayout";
import InspectionStats from "@/components/inspections/InspectionStats";
import InspectionTable from "@/components/inspections/InspectionTable";
import InspectionModal from "@/components/inspections/InspectionModal";

import InspectionFilters, {
    type InspectionStatusFilter,
    type InspectionTypeFilter,
} from "@/components/inspections/InspectionFilters";

import {
    getInspections,
    createInspection,
    updateInspection,
    deleteInspection,
    type InspectionPayload,
} from "@/lib/inspections-api";

import { getDevices } from "@/lib/devices-api";
import { getCustomers } from "@/lib/customers-api";
import { ApiError } from "@/lib/api";

import type { InspectionRecord } from "@/types/inspection";
import type { Device } from "@/types/device";
import type { Customer } from "@/types/customer";

export default function InspectionsPage() {
    const [inspections, setInspections] = useState<InspectionRecord[]>([]);
    const [devices, setDevices] = useState<Device[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);

    const [isLoading, setIsLoading] = useState(true);
    const [isMutating, setIsMutating] = useState(false);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    const mutationRef = useRef(false);

    const [search, setSearch] = useState("");

    const [status, setStatus] =
        useState<InspectionStatusFilter>("all");

    const [type, setType] =
        useState<InspectionTypeFilter>("all");

    const [customerId, setCustomerId] = useState("all");
    const [deviceId, setDeviceId] = useState("all");

    const [isModalOpen, setIsModalOpen] = useState(false);

    const [editingInspection, setEditingInspection] =
        useState<InspectionRecord | undefined>(undefined);

    // Load inspections, devices and customers
    useEffect(() => {
        const controller = new AbortController();

        async function loadData() {
            try {
                const [inspectionData, deviceData, customerData] =
                    await Promise.all([
                        getInspections(controller.signal),
                        getDevices(controller.signal),
                        getCustomers(controller.signal),
                    ]);

                if (controller.signal.aborted) return;

                setInspections(inspectionData);
                setDevices(deviceData);
                setCustomers(customerData);
                setError("");
            } catch (error) {
                if (controller.signal.aborted) return;

                setError(
                    error instanceof ApiError
                        ? error.message
                        : "Die Daten konnten nicht geladen werden."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        }

        void loadData();

        return () => controller.abort();
    }, [reloadKey]);

    function handleReload() {
        if (mutationRef.current) return;

        setError("");
        setIsLoading(true);
        setReloadKey((previous) => previous + 1);
    }

    // Refresh related device information after a mutation
    async function refreshRelatedData() {
        try {
            const [deviceData, customerData] = await Promise.all([
                getDevices(),
                getCustomers(),
            ]);

            setDevices(deviceData);
            setCustomers(customerData);
        } catch {
            setError(
                "Die Änderung wurde gespeichert, aber die Gerätedaten konnten nicht aktualisiert werden. Bitte laden Sie die Daten erneut."
            );
        }
    }

    // Device and customer lookup
    const deviceMap = new Map(
        devices.map((device) => [device.id, device])
    );

    const customerMap = new Map(
        customers.map((customer) => [
            customer.id,
            customer.companyName,
        ])
    );

    // Search and filters
    const searchTerm = search.trim().toLowerCase();

    const filteredInspections = inspections.filter((inspection) => {
        const device = deviceMap.get(inspection.deviceId);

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
            status === "all" || inspection.status === status;

        const matchesType =
            type === "all" || inspection.type === type;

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
    });

    function handleResetFilters() {
        setSearch("");
        setStatus("all");
        setType("all");
        setCustomerId("all");
        setDeviceId("all");
    }

    function handleCustomerChange(id: string) {
        setCustomerId(id);
        setDeviceId("all");
    }

    function handleAddInspection() {
        if (isLoading || mutationRef.current) return;

        setEditingInspection(undefined);
        setIsModalOpen(true);
    }

    function handleEditInspection(inspection: InspectionRecord) {
        if (isLoading || mutationRef.current) return;

        setEditingInspection(inspection);
        setIsModalOpen(true);
    }

    function handleCloseModal() {
        setIsModalOpen(false);
        setEditingInspection(undefined);
    }

    // Create or update inspection
    async function handleSaveInspection(data: InspectionPayload) {
        if (mutationRef.current) {
            throw new Error("Eine Änderung wird bereits gespeichert.");
        }

        mutationRef.current = true;
        setIsMutating(true);
        setError("");

        try {
            const savedInspection = editingInspection
                ? await updateInspection(editingInspection.id, data)
                : await createInspection(data);

            setInspections((previous) => {
                const exists = previous.some(
                    (item) => item.id === savedInspection.id
                );

                if (exists) {
                    return previous.map((item) =>
                        item.id === savedInspection.id
                            ? savedInspection
                            : item
                    );
                }

                return [savedInspection, ...previous];
            });

            await refreshRelatedData();

            handleCloseModal();
        } finally {
            mutationRef.current = false;
            setIsMutating(false);
        }
    }

    // Delete inspection
    async function handleDeleteInspection(id: string) {
        if (isLoading || mutationRef.current) return;

        const inspection = inspections.find(
            (item) => item.id === id
        );

        if (!inspection) return;

        const confirmed = window.confirm(
            `Möchten Sie die Prüfung "${inspection.inspectionNumber}" wirklich löschen?`
        );

        if (!confirmed) return;

        mutationRef.current = true;
        setIsMutating(true);
        setError("");

        try {
            await deleteInspection(id);

            setInspections((previous) =>
                previous.filter((item) => item.id !== id)
            );

            await refreshRelatedData();
        } catch (error) {
            setError(
                error instanceof ApiError
                    ? error.message
                    : "Die Prüfung konnte nicht gelöscht werden."
            );
        } finally {
            mutationRef.current = false;
            setIsMutating(false);
        }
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
                        Planen, dokumentieren und verwalten Sie Ihre
                        Geräteprüfungen und Prüfergebnisse an einem
                        zentralen Ort.
                    </p>
                </section>

                {/* Error message */}
                {error && (
                    <div
                        role="alert"
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
                    >
                        <div className="flex min-w-0 items-start gap-3">
                            <AlertCircle
                                size={20}
                                className="shrink-0 text-red-600"
                            />

                            <p className="text-sm text-red-700">
                                {error}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleReload}
                            disabled={isLoading || isMutating}
                            className="flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                            <RefreshCw size={16} />
                            Erneut laden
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
                            className="animate-spin text-orange-600"
                        />

                        <p className="text-sm text-gray-500">
                            Prüfungen werden geladen...
                        </p>
                    </div>
                ) : (
                    <>
                        <InspectionStats inspections={inspections} />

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
                            onCustomerChange={handleCustomerChange}
                            onDeviceChange={setDeviceId}
                            onResetFilters={handleResetFilters}
                            onAddInspection={handleAddInspection}
                        />

                        {isMutating && !isModalOpen && (
                            <div
                                role="status"
                                className="flex items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm text-orange-700"
                            >
                                <LoaderCircle
                                    size={18}
                                    className="animate-spin"
                                />
                                Daten werden aktualisiert...
                            </div>
                        )}

                        <InspectionTable
                            inspections={filteredInspections}
                            devices={devices}
                            customers={customers}
                            onEdit={handleEditInspection}
                            onDelete={handleDeleteInspection}
                        />
                    </>
                )}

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