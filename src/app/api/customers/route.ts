import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/api-auth";

import {
    mapCustomer,
    customerStatusToDatabase,
} from "@/lib/mappers";

import { customerSchema } from "@/lib/validation";

export const runtime = "nodejs";

// GET /api/customers
// Get all customers

export async function GET(request: Request) {    try {
const authorization = await requireApiAuth(request);
        if (!authorization.authorized) {
            return authorization.response;
        }

        const customers = await prisma.customer.findMany({
            include: {
                _count: {
                    select: {
                        devices: true,
                    },
                },
            },

            orderBy: {
                companyName: "asc",
            },
        });

        return NextResponse.json(
            customers.map(mapCustomer),
            { status: 200 }
        );

    } catch (error) {
        console.error("GET /api/customers:", error);

        return NextResponse.json(
            {
                error: "Die Kunden konnten nicht geladen werden.",
            },
            { status: 500 }
        );
    }
}

// POST /api/customers
// Create a new customer

export async function POST(request: Request) {
    try {
const authorization = await requireApiAuth(request);
        if (!authorization.authorized) {
            return authorization.response;
        }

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

        const customer = await prisma.customer.create({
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

            include: {
                _count: {
                    select: {
                        devices: true,
                    },
                },
            },
        });

        return NextResponse.json(
            mapCustomer(customer),
            { status: 201 }
        );

    } catch (error) {
        console.error("POST /api/customers:", error);

        return NextResponse.json(
            {
                error: "Der Kunde konnte nicht erstellt werden.",
            },
            { status: 500 }
        );
    }
}