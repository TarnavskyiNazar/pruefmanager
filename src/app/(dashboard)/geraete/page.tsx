
"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, LoaderCircle } from "lucide-react";

import DashboardLayout from "@/components/layout/DashboardLayout";
import DeviceStats from "@/components/devices/DeviceStats";
import DeviceTable from "@/components/devices/DeviceTable";
import DeviceModal from "@/components/devices/DeviceModal";

import DeviceFilters, {
    type DeviceStatusFilter,
    type DeviceCategoryFilter,
} from "@/components/devices/DeviceFilters";

import {
    getDevices,
    createDevice,
    updateDevice,
    deleteDevice,
    type DevicePayload,
} from "@/lib/devices-api";

import { getCustomers } from "@/lib/customers-api";
import { ApiError } from "@/lib/api";

import type { Device } from "@/types/device";
import type { Customer } from "@/types/customer";

export default function DevicesPage() {
    const [devices, setDevices] = useState<Device[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);

    const [search, setSearch] = useState("");

    const [status, setStatus] =
        useState<DeviceStatusFilter>("all");

    const [category, setCategory] =
        useState<DeviceCategoryFilter>("all");

    const [customerId, setCustomerId] = useState("all");

    const [isModalOpen, setIsModalOpen] = useState(false);

    const [editingDevice, setEditingDevice] =
        useState<Device | undefined>();

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const [error, setError] = useState("");
    const [modalError, setModalError] = useState("");

    const [loadFailed, setLoadFailed] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);

    const mutationInProgress = useRef(false);

    // Load devices and customers from PostgreSQL

    useEffect(() => {
        const controller = new AbortController();

        async function loadData() {
            try {
                const [deviceData, customerData] =
                    await Promise.all([
                        getDevices(controller.signal),
                        getCustomers(controller.signal),
                    ]);

                if (!controller.signal.aborted) {
                    setDevices(deviceData);
                    setCustomers(customerData);
                    setLoadFailed(false);
                }
            } catch (error) {
                if (controller.signal.aborted) {
                    return;
                }

                setLoadFailed(true);

                setError(
                    error instanceof Error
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
        setError("");
        setIsLoading(true);
        setReloadKey((previous) => previous + 1);
    }

    // Customer lookup

    const customerNames = new Map(
        customers.map((customer) => [
            customer.id,
            customer.companyName,
        ])
    );

    // Search and filters

    const searchTerm = search.trim().toLowerCase();

    const filteredDevices = devices.filter((device) => {
        const customerName =
            customerNames.get(device.customerId) ?? "";

        const matchesSearch = [
            device.name,
            device.inventoryNumber,
            device.serialNumber,
            device.manufacturer,
            device.model,
            device.category,
            device.location,
            customerName,
        ].some((value) =>
            value.toLowerCase().includes(searchTerm)
        );

        const matchesStatus =
            status === "all" ||
            device.status === status;

        const matchesCategory =
            category === "all" ||
            device.category === category;

        const matchesCustomer =
            customerId === "all" ||
            device.customerId === customerId;

        return (
            matchesSearch &&
            matchesStatus &&
            matchesCategory &&
            matchesCustomer
        );
    });

    // Open create modal

    function handleAddDevice() {
        if (mutationInProgress.current) {
            return;
        }

        setError("");
        setModalError("");

        if (customers.length === 0) {
            setError(
                "Bitte legen Sie zuerst einen Kunden an."
            );
            return;
        }

        setEditingDevice(undefined);
        setIsModalOpen(true);
    }

    // Open edit modal

    function handleEditDevice(device: Device) {
        if (mutationInProgress.current) {
            return;
        }

        setError("");
        setModalError("");
        setEditingDevice(device);
        setIsModalOpen(true);
    }

    // Close modal

    function handleCloseModal() {
        if (mutationInProgress.current) {
            return;
        }

        setIsModalOpen(false);
        setEditingDevice(undefined);
        setModalError("");
    }

    // Create or update device

    async function handleSaveDevice(
        payload: DevicePayload
    ) {
        if (mutationInProgress.current) {
            return;
        }

        mutationInProgress.current = true;
        setIsSaving(true);
        setModalError("");

        try {
            const savedDevice = editingDevice
                ? await updateDevice(
                    editingDevice.id,
                    payload
                )
                : await createDevice(payload);

            setDevices((previousDevices) => {
                const deviceExists = previousDevices.some(
                    (item) => item.id === savedDevice.id
                );

                const updatedDevices = deviceExists
                    ? previousDevices.map((item) =>
                        item.id === savedDevice.id
                            ? savedDevice
                            : item
                    )
                    : [...previousDevices, savedDevice];

                return updatedDevices.sort((a, b) =>
                    a.name.localeCompare(b.name, "de")
                );
            });

            setIsModalOpen(false);
            setEditingDevice(undefined);
            setModalError("");
        } catch (error) {
            const message =
                error instanceof ApiError
                    ? error.details
                        .map((detail) => detail.message)
                        .join("\n") || error.message
                    : "Das Gerät konnte nicht gespeichert werden.";

            setModalError(message);
        } finally {
            mutationInProgress.current = false;
            setIsSaving(false);
        }
    }

    // Delete device

    async function handleDeleteDevice(id: string) {
        if (mutationInProgress.current) {
            return;
        }

        const device = devices.find(
            (item) => item.id === id
        );

        if (!device) {
            return;
        }

        const confirmed = window.confirm(
            `Möchten Sie "${device.name}" (${device.inventoryNumber}) wirklich löschen?`
        );

        if (!confirmed) {
            return;
        }

        mutationInProgress.current = true;
        setError("");
        setIsSaving(true);

        try {
            await deleteDevice(id);

            setDevices((previousDevices) =>
                previousDevices.filter(
                    (item) => item.id !== id
                )
            );
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Das Gerät konnte nicht gelöscht werden."
            );
        } finally {
            mutationInProgress.current = false;
            setIsSaving(false);
        }
    }

    return (
        <DashboardLayout
            title="Geräte"
            subtitle="Verwalten Sie Ihre Geräte"
        >
            <div className="space-y-6">
                {/* Page heading */}

                <section>
                    <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                        Geräteverwaltung
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 sm:text-base">
                        Verwalten Sie Ihre Geräte,
                        Kundenzuordnungen und Prüftermine
                        an einem zentralen Ort.
                    </p>
                </section>

                {/* Error message */}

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

                        {!loadFailed && (
                            <button
                                type="button"
                                onClick={() => setError("")}
                                className="font-medium hover:underline"
                            >
                                Schließen
                            </button>
                        )}
                    </div>
                )}

                {/* Loading state */}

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
                            Geräte werden geladen...
                        </p>
                    </div>
                ) : loadFailed ? (
                    <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-xl border border-gray-200 bg-white p-6">
                        <AlertCircle
                            size={32}
                            className="text-red-500"
                        />

                        <p className="text-center text-sm text-gray-500">
                            Die Daten konnten nicht geladen werden.
                        </p>

                        <button
                            type="button"
                            onClick={handleReload}
                            className="rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-orange-700"
                        >
                            Erneut versuchen
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Device statistics */}

                        <DeviceStats devices={devices} />

                        {/* Search and filters */}

                        <DeviceFilters
                            search={search}
                            status={status}
                            category={category}
                            customerId={customerId}
                            customers={customers}
                            onSearchChange={setSearch}
                            onStatusChange={setStatus}
                            onCategoryChange={setCategory}
                            onCustomerChange={setCustomerId}
                            onAddDevice={handleAddDevice}
                        />

                        {/* Mutation status */}

                        {isSaving && !isModalOpen && (
                            <div
                                role="status"
                                className="flex items-center gap-2 text-sm text-gray-500"
                            >
                                <LoaderCircle
                                    size={18}
                                    className="animate-spin text-orange-500"
                                />

                                Gerät wird gelöscht...
                            </div>
                        )}

                        {/* Device table */}

                        <DeviceTable
                            devices={filteredDevices}
                            customers={customers}
                            onEdit={handleEditDevice}
                            onDelete={handleDeleteDevice}
                        />
                    </>
                )}

                {/* Create and edit modal */}

                {isModalOpen && (
                    <DeviceModal
                        key={editingDevice?.id ?? "new"}
                        device={editingDevice}
                        customers={customers}
                        devices={devices}
                        isSaving={isSaving}
                        serverError={modalError}
                        onClose={handleCloseModal}
                        onSave={handleSaveDevice}
                    />
                )}
            </div>
        </DashboardLayout>
    );
}
