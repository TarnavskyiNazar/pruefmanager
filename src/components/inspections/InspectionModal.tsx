
"use client";

import { useState, type FormEvent } from "react";
import { X, Save, ClipboardCheck } from "lucide-react";

import type {
    InspectionRecord,
    InspectionType,
    InspectionStatus,
} from "@/types/inspection";

import type { Device } from "@/types/device";
import type { Customer } from "@/types/customer";

interface InspectionModalProps {
    inspection?: InspectionRecord;
    inspections: InspectionRecord[];
    devices: Device[];
    customers: Customer[];
    onClose: () => void;
    onSave: (inspection: InspectionRecord) => void;
}

const inspectionTypes: InspectionType[] = [
    "Erstprüfung",
    "Wiederholungsprüfung",
    "Nachprüfung",
];

const inspectionStatuses: InspectionStatus[] = [
    "Ausstehend",
    "Bestanden",
    "Nicht bestanden",
];

const inputClassName =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition-colors focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

const labelClassName =
    "mb-1.5 block text-sm font-medium text-gray-700";

function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export default function InspectionModal({
    inspection,
    inspections,
    devices,
    customers,
    onClose,
    onSave,
}: InspectionModalProps) {
    const [formData, setFormData] = useState<
        Omit<InspectionRecord, "id" | "createdAt">
    >({
        deviceId: inspection?.deviceId ?? "",
        inspectionNumber: inspection?.inspectionNumber ?? "",
        type: inspection?.type ?? "Wiederholungsprüfung",
        inspectionDate: inspection?.inspectionDate ?? getTodayDate(),
        nextInspectionDate: inspection?.nextInspectionDate ?? "",
        inspector: inspection?.inspector ?? "",
        status: inspection?.status ?? "Ausstehend",
        findings: inspection?.findings ?? "",
        measures: inspection?.measures ?? "",
        notes: inspection?.notes ?? "",
    });

    const [error, setError] = useState("");

    const isEditing = Boolean(inspection);

    // Selected device and customer
    const selectedDevice = devices.find(
        (device) => device.id === formData.deviceId
    );

    const selectedCustomer = customers.find(
        (customer) =>
            customer.id === selectedDevice?.customerId
    );

    // Update form fields
    function updateField<K extends keyof typeof formData>(
        field: K,
        value: (typeof formData)[K]
    ) {
        setFormData((previous) => ({
            ...previous,
            [field]: value,
        }));

        setError("");
    }

    // Validate and save inspection
    function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setError("");

        if (
            !formData.deviceId ||
            !formData.inspectionNumber.trim() ||
            !formData.inspectionDate
        ) {
            setError(
                "Bitte füllen Sie alle Pflichtfelder aus."
            );
            return;
        }

        if (!selectedDevice) {
            setError(
                "Bitte wählen Sie ein gültiges Gerät aus."
            );
            return;
        }

        const inspectionNumberExists = inspections.some(
            (item) =>
                item.id !== inspection?.id &&
                item.inspectionNumber.trim().toLowerCase() ===
                formData.inspectionNumber.trim().toLowerCase()
        );

        if (inspectionNumberExists) {
            setError(
                "Diese Prüfnummer ist bereits vergeben."
            );
            return;
        }

        const isCompleted =
            formData.status !== "Ausstehend";

        if (
            isCompleted &&
            !formData.inspector.trim()
        ) {
            setError(
                "Bitte geben Sie den Namen des Prüfers ein."
            );
            return;
        }

        if (
            isCompleted &&
            formData.inspectionDate > getTodayDate()
        ) {
            setError(
                "Eine abgeschlossene Prüfung darf nicht in der Zukunft liegen."
            );
            return;
        }

        if (
            formData.nextInspectionDate &&
            formData.nextInspectionDate <= formData.inspectionDate
        ) {
            setError(
                "Die nächste Prüfung muss nach dem Prüfdatum liegen."
            );
            return;
        }

        if (
            formData.status === "Nicht bestanden" &&
            !formData.findings.trim()
        ) {
            setError(
                "Bitte dokumentieren Sie die festgestellten Mängel."
            );
            return;
        }

        const savedInspection: InspectionRecord = {
            ...formData,
            id: inspection?.id ?? crypto.randomUUID(),
            inspectionNumber: formData.inspectionNumber.trim(),
            inspector: formData.inspector.trim(),
            findings: formData.findings.trim(),
            measures: formData.measures.trim(),
            notes: formData.notes.trim(),
            createdAt:
                inspection?.createdAt ??
                new Date().toISOString(),
        };

        onSave(savedInspection);
    }

    return (
        <div
            className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4"
            onClick={onClose}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="inspection-modal-title"
                onClick={(event) => event.stopPropagation()}
                onKeyDown={(event) => {
                    if (event.key === "Escape") {
                        onClose();
                    }
                }}
                className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl"
            >
                {/* Header */}
                <div className="flex items-center justify-between gap-4 border-b border-gray-200 p-4 sm:p-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                            <ClipboardCheck size={23} />
                        </div>

                        <div>
                            <h2
                                id="inspection-modal-title"
                                className="text-xl font-bold text-gray-900"
                            >
                                {isEditing
                                    ? "Prüfung bearbeiten"
                                    : "Neue Prüfung"}
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Erfassen Sie die Prüfinformationen.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Schließen"
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                    >
                        <X size={22} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="space-y-6 p-4 sm:p-6">

                        {/* Device assignment */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-gray-900">
                                Gerätezuordnung
                            </h3>

                            <div>
                                <label
                                    htmlFor="inspectionDevice"
                                    className={labelClassName}
                                >
                                    Gerät *
                                </label>

                                <select
                                    id="inspectionDevice"
                                    value={formData.deviceId}
                                    onChange={(event) =>
                                        updateField(
                                            "deviceId",
                                            event.target.value
                                        )
                                    }
                                    required
                                    className={inputClassName}
                                >
                                    <option value="">
                                        Gerät auswählen
                                    </option>

                                    {devices.map((device) => (
                                        <option
                                            key={device.id}
                                            value={device.id}
                                        >
                                            {device.name} –{" "}
                                            {device.inventoryNumber}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Automatically display customer */}
                            {selectedDevice && (
                                <div className="grid grid-cols-1 gap-4 rounded-lg border border-orange-100 bg-orange-50 p-4 sm:grid-cols-2">
                                    <div>
                                        <p className="text-xs font-medium text-orange-700">
                                            Zugeordneter Kunde
                                        </p>

                                        <p className="mt-1 wrap-break-word text-sm font-semibold text-gray-900">
                                            {selectedCustomer?.companyName ??
                                                "Unbekannter Kunde"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs font-medium text-orange-700">
                                            Standort
                                        </p>

                                        <p className="mt-1 wrap-break-word text-sm font-semibold text-gray-900">
                                            {selectedDevice.location || "—"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs font-medium text-orange-700">
                                            Inventarnummer
                                        </p>

                                        <p className="mt-1 text-sm font-semibold text-gray-900">
                                            {selectedDevice.inventoryNumber}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs font-medium text-orange-700">
                                            Gerätestatus
                                        </p>

                                        <p className="mt-1 text-sm font-semibold text-gray-900">
                                            {selectedDevice.status}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* General inspection information */}
                        <div className="space-y-4 border-t border-gray-200 pt-5">
                            <h3 className="font-semibold text-gray-900">
                                Allgemeine Prüfdaten
                            </h3>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="inspectionNumber"
                                        className={labelClassName}
                                    >
                                        Prüfnummer *
                                    </label>

                                    <input
                                        id="inspectionNumber"
                                        type="text"
                                        value={formData.inspectionNumber}
                                        onChange={(event) =>
                                            updateField(
                                                "inspectionNumber",
                                                event.target.value
                                            )
                                        }
                                        placeholder="PR-2026-007"
                                        required
                                        className={inputClassName}
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="inspectionType"
                                        className={labelClassName}
                                    >
                                        Prüfungsart
                                    </label>

                                    <select
                                        id="inspectionType"
                                        value={formData.type}
                                        onChange={(event) =>
                                            updateField(
                                                "type",
                                                event.target.value as InspectionType
                                            )
                                        }
                                        className={inputClassName}
                                    >
                                        {inspectionTypes.map((type) => (
                                            <option
                                                key={type}
                                                value={type}
                                            >
                                                {type}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="min-w-0">
                                    <label
                                        htmlFor="inspectionDate"
                                        className={labelClassName}
                                    >
                                        Prüfdatum *
                                    </label>

                                    <input
                                        id="inspectionDate"
                                        type="date"
                                        value={formData.inspectionDate}
                                        onChange={(event) =>
                                            updateField(
                                                "inspectionDate",
                                                event.target.value
                                            )
                                        }
                                        required
                                        className={inputClassName}
                                    />
                                </div>

                                <div className="min-w-0">
                                    <label
                                        htmlFor="nextInspectionDate"
                                        className={labelClassName}
                                    >
                                        Nächste Prüfung
                                    </label>

                                    <input
                                        id="nextInspectionDate"
                                        type="date"
                                        min={
                                            formData.inspectionDate ||
                                            undefined
                                        }
                                        value={formData.nextInspectionDate}
                                        onChange={(event) =>
                                            updateField(
                                                "nextInspectionDate",
                                                event.target.value
                                            )
                                        }
                                        className={inputClassName}
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="inspector"
                                    className={labelClassName}
                                >
                                    Prüfer
                                    {formData.status !== "Ausstehend"
                                        ? " *"
                                        : ""}
                                </label>

                                <input
                                    id="inspector"
                                    type="text"
                                    value={formData.inspector}
                                    onChange={(event) =>
                                        updateField(
                                            "inspector",
                                            event.target.value
                                        )
                                    }
                                    placeholder="Vor- und Nachname"
                                    required={
                                        formData.status !== "Ausstehend"
                                    }
                                    className={inputClassName}
                                />
                            </div>
                        </div>

                        {/* Inspection result */}
                        <div className="space-y-4 border-t border-gray-200 pt-5">
                            <h3 className="font-semibold text-gray-900">
                                Prüfergebnis
                            </h3>

                            <div>
                                <label
                                    htmlFor="inspectionStatus"
                                    className={labelClassName}
                                >
                                    Ergebnis / Status
                                </label>

                                <select
                                    id="inspectionStatus"
                                    value={formData.status}
                                    onChange={(event) =>
                                        updateField(
                                            "status",
                                            event.target.value as InspectionStatus
                                        )
                                    }
                                    className={inputClassName}
                                >
                                    {inspectionStatuses.map((status) => (
                                        <option
                                            key={status}
                                            value={status}
                                        >
                                            {status}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {formData.status === "Nicht bestanden" && (
                                <div
                                    role="status"
                                    className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                                >
                                    Bitte dokumentieren Sie die
                                    festgestellten Mängel und
                                    erforderlichen Maßnahmen.
                                </div>
                            )}

                            <div>
                                <label
                                    htmlFor="inspectionFindings"
                                    className={labelClassName}
                                >
                                    Prüfbefund / Festgestellte Mängel
                                    {formData.status === "Nicht bestanden"
                                        ? " *"
                                        : ""}
                                </label>

                                <textarea
                                    id="inspectionFindings"
                                    rows={3}
                                    value={formData.findings}
                                    onChange={(event) =>
                                        updateField(
                                            "findings",
                                            event.target.value
                                        )
                                    }
                                    required={
                                        formData.status === "Nicht bestanden"
                                    }
                                    placeholder="Ergebnisse und festgestellte Mängel..."
                                    className={`${inputClassName} resize-y`}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="inspectionMeasures"
                                    className={labelClassName}
                                >
                                    Erforderliche Maßnahmen
                                </label>

                                <textarea
                                    id="inspectionMeasures"
                                    rows={3}
                                    value={formData.measures}
                                    onChange={(event) =>
                                        updateField(
                                            "measures",
                                            event.target.value
                                        )
                                    }
                                    placeholder="z. B. Reparatur oder Nachprüfung..."
                                    className={`${inputClassName} resize-y`}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="inspectionNotes"
                                    className={labelClassName}
                                >
                                    Bemerkungen
                                </label>

                                <textarea
                                    id="inspectionNotes"
                                    rows={3}
                                    value={formData.notes}
                                    onChange={(event) =>
                                        updateField(
                                            "notes",
                                            event.target.value
                                        )
                                    }
                                    placeholder="Zusätzliche Informationen..."
                                    className={`${inputClassName} resize-y`}
                                />
                            </div>
                        </div>

                        {/* Validation error */}
                        {error && (
                            <p
                                role="alert"
                                className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                            >
                                {error}
                            </p>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex flex-wrap justify-end gap-3 border-t border-gray-200 bg-gray-50 p-4 sm:p-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
                        >
                            Abbrechen
                        </button>

                        <button
                            type="submit"
                            className="flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-orange-700"
                        >
                            <Save size={18} />

                            {isEditing
                                ? "Änderungen speichern"
                                : "Prüfung speichern"}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
