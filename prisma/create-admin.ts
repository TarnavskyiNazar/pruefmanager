import "dotenv/config";

import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL_POOLED;

if (!connectionString) {
    throw new Error(
        "DATABASE_URL_POOLED is not defined."
    );
}

const adapter = new PrismaPg({
    connectionString,
});

const prisma = new PrismaClient({
    adapter,
});

async function main() {
    const name = process.env.ADMIN_NAME?.trim();
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
        throw new Error(
            "ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must be defined."
        );
    }

    if (
        password.length < 16 ||
        Buffer.byteLength(password, "utf8") > 72 ||
        password === "YOUR_STRONG_PASSWORD"
    ) {
        throw new Error(
            "Use a strong password with at least 16 characters and no more than 72 UTF-8 bytes."
        );
    }

    const existingUser = await prisma.user.findUnique({
        where: {
            email,
        },
    });

    if (existingUser) {
        console.log("Administrator already exists.");
        console.log(`Email: ${existingUser.email}`);
        return;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
        data: {
            name,
            email,
            passwordHash,
            isActive: true,
        },
        select: {
            id: true,
            name: true,
            email: true,
            isActive: true,
        },
    });

    console.log("Administrator created successfully!");
    console.log(user);
}

main()
    .catch((error: unknown) => {
        console.error(
            error instanceof Error
                ? error.message
                : "Administrator creation failed."
        );

        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });