import "server-only";

import { NextResponse } from "next/server";
import { getActiveUser } from "@/lib/auth-guard";

const safeMethods = new Set([
    "GET",
    "HEAD",
    "OPTIONS",
]);

function isTrustedOrigin(request: Request): boolean {
    const configuredOrigin = process.env.APP_ORIGIN;
    const requestOrigin = request.headers.get("origin");

    if (!configuredOrigin || !requestOrigin) {
        return false;
    }

    try {
        const trustedOrigin = new URL(configuredOrigin).origin;

        return requestOrigin === trustedOrigin;
    } catch {
        return false;
    }
}

export async function requireApiAuth(request: Request) {
    const user = await getActiveUser();

    if (!user) {
        return {
            authorized: false as const,
            response: NextResponse.json(
                {
                    error: "Sie sind nicht angemeldet.",
                },
                {
                    status: 401,
                }
            ),
        };
    }

    if (
        !safeMethods.has(request.method.toUpperCase()) &&
        !isTrustedOrigin(request)
    ) {
        return {
            authorized: false as const,
            response: NextResponse.json(
                {
                    error: "Die Anfrage wurde aus Sicherheitsgründen abgelehnt.",
                },
                {
                    status: 403,
                }
            ),
        };
    }

    return {
        authorized: true as const,
        user,
    };
}