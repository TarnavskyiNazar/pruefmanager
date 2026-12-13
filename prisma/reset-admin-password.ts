import "dotenv/config";

import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL_POOLED;

if (!connectionString) {
    throw new Error("DATABASE_URL_POOLED is not defined.");
}

const prisma = new PrismaClient({
    adapter: new PrismaPg({
        connectionString,
    }),
});

async function main() {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
        throw new Error(
            "ADMIN_EMAIL and ADMIN_PASSWORD must be defined."
        );
    }

    if (
        password.length < 16 ||
        Buffer.byteLength(password, "utf8") > 72 ||
        password === "ТВІЙ_НОВИЙ_ПАРОЛЬ"
    ) {
        throw new Error("Invalid password.");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.update({
        where: {
            email,
        },
        data: {
            passwordHash,
        },
        select: {
            email: true,
            passwordHash: true,
        },
    });

    const isValid = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!isValid) {
        throw new Error("Password verification failed.");
    }

    console.log("Password updated successfully!");
    console.log("Email:", user.email);
    console.log("Password verification:", isValid);
}

main()
    .catch((error: unknown) => {
        console.error(
            error instanceof Error
                ? error.message
                : "Password reset failed."
        );

        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });