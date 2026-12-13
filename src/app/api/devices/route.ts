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

// GET /api/devices

export async function GET(request: Request) {    try {
const authorization = await requireApiAuth(request);
        if (!authorization.authorized) {
            return authorization.response;
        }

        const devices = await prisma.device.findMany({
            orderBy: {
                name: "asc",
            },
        });

        return NextResponse.json(
            devices.map(mapDevice)
        );
    } catch (error) {
        console.error("GET /api/devices:", error);

        return NextResponse.json(
            {
                error: "Die Geräte konnten nicht geladen werden.",
            },
            {
                status: 500,
            }
        );
    }
}

// POST /api/devices

export async function POST(request: Request) {
    try {
const authorization = await requireApiAuth(request);
        if (!authorization.authorized) {
            return authorization.response;
        }

        const body = await request.json().catch(() => null);

        const result = deviceSchema.safeParse(body);

        // Validate request data

        if (!result.success) {
            return NextResponse.json(
                {
                    error: "Bitte überprüfen Sie Ihre Eingaben.",
                    details: result.error.issues.map((issue) => ({
                        field: issue.path.join("."),
                        message: issue.message,
                    })),
                },
                {
                    status: 400,
                }
            );
        }

        const data = result.data;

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
                {
                    status: 404,
                }
            );
        }

        // Check inventory number uniqueness

        const existingDevice = await prisma.device.findFirst({
            where: {
                inventoryNumber: {
                    equals: data.inventoryNumber,
                    mode: "insensitive",
                },
            },
            select: {
                id: true,
            },
        });

        if (existingDevice) {
            return NextResponse.json(
                {
                    error: "Diese Inventarnummer ist bereits vergeben.",
                },
                {
                    status: 409,
                }
            );
        }

        // Create device in PostgreSQL

        const device = await prisma.device.create({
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

        return NextResponse.json(
            mapDevice(device),
            {
                status: 201,
            }
        );
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError
        ) {
            // Unique constraint violation

            if (error.code === "P2002") {
                return NextResponse.json(
                    {
                        error: "Diese Inventarnummer ist bereits vergeben.",
                    },
                    {
                        status: 409,
                    }
                );
            }

            // Foreign key constraint violation

            if (error.code === "P2003") {
                return NextResponse.json(
                    {
                        error: "Der ausgewählte Kunde ist nicht mehr verfügbar.",
                    },
                    {
                        status: 409,
                    }
                );
            }
        }

        console.error("POST /api/devices:", error);

        return NextResponse.json(
            {
                error: "Das Gerät konnte nicht gespeichert werden.",
            },
            {
                status: 500,
            }
        );
    }
}