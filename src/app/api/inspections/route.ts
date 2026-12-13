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

import { syncDeviceInspection } from "@/lib/inspection-sync";

export const runtime = "nodejs";

// GET /api/inspections

export async function GET(request: Request) {    try {
const authorization = await requireApiAuth(request);
        if (!authorization.authorized) {
            return authorization.response;
        }

        const inspections = await prisma.inspection.findMany({
            orderBy: [
                { inspectionDate: "desc" },
                { createdAt: "desc" },
            ],
        });

        return NextResponse.json(
            inspections.map(mapInspection)
        );
    } catch (error) {
        console.error("GET /api/inspections:", error);

        return NextResponse.json(
            {
                error: "Die Prüfungen konnten nicht geladen werden.",
            },
            { status: 500 }
        );
    }
}

// POST /api/inspections

export async function POST(request: Request) {
    try {
const authorization = await requireApiAuth(request);
        if (!authorization.authorized) {
            return authorization.response;
        }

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

        // Create inspection and synchronize device
        // inside a single database transaction

        const result = await prisma.$transaction(
            async (tx) => {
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

                const existingInspection =
                    await tx.inspection.findFirst({
                        where: {
                            inspectionNumber: {
                                equals: data.inspectionNumber,
                                mode: "insensitive",
                            },
                        },
                        select: {
                            id: true,
                        },
                    });

                if (existingInspection) {
                    return {
                        success: false as const,
                        status: 409,
                        error: "Diese Prüfnummer ist bereits vergeben.",
                    };
                }

                const inspection = await tx.inspection.create({
                    data: {
                        deviceId: data.deviceId,

                        inspectionNumber: data.inspectionNumber,

                        type: inspectionTypeToDatabase[data.type],

                        inspectionDate: new Date(
                            `${data.inspectionDate}T00:00:00.000Z`
                        ),

                        nextInspectionDate: parseDate(
                            data.nextInspectionDate
                        ),

                        inspector: data.inspector,

                        status: inspectionStatusToDatabase[data.status],

                        findings: data.findings,
                        measures: data.measures,
                        notes: data.notes,
                    },
                });

                // Synchronize device status and inspection dates

                await syncDeviceInspection(
                    tx,
                    inspection.deviceId
                );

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
            mapInspection(result.inspection),
            { status: 201 }
        );
    } catch (error) {
        console.error("POST /api/inspections:", error);

        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error
        ) {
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
                error: "Die Prüfung konnte nicht erstellt werden.",
            },
            { status: 500 }
        );
    }
}