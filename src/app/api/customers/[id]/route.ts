import { NextResponse } from "next/server";

import { Prisma } from "@/generated/prisma/client";

import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/api-auth";

import {
    mapCustomer,
    customerStatusToDatabase,
} from "@/lib/mappers";

import { customerSchema } from "@/lib/validation";

export const runtime = "nodejs";

type RouteContext = {
    params: Promise<{
        id: string;
    }>;
};

const customerInclude = {
    _count: {
        select: {
            devices: true,
        },
    },
} as const;

// GET /api/customers/[id]
// Get a single customer

export async function GET(
    request: Request,
    { params }: RouteContext
) {
    try {
const authorization = await requireApiAuth(request);
        if (!authorization.authorized) {
            return authorization.response;
        }

        const { id } = await params;

        const customer = await prisma.customer.findUnique({
            where: { id },
            include: customerInclude,
        });

        if (!customer) {
            return NextResponse.json(
                {
                    error: "Kunde nicht gefunden.",
                },
                { status: 404 }
            );
        }

        return NextResponse.json(
            mapCustomer(customer),
            { status: 200 }
        );

    } catch (error) {
        console.error("GET /api/customers/[id]:", error);

        return NextResponse.json(
            {
                error: "Der Kunde konnte nicht geladen werden.",
            },
            { status: 500 }
        );
    }
}

// PUT /api/customers/[id]
// Update a customer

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

        let body: unknown;

        try {
            body = await request.json();

        } catch {
            return NextResponse.json(
                {
                    error: "Ungültige JSON-Daten.",
                },
                { status: 400 }
            );
        }

        const result = customerSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                {
                    error: "Bitte überprüfen Sie Ihre Eingaben.",

                    details: result.error.issues.map(
                        (issue) => ({
                            field: issue.path.join("."),
                            message: issue.message,
                        })
                    ),
                },
                { status: 400 }
            );
        }

        const data = result.data;

        const customer = await prisma.customer.update({
            where: { id },

            data: {
                companyName: data.companyName,
                contactPerson: data.contactPerson,
                email: data.email,
                phone: data.phone,
                street: data.street,
                postalCode: data.postalCode,
                city: data.city,
                status: customerStatusToDatabase[data.status],
            },

            include: customerInclude,
        });

        return NextResponse.json(
            mapCustomer(customer),
            { status: 200 }
        );

    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2025"
        ) {
            return NextResponse.json(
                {
                    error: "Kunde nicht gefunden.",
                },
                { status: 404 }
            );
        }

        console.error("PUT /api/customers/[id]:", error);

        return NextResponse.json(
            {
                error: "Der Kunde konnte nicht aktualisiert werden.",
            },
            { status: 500 }
        );
    }
}

// DELETE /api/customers/[id]
// Delete a customer without assigned devices

export async function DELETE(
    request: Request,
    { params }: RouteContext
) {
    try {
const authorization = await requireApiAuth(request);
        if (!authorization.authorized) {
            return authorization.response;
        }

        const { id } = await params;

        await prisma.customer.delete({
            where: { id },
        });

        return NextResponse.json(
            {
                message: "Kunde erfolgreich gelöscht.",
            },
            { status: 200 }
        );

    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError
        ) {
            if (error.code === "P2025") {
                return NextResponse.json(
                    {
                        error: "Kunde nicht gefunden.",
                    },
                    { status: 404 }
                );
            }

            if (error.code === "P2003") {
                return NextResponse.json(
                    {
                        error:
                            "Der Kunde kann nicht gelöscht werden, da ihm noch Geräte zugeordnet sind.",
                    },
                    { status: 409 }
                );
            }
        }

        console.error("DELETE /api/customers/[id]:", error);

        return NextResponse.json(
            {
                error: "Der Kunde konnte nicht gelöscht werden.",
            },
            { status: 500 }
        );
    }
}