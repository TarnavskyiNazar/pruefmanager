import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/api-auth";

import {
    mapInspection,
    parseDate,
    inspectionStatusToDatabase,
    inspectionTypeToDatabase,
} from "@/lib/mappers";

import { inspectionSchema } from "@/lib/validation";

import {
    syncDeviceInspection,
    syncDevicesInspection,
} from "@/lib/inspection-sync";

export const runtime = "nodejs";

interface RouteContext {
    params: Promise<{
        id: string;
    }>;
}

// GET /api/inspections/[id]

export async function GET(
    request: Request,
    context: RouteContext
) {
    try {
const authorization = await requireApiAuth(request);
        if (!authorization.authorized) {
            return authorization.response;
        }

        const { id } = await context.params;

        const inspection = await prisma.inspection.findUnique({
            where: { id },
        });

        if (!inspection) {
            return NextResponse.json(
                {
                    error: "Prüfung nicht gefunden.",
                },
                { status: 404 }
            );
        }

        return NextResponse.json(
            mapInspection(inspection)
        );
    } catch (error) {
        console.error("GET /api/inspections/[id]:", error);

        return NextResponse.json(
            {
                error: "Die Prüfung konnte nicht geladen werden.",
            },
            { status: 500 }
        );
    }
}

// PUT /api/inspections/[id]

export async function PUT(
    request: Request,
    context: RouteContext
) {
    try {
const authorization = await requireApiAuth(request);
        if (!authorization.authorized) {
            return authorization.response;
        }

        const { id } = await context.params;

        const body = await request.json().catch(() => null);

        const validation = inspectionSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    error: "Bitte überprüfen Sie Ihre Eingaben.",
                    details: validation.error.issues.map(
                        (issue) => ({
                            field: issue.path.join("."),
                            message: issue.message,
                        })
                    ),
                },
                { status: 400 }
            );
        }

        const data = validation.data;

        const result = await prisma.$transaction(
            async (tx) => {
                // Find the existing inspection

                const existingInspection =
                    await tx.inspection.findUnique({
                        where: { id },
                        select: {
                            id: true,
                            deviceId: true,
                        },
                    });

                if (!existingInspection) {
                    return {
                        success: false as const,
                        status: 404,
                        error: "Prüfung nicht gefunden.",
                    };
                }

                // Check whether the selected device exists

                const device = await tx.device.findUnique({
                    where: {
                        id: data.deviceId,
                    },
                    select: {
                        id: true,
                    },
                });

                if (!device) {
                    return {
                        success: false as const,
                        status: 404,
                        error: "Das ausgewählte Gerät wurde nicht gefunden.",
                    };
                }

                // Check for duplicate inspection numbers

                const duplicateInspection =
                    await tx.inspection.findFirst({
                        where: {
                            id: {
                                not: id,
                            },
                            inspectionNumber: {
                                equals: data.inspectionNumber,
                                mode: "insensitive",
                            },
                        },
                        select: {
                            id: true,
                        },
                    });

                if (duplicateInspection) {
                    return {
                        success: false as const,
                        status: 409,
                        error: "Diese Prüfnummer ist bereits vergeben.",
                    };
                }

                // Update inspection

                const inspection =
                    await tx.inspection.update({
                        where: { id },

                        data: {
                            deviceId: data.deviceId,

                            inspectionNumber:
                                data.inspectionNumber,

                            type: inspectionTypeToDatabase[
                                data.type
                            ],

                            inspectionDate: new Date(
                                `${data.inspectionDate}T00:00:00.000Z`
                            ),

                            nextInspectionDate: parseDate(
                                data.nextInspectionDate
                            ),

                            inspector: data.inspector,

                            status: inspectionStatusToDatabase[
                                data.status
                            ],

                            findings: data.findings,
                            measures: data.measures,
                            notes: data.notes,
                        },
                    });

                // Synchronize both the old and new device

                await syncDevicesInspection(tx, [
                    existingInspection.deviceId,
                    inspection.deviceId,
                ]);

                return {
                    success: true as const,
                    inspection,
                };
            },
            {
                isolationLevel: "Serializable",
                maxWait: 10000,
                timeout: 15000,
            }
        );

        if (!result.success) {
            return NextResponse.json(
                {
                    error: result.error,
                },
                {
                    status: result.status,
                }
            );
        }

        return NextResponse.json(
            mapInspection(result.inspection)
        );
    } catch (error) {
        console.error("PUT /api/inspections/[id]:", error);

        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error
        ) {
            if (error.code === "P2025") {
                return NextResponse.json(
                    {
                        error: "Prüfung nicht gefunden.",
                    },
                    { status: 404 }
                );
            }

            if (error.code === "P2002") {
                return NextResponse.json(
                    {
                        error: "Diese Prüfnummer ist bereits vergeben.",
                    },
                    { status: 409 }
                );
            }

            if (error.code === "P2003") {
                return NextResponse.json(
                    {
                        error: "Das ausgewählte Gerät wurde nicht gefunden.",
                    },
                    { status: 404 }
                );
            }

            if (error.code === "P2034") {
                return NextResponse.json(
                    {
                        error: "Die Daten wurden gleichzeitig geändert. Bitte versuchen Sie es erneut.",
                    },
                    { status: 409 }
                );
            }
        }

        return NextResponse.json(
            {
                error: "Die Prüfung konnte nicht aktualisiert werden.",
            },
            { status: 500 }
        );
    }
}

// DELETE /api/inspections/[id]

export async function DELETE(
    request: Request,
    context: RouteContext
) {
    try {
const authorization = await requireApiAuth(request);
        if (!authorization.authorized) {
            return authorization.response;
        }

        const { id } = await context.params;

        await prisma.$transaction(
            async (tx) => {
                // Delete inspection and get its device ID

                const deletedInspection =
                    await tx.inspection.delete({
                        where: { id },

                        select: {
                            deviceId: true,
                        },
                    });

                // Recalculate the device using
                // the remaining inspection history

                await syncDeviceInspection(
                    tx,
                    deletedInspection.deviceId
                );
            },
            {
                isolationLevel: "Serializable",
                maxWait: 10000,
                timeout: 15000,
            }
        );

        return NextResponse.json({
            message: "Prüfung erfolgreich gelöscht.",
        });
    } catch (error) {
        console.error("DELETE /api/inspections/[id]:", error);

        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error
        ) {
            if (error.code === "P2025") {
                return NextResponse.json(
                    {
                        error: "Prüfung nicht gefunden.",
                    },
                    { status: 404 }
                );
            }

            if (error.code === "P2034") {
                return NextResponse.json(
                    {
                        error: "Die Daten wurden gleichzeitig geändert. Bitte versuchen Sie es erneut.",
                    },
                    { status: 409 }
                );
            }
        }

        return NextResponse.json(
            {
                error: "Die Prüfung konnte nicht gelöscht werden.",
            },
            { status: 500 }
        );
    }
}