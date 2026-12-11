
"use client";

import { useState, type FormEvent } from "react";
import { X, Save, Monitor, LoaderCircle } from "lucide-react";

import type {
    Device,
    DeviceCategory,
    DeviceStatus,
} from "@/types/device";

import type { Customer } from "@/types/customer";
import type { DevicePayload } from "@/lib/devices-api";

interface DeviceModalProps {
    device?: Device;
    customers: Customer[];
    devices: Device[];
    isSaving: boolean;
    serverError: string;
    onClose: () => void;
    onSave: (device: DevicePayload) => Promise<void>;
}

const categories: DeviceCategory[] = [
    "IT-Geräte",
    "Elektrowerkzeuge",
    "Bürogeräte",
    "Produktionsanlagen",
    "Sonstige",
];

const statuses: DeviceStatus[] = [
    "Betriebsbereit",
    "Prüfung fällig",
    "Defekt",
];

const inputClassName =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition-colors focus:border-orange-500 focus:ring-2 focus:ring-orange-100 disabled:cursor-not-allowed disabled:bg-gray-100";

const labelClassName =
    "mb-1.5 block text-sm font-medium text-gray-700";

export default function DeviceModal({
    device,
    customers,
    devices,
    isSaving,
    serverError,
    onClose,
    onSave,
}: DeviceModalProps) {
    const [formData, setFormData] = useState<DevicePayload>({
        customerId: device?.customerId ?? "",
        name: device?.name ?? "",
        inventoryNumber: device?.inventoryNumber ?? "",
        serialNumber: device?.serialNumber ?? "",
        manufacturer: device?.manufacturer ?? "",
        model: device?.model ?? "",
        category: device?.category ?? "IT-Geräte",
        location: device?.location ?? "",
        lastInspection: device?.lastInspection ?? "",
        nextInspection: device?.nextInspection ?? "",
        status: device?.status ?? "Prüfung fällig",
        notes: device?.notes ?? "",
    });

    const [error, setError] = useState("");

    const isEditing = Boolean(device);
    const displayedError = error || serverError;

    // Update individual form fields

    function updateField<K extends keyof DevicePayload>(
        field: K,
        value: DevicePayload[K]
    ) {
        setFormData((previous) => ({
            ...previous,
            [field]: value,
        }));

        setError("");
    }

    // Close modal

    function handleClose() {
        if (!isSaving) {
            onClose();
        }
    }

    // Validate and save device

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (isSaving) {
            return;
        }

        setError("");

        if (
            !formData.name.trim() ||
            !formData.inventoryNumber.trim() ||
            !formData.customerId
        ) {
            setError(
                "Bitte füllen Sie alle Pflichtfelder aus."
            );
            return;
        }

        const customerExists = customers.some(
            (customer) =>
                customer.id === formData.customerId
        );

        if (!customerExists) {
            setError(
                "Bitte wählen Sie einen gültigen Kunden aus."
            );
            return;
        }

        const inventoryNumberExists = devices.some(
            (item) =>
                item.id !== device?.id &&
                item.inventoryNumber.trim().toLowerCase() ===
                formData.inventoryNumber.trim().toLowerCase()
        );

        if (inventoryNumberExists) {
            setError(
                "Diese Inventarnummer ist bereits vergeben."
            );
            return;
        }

        if (
            formData.lastInspection &&
            formData.nextInspection &&
            formData.nextInspection < formData.lastInspection
        ) {
            setError(
                "Die nächste Prüfung darf nicht vor der letzten Prüfung liegen."
            );
            return;
        }

        const payload: DevicePayload = {
            ...formData,
            name: formData.name.trim(),
            inventoryNumber: formData.inventoryNumber.trim(),
            serialNumber: formData.serialNumber.trim(),
            manufacturer: formData.manufacturer.trim(),
            model: formData.model.trim(),
            location: formData.location.trim(),
            notes: formData.notes.trim(),
        };

        await onSave(payload);
    }

    return (
        <div
            className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4"
            onClick={handleClose}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="device-modal-title"
                aria-busy={isSaving}
                onClick={(event) => event.stopPropagation()}
                onKeyDown={(event) => {
                    if (event.key === "Escape") {
                        handleClose();
                    }
                }}
                className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl"
            >
                {/* Header */}

                <div className="flex items-center justify-between gap-4 border-b border-gray-200 p-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                            <Monitor size={23} />
                        </div>

                        <div>
                            <h2
                                id="device-modal-title"
                                className="text-xl font-bold text-gray-900"
                            >
                                {isEditing
                                    ? "Gerät bearbeiten"
                                    : "Neues Gerät"}
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Erfassen Sie die Gerätedaten.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={isSaving}
                        aria-label="Schließen"
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <X size={22} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <fieldset
                        disabled={isSaving}
                        className="min-w-0 space-y-6 p-6"
                    >
                        {/* Customer assignment */}

                        <div>
                            <h3 className="mb-4 font-semibold text-gray-900">
                                Kundenzuordnung
                            </h3>

                            <label
                                htmlFor="deviceCustomer"
                                className={labelClassName}
                            >
                                Kunde *
                            </label>

                            <select
                                id="deviceCustomer"
                                value={formData.customerId}
                                onChange={(event) =>
                                    updateField(
                                        "customerId",
                                        event.target.value
                                    )
                                }
                                required
                                className={inputClassName}
                            >
                                <option value="">
                                    Kunde auswählen
                                </option>

                                {customers.map((customer) => (
                                    <option
                                        key={customer.id}
                                        value={customer.id}
                                    >
                                        {customer.companyName}
                                        {customer.status === "Inaktiv"
                                            ? " (Inaktiv)"
                                            : ""}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* General device information */}

                        <div className="space-y-4 border-t border-gray-200 pt-5">
                            <h3 className="font-semibold text-gray-900">
                                Allgemeine Gerätedaten
                            </h3>

                            <div>
                                <label
                                    htmlFor="deviceName"
                                    className={labelClassName}
                                >
                                    Gerätename *
                                </label>

                                <input
                                    id="deviceName"
                                    type="text"
                                    value={formData.name}
                                    onChange={(event) =>
                                        updateField(
                                            "name",
                                            event.target.value
                                        )
                                    }
                                    placeholder="z. B. Dell Monitor"
                                    required
                                    className={inputClassName}
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="inventoryNumber"
                                        className={labelClassName}
                                    >
                                        Inventarnummer *
                                    </label>

                                    <input
                                        id="inventoryNumber"
                                        type="text"
                                        value={formData.inventoryNumber}
                                        onChange={(event) =>
                                            updateField(
                                                "inventoryNumber",
                                                event.target.value
                                            )
                                        }
                                        placeholder="INV-007"
                                        required
                                        className={inputClassName}
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="serialNumber"
                                        className={labelClassName}
                                    >
                                        Seriennummer
                                    </label>

                                    <input
                                        id="serialNumber"
                                        type="text"
                                        value={formData.serialNumber}
                                        onChange={(event) =>
                                            updateField(
                                                "serialNumber",
                                                event.target.value
                                            )
                                        }
                                        placeholder="Seriennummer"
                                        className={inputClassName}
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="manufacturer"
                                        className={labelClassName}
                                    >
                                        Hersteller
                                    </label>

                                    <input
                                        id="manufacturer"
                                        type="text"
                                        value={formData.manufacturer}
                                        onChange={(event) =>
                                            updateField(
                                                "manufacturer",
                                                event.target.value
                                            )
                                        }
                                        placeholder="z. B. Dell"
                                        className={inputClassName}
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="model"
                                        className={labelClassName}
                                    >
                                        Modell
                                    </label>

                                    <input
                                        id="model"
                                        type="text"
                                        value={formData.model}
                                        onChange={(event) =>
                                            updateField(
                                                "model",
                                                event.target.value
                                            )
                                        }
                                        placeholder="z. B. P2422H"
                                        className={inputClassName}
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="category"
                                        className={labelClassName}
                                    >
                                        Kategorie
                                    </label>

                                    <select
                                        id="category"
                                        value={formData.category}
                                        onChange={(event) =>
                                            updateField(
                                                "category",
                                                event.target.value as DeviceCategory
                                            )
                                        }
                                        className={inputClassName}
                                    >
                                        {categories.map((category) => (
                                            <option
                                                key={category}
                                                value={category}
                                            >
                                                {category}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label
                                        htmlFor="location"
                                        className={labelClassName}
                                    >
                                        Standort
                                    </label>

                                    <input
                                        id="location"
                                        type="text"
                                        value={formData.location}
                                        onChange={(event) =>
                                            updateField(
                                                "location",
                                                event.target.value
                                            )
                                        }
                                        placeholder="z. B. Büro 1"
                                        className={inputClassName}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Inspection information */}

                        <div className="space-y-4 border-t border-gray-200 pt-5">
                            <h3 className="font-semibold text-gray-900">
                                Prüfinformationen
                            </h3>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="min-w-0">
                                    <label
                                        htmlFor="lastInspection"
                                        className={labelClassName}
                                    >
                                        Letzte Prüfung
                                    </label>

                                    <input
                                        id="lastInspection"
                                        type="date"
                                        value={formData.lastInspection}
                                        onChange={(event) =>
                                            updateField(
                                                "lastInspection",
                                                event.target.value
                                            )
                                        }
                                        className={inputClassName}
                                    />
                                </div>

                                <div className="min-w-0">
                                    <label
                                        htmlFor="nextInspection"
                                        className={labelClassName}
                                    >
                                        Nächste Prüfung
                                    </label>

                                    <input
                                        id="nextInspection"
                                        type="date"
                                        min={
                                            formData.lastInspection ||
                                            undefined
                                        }
                                        value={formData.nextInspection}
                                        onChange={(event) =>
                                            updateField(
                                                "nextInspection",
                                                event.target.value
                                            )
                                        }
                                        className={inputClassName}
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="deviceStatus"
                                    className={labelClassName}
                                >
                                    Status
                                </label>

                                <select
                                    id="deviceStatus"
                                    value={formData.status}
                                    onChange={(event) =>
                                        updateField(
                                            "status",
                                            event.target.value as DeviceStatus
                                        )
                                    }
                                    className={inputClassName}
                                >
                                    {statuses.map((status) => (
                                        <option
                                            key={status}
                                            value={status}
                                        >
                                            {status}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label
                                    htmlFor="notes"
                                    className={labelClassName}
                                >
                                    Bemerkungen
                                </label>

                                <textarea
                                    id="notes"
                                    rows={3}
                                    value={formData.notes}
                                    onChange={(event) =>
                                        updateField(
                                            "notes",
                                            event.target.value
                                        )
                                    }
                                    placeholder="Zusätzliche Informationen zum Gerät..."
                                    className={`${inputClassName} resize-y`}
                                />
                            </div>
                        </div>

                        {/* Validation and server errors */}

                        {displayedError && (
                            <p
                                role="alert"
                                className="whitespace-pre-line rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                            >
                                {displayedError}
                            </p>
                        )}
                    </fieldset>

                    {/* Footer */}

                    <div className="flex flex-wrap justify-end gap-3 border-t border-gray-200 bg-gray-50 p-6">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={isSaving}
                            className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Abbrechen
                        </button>

                        <button
                            type="submit"
                            disabled={isSaving}
                            className="flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSaving ? (
                                <LoaderCircle
                                    size={18}
                                    className="animate-spin"
                                />
                            ) : (
                                <Save size={18} />
                            )}

                            {isSaving
                                ? "Wird gespeichert..."
                                : isEditing
                                    ? "Änderungen speichern"
                                    : "Gerät speichern"}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
