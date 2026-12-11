
"use client";

import { useState, type FormEvent } from "react";
import { X, Save, Building2, LoaderCircle } from "lucide-react";

import type {
    Customer,
    CustomerStatus,
} from "@/types/customer";

import type { CustomerPayload } from "@/lib/customers-api";

interface CustomerModalProps {
    customer?: Customer;
    isSaving: boolean;
    serverError: string;
    onClose: () => void;
    onSave: (customer: CustomerPayload) => Promise<void>;
}

const inputClassName =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition-colors focus:border-orange-500 focus:ring-2 focus:ring-orange-100 disabled:cursor-not-allowed disabled:bg-gray-100";

const labelClassName =
    "mb-1.5 block text-sm font-medium text-gray-700";

export default function CustomerModal({
    customer,
    isSaving,
    serverError,
    onClose,
    onSave,
}: CustomerModalProps) {
    const [companyName, setCompanyName] = useState(
        customer?.companyName ?? ""
    );

    const [contactPerson, setContactPerson] = useState(
        customer?.contactPerson ?? ""
    );

    const [email, setEmail] = useState(
        customer?.email ?? ""
    );

    const [phone, setPhone] = useState(
        customer?.phone ?? ""
    );

    const [street, setStreet] = useState(
        customer?.street ?? ""
    );

    const [postalCode, setPostalCode] = useState(
        customer?.postalCode ?? ""
    );

    const [city, setCity] = useState(
        customer?.city ?? ""
    );

    const [status, setStatus] = useState<CustomerStatus>(
        customer?.status ?? "Aktiv"
    );

    const [error, setError] = useState("");

    const isEditing = Boolean(customer);
    const displayedError = error || serverError;

    function handleClose() {
        if (!isSaving) {
            onClose();
        }
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (isSaving) {
            return;
        }

        setError("");

        if (!companyName.trim() || !contactPerson.trim()) {
            setError(
                "Bitte füllen Sie alle Pflichtfelder aus."
            );
            return;
        }

        if (
            postalCode.trim() &&
            !/^\d{5}$/.test(postalCode.trim())
        ) {
            setError(
                "Bitte geben Sie eine gültige fünfstellige Postleitzahl ein."
            );
            return;
        }

        const payload: CustomerPayload = {
            companyName: companyName.trim(),
            contactPerson: contactPerson.trim(),
            email: email.trim(),
            phone: phone.trim(),
            street: street.trim(),
            postalCode: postalCode.trim(),
            city: city.trim(),
            status,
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
                aria-labelledby="customer-modal-title"
                aria-busy={isSaving}
                onClick={(event) => event.stopPropagation()}
                onKeyDown={(event) => {
                    if (event.key === "Escape") {
                        handleClose();
                    }
                }}
                className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
            >
                {/* Header */}
                <div className="flex items-center justify-between gap-4 border-b border-gray-200 p-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                            <Building2 size={23} />
                        </div>

                        <div>
                            <h2
                                id="customer-modal-title"
                                className="text-xl font-bold text-gray-900"
                            >
                                {isEditing
                                    ? "Kunde bearbeiten"
                                    : "Neuer Kunde"}
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Erfassen Sie die Kundendaten.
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

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    <fieldset
                        disabled={isSaving}
                        className="min-w-0 space-y-5 p-6"
                    >
                        <div>
                            <label
                                htmlFor="companyName"
                                className={labelClassName}
                            >
                                Unternehmen *
                            </label>

                            <input
                                id="companyName"
                                type="text"
                                value={companyName}
                                onChange={(event) =>
                                    setCompanyName(event.target.value)
                                }
                                placeholder="z. B. Muster GmbH"
                                required
                                maxLength={200}
                                className={inputClassName}
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="contactPerson"
                                className={labelClassName}
                            >
                                Ansprechpartner *
                            </label>

                            <input
                                id="contactPerson"
                                type="text"
                                value={contactPerson}
                                onChange={(event) =>
                                    setContactPerson(event.target.value)
                                }
                                placeholder="Max Müller"
                                required
                                maxLength={200}
                                className={inputClassName}
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="email"
                                    className={labelClassName}
                                >
                                    E-Mail
                                </label>

                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(event) =>
                                        setEmail(event.target.value)
                                    }
                                    placeholder="info@firma.de"
                                    className={inputClassName}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="phone"
                                    className={labelClassName}
                                >
                                    Telefon
                                </label>

                                <input
                                    id="phone"
                                    type="tel"
                                    value={phone}
                                    onChange={(event) =>
                                        setPhone(event.target.value)
                                    }
                                    placeholder="+49 521 ..."
                                    maxLength={50}
                                    className={inputClassName}
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="street"
                                className={labelClassName}
                            >
                                Straße und Hausnummer
                            </label>

                            <input
                                id="street"
                                type="text"
                                value={street}
                                onChange={(event) =>
                                    setStreet(event.target.value)
                                }
                                placeholder="Musterstraße 12"
                                maxLength={200}
                                className={inputClassName}
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="postalCode"
                                    className={labelClassName}
                                >
                                    Postleitzahl
                                </label>

                                <input
                                    id="postalCode"
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={5}
                                    value={postalCode}
                                    onChange={(event) =>
                                        setPostalCode(event.target.value)
                                    }
                                    placeholder="33602"
                                    className={inputClassName}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="city"
                                    className={labelClassName}
                                >
                                    Stadt
                                </label>

                                <input
                                    id="city"
                                    type="text"
                                    value={city}
                                    onChange={(event) =>
                                        setCity(event.target.value)
                                    }
                                    placeholder="Bielefeld"
                                    maxLength={200}
                                    className={inputClassName}
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="status"
                                className={labelClassName}
                            >
                                Status
                            </label>

                            <select
                                id="status"
                                value={status}
                                onChange={(event) =>
                                    setStatus(
                                        event.target.value as CustomerStatus
                                    )
                                }
                                className={inputClassName}
                            >
                                <option value="Aktiv">
                                    Aktiv
                                </option>

                                <option value="Inaktiv">
                                    Inaktiv
                                </option>
                            </select>
                        </div>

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
                                    : "Kunde speichern"}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
