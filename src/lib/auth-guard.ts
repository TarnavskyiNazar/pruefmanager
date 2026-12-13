import "server-only";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function getActiveUser() {
    const session = await auth();

    if (!session?.user?.id) {
        return null;
    }

    const user = await prisma.user.findUnique({
        where: {
            id: session.user.id,
        },
        select: {
            id: true,
            name: true,
            email: true,
            isActive: true,
        },
    });

    if (!user || !user.isActive) {
        return null;
    }

    return user;
}