
"use client";

import { useState } from "react";

import DashboardLayout from "@/components/layout/DashboardLayout";
import DeviceStats from "@/components/devices/DeviceStats";
import DeviceTable from "@/components/devices/DeviceTable";
import DeviceModal from "@/components/devices/DeviceModal";

import DeviceFilters, {
    type DeviceStatusFilter,
    type DeviceCategoryFilter,
} from "@/components/devices/DeviceFilters";

import { devices as initialDevices } from "@/data/devices";
import { customers } from "@/data/customers";

import type { Device } from "@/types/device";

export default function DevicesPage() {
    const [devices, setDevices] =
        useState<Device[]>(initialDevices);

    const [search, setSearch] = useState("");

    const [status, setStatus] =
        useState<DeviceStatusFilter>("all");

    const [category, setCategory] =
        useState<DeviceCategoryFilter>("all");

    const [customerId, setCustomerId] =
        useState("all");

    const [isModalOpen, setIsModalOpen] =
        useState(false);

    const [editingDevice, setEditingDevice] =
        useState<Device | undefined>(undefined);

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
        setEditingDevice(undefined);
        setIsModalOpen(true);
    }

    // Open edit modal
    function handleEditDevice(device: Device) {
        setEditingDevice(device);
        setIsModalOpen(true);
    }

    // Close modal
    function handleCloseModal() {
        setIsModalOpen(false);
        setEditingDevice(undefined);
    }

    // Create or update device
    function handleSaveDevice(device: Device) {
        setDevices((previousDevices) => {
            const deviceExists = previousDevices.some(
                (item) => item.id === device.id
            );

            if (deviceExists) {
                return previousDevices.map((item) =>
                    item.id === device.id
                        ? device
                        : item
                );
            }

            return [device, ...previousDevices];
        });

        handleCloseModal();
    }

    // Delete device
    function handleDeleteDevice(id: string) {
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

        setDevices((previousDevices) =>
            previousDevices.filter(
                (item) => item.id !== id
            )
        );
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

                {/* Device table */}
                <DeviceTable
                    devices={filteredDevices}
                    customers={customers}
                    onEdit={handleEditDevice}
                    onDelete={handleDeleteDevice}
                />

                {/* Create and edit modal */}
                {isModalOpen && (
                    <DeviceModal
                        key={editingDevice?.id ?? "new"}
                        device={editingDevice}
                        customers={customers}
                        devices={devices}
                        onClose={handleCloseModal}
                        onSave={handleSaveDevice}
                    />
                )}
            </div>
        </DashboardLayout>
    );
}
