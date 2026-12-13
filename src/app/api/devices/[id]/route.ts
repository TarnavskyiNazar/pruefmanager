import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/api-auth";
import { deviceSchema } from "@/lib/validation";

import {
    mapDevice,
    parseDate,
    deviceCategoryToDatabase,
    deviceStatusToDatabase,
} from "@/lib/mappers";

import { Prisma } from "@/generated/prisma/client";

export const runtime = "nodejs";

interface RouteContext {
    params: Promise<{ id: string }>;
}

// GET /api/devices/[id]

export async function GET(
request: Request,    { params }: RouteContext
) {
    try {
const authorization = await requireApiAuth(request);
        if (!authorization.authorized) {
            return authorization.response;
        }

        const { id } = await params;

        const device = await prisma.device.findUnique({
            where: { id },
        });

        if (!device) {
            return NextResponse.json(
                { error: "Gerät nicht gefunden." },
                { status: 404 }
            );
        }

        return NextResponse.json(mapDevice(device));
    } catch (error) {
        console.error("GET /api/devices/[id]:", error);

        return NextResponse.json(
            {
                error: "Das Gerät konnte nicht geladen werden.",
            },
            { status: 500 }
        );
    }
}

// PUT /api/devices/[id]

export async function PUT(
    request: Request,
    { params }: RouteContext
) {
    try {
const authorization = await requireApiAuth(request);
        if (!authorization.authorized) {
            return authorization.response;
        }

        const { id } = await params;

        const body = await request.json().catch(() => null);

        const result = deviceSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                {
                    error: "Bitte überprüfen Sie Ihre Eingaben.",
                    details: result.error.issues.map((issue) => ({
                        field: issue.path.join("."),
                        message: issue.message,
                    })),
                },
                { status: 400 }
            );
        }

        const data = result.data;

        // Check whether the device exists

        const existingDevice = await prisma.device.findUnique({
            where: { id },
            select: { id: true },
        });

        if (!existingDevice) {
            return NextResponse.json(
                { error: "Gerät nicht gefunden." },
                { status: 404 }
            );
        }

        // Check whether the customer exists

        const customer = await prisma.customer.findUnique({
            where: {
                id: data.customerId,
            },
            select: {
                id: true,
            },
        });

        if (!customer) {
            return NextResponse.json(
                {
                    error: "Der ausgewählte Kunde wurde nicht gefunden.",
                },
                { status: 404 }
            );
        }

        // Check inventory number uniqueness

        const duplicateDevice = await prisma.device.findFirst({
            where: {
                id: {
                    not: id,
                },
                inventoryNumber: {
                    equals: data.inventoryNumber,
                    mode: "insensitive",
                },
            },
            select: {
                id: true,
            },
        });

        if (duplicateDevice) {
            return NextResponse.json(
                {
                    error: "Diese Inventarnummer ist bereits vergeben.",
                },
                { status: 409 }
            );
        }

        // Update device

        const device = await prisma.device.update({
            where: { id },
            data: {
                customerId: data.customerId,
                name: data.name,
                inventoryNumber: data.inventoryNumber,
                serialNumber: data.serialNumber,
                manufacturer: data.manufacturer,
                model: data.model,
                category: deviceCategoryToDatabase[data.category],
                location: data.location,
                lastInspection: parseDate(data.lastInspection),
                nextInspection: parseDate(data.nextInspection),
                status: deviceStatusToDatabase[data.status],
                notes: data.notes,
            },
        });

        return NextResponse.json(mapDevice(device));
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError
        ) {
            if (error.code === "P2025") {
                return NextResponse.json(
                    { error: "Gerät nicht gefunden." },
                    { status: 404 }
                );
            }

            if (error.code === "P2002") {
                return NextResponse.json(
                    {
                        error: "Diese Inventarnummer ist bereits vergeben.",
                    },
                    { status: 409 }
                );
            }

            if (error.code === "P2003") {
                return NextResponse.json(
                    {
                        error: "Der ausgewählte Kunde ist nicht mehr verfügbar.",
                    },
                    { status: 409 }
                );
            }
        }

        console.error("PUT /api/devices/[id]:", error);

        return NextResponse.json(
            {
                error: "Das Gerät konnte nicht aktualisiert werden.",
            },
            { status: 500 }
        );
    }
}

// DELETE /api/devices/[id]

export async function DELETE(
request: Request,    { params }: RouteContext
) {
    try {
const authorization = await requireApiAuth(request);
        if (!authorization.authorized) {
            return authorization.response;
        }

        const { id } = await params;

        const device = await prisma.device.findUnique({
            where: { id },
            select: {
                id: true,
            },
        });

        if (!device) {
            return NextResponse.json(
                { error: "Gerät nicht gefunden." },
                { status: 404 }
            );
        }

        // Protect inspection history

        const inspectionCount = await prisma.inspection.count({
            where: {
                deviceId: id,
            },
        });

        if (inspectionCount > 0) {
            return NextResponse.json(
                {
                    error: "Das Gerät kann nicht gelöscht werden, da bereits Prüfungen zugeordnet sind.",
                },
                { status: 409 }
            );
        }

        await prisma.device.delete({
            where: { id },
        });

        return NextResponse.json({
            message: "Gerät erfolgreich gelöscht.",
        });
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError
        ) {
            if (error.code === "P2025") {
                return NextResponse.json(
                    { error: "Gerät nicht gefunden." },
                    { status: 404 }
                );
            }

            if (error.code === "P2003") {
                return NextResponse.json(
                    {
                        error: "Das Gerät kann nicht gelöscht werden, da noch verknüpfte Daten vorhanden sind.",
                    },
                    { status: 409 }
                );
            }
        }

        console.error("DELETE /api/devices/[id]:", error);

        return NextResponse.json(
            {
                error: "Das Gerät konnte nicht gelöscht werden.",
            },
            { status: 500 }
        );
    }
}