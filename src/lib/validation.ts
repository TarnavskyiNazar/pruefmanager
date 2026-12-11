
import { z } from "zod";

// Shared validation helpers

const requiredText = (message: string, maxLength = 200) =>
    z.string()
        .trim()
        .min(1, message)
        .max(maxLength, `Maximal ${maxLength} Zeichen erlaubt.`);

const optionalText = (maxLength = 200) =>
    z.string()
        .trim()
        .max(maxLength, `Maximal ${maxLength} Zeichen erlaubt.`)
        .default("");

// Date validation

const dateSchema = z.iso.date();

const optionalDateSchema = z
    .union([
        dateSchema,
        z.literal(""),
    ])
    .default("");

function getTodayDate(): string {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Europe/Berlin",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date());

    const year = parts.find((part) => part.type === "year")?.value;
    const month = parts.find((part) => part.type === "month")?.value;
    const day = parts.find((part) => part.type === "day")?.value;

    return `${year}-${month}-${day}`;
}

// Customer validation

export const customerSchema = z.object({
    companyName: requiredText(
        "Bitte geben Sie einen Firmennamen ein."
    ),

    contactPerson: requiredText(
        "Bitte geben Sie einen Ansprechpartner ein."
    ),

    email: z.union([
        z.email("Bitte geben Sie eine gültige E-Mail-Adresse ein."),
        z.literal(""),
    ]).default(""),

    phone: optionalText(50),

    street: optionalText(),

    postalCode: z.union([
        z.string().regex(
            /^\d{5}$/,
            "Die Postleitzahl muss aus fünf Ziffern bestehen."
        ),
        z.literal(""),
    ]).default(""),

    city: optionalText(),

    status: z.enum([
        "Aktiv",
        "Inaktiv",
    ]).default("Aktiv"),
}).strict();

// Device validation

export const deviceSchema = z.object({
    customerId: requiredText(
        "Bitte wählen Sie einen Kunden aus."
    ),

    name: requiredText(
        "Bitte geben Sie einen Gerätenamen ein."
    ),

    inventoryNumber: requiredText(
        "Bitte geben Sie eine Inventarnummer ein.",
        100
    ),

    serialNumber: optionalText(100),

    manufacturer: optionalText(),

    model: optionalText(),

    category: z.enum([
        "IT-Geräte",
        "Elektrowerkzeuge",
        "Bürogeräte",
        "Produktionsanlagen",
        "Sonstige",
    ]),

    location: optionalText(),

    lastInspection: optionalDateSchema,

    nextInspection: optionalDateSchema,

    status: z.enum([
        "Betriebsbereit",
        "Prüfung fällig",
        "Defekt",
    ]),

    notes: optionalText(5000),

}).strict().superRefine((data, ctx) => {

    if (
        data.lastInspection &&
        data.nextInspection &&
        data.nextInspection < data.lastInspection
    ) {
        ctx.addIssue({
            code: "custom",
            path: ["nextInspection"],
            message:
                "Die nächste Prüfung darf nicht vor der letzten Prüfung liegen.",
        });
    }
});

// Inspection validation

export const inspectionSchema = z.object({
    deviceId: requiredText(
        "Bitte wählen Sie ein Gerät aus."
    ),

    inspectionNumber: requiredText(
        "Bitte geben Sie eine Prüfnummer ein.",
        100
    ),

    type: z.enum([
        "Erstprüfung",
        "Wiederholungsprüfung",
        "Nachprüfung",
    ]),

    inspectionDate: dateSchema,

    nextInspectionDate: optionalDateSchema,

    inspector: optionalText(),

    status: z.enum([
        "Bestanden",
        "Ausstehend",
        "Nicht bestanden",
    ]),

    findings: optionalText(5000),

    measures: optionalText(5000),

    notes: optionalText(5000),

}).strict().superRefine((data, ctx) => {

    const isCompleted =
        data.status !== "Ausstehend";

    // Inspector is required for completed inspections

    if (isCompleted && !data.inspector) {
        ctx.addIssue({
            code: "custom",
            path: ["inspector"],
            message:
                "Bitte geben Sie den Namen des Prüfers ein.",
        });
    }

    // Completed inspections cannot be in the future

    if (
        isCompleted &&
        data.inspectionDate > getTodayDate()
    ) {
        ctx.addIssue({
            code: "custom",
            path: ["inspectionDate"],
            message:
                "Eine abgeschlossene Prüfung darf nicht in der Zukunft liegen.",
        });
    }

    // Validate next inspection date

    if (
        data.nextInspectionDate &&
        data.nextInspectionDate <= data.inspectionDate
    ) {
        ctx.addIssue({
            code: "custom",
            path: ["nextInspectionDate"],
            message:
                "Die nächste Prüfung muss nach dem Prüfdatum liegen.",
        });
    }

    // Findings are required for failed inspections

    if (
        data.status === "Nicht bestanden" &&
        !data.findings
    ) {
        ctx.addIssue({
            code: "custom",
            path: ["findings"],
            message:
                "Bitte dokumentieren Sie die festgestellten Mängel.",
        });
    }
});

// Automatically inferred TypeScript types

export type CustomerInput =
    z.infer<typeof customerSchema>;

export type DeviceInput =
    z.infer<typeof deviceSchema>;

export type InspectionInput =
    z.infer<typeof inspectionSchema>;
