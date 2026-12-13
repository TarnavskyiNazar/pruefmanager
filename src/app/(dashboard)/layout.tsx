import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { getActiveUser } from "@/lib/auth-guard";
import { UserProvider } from "@/context/UserContext";

interface ProtectedLayoutProps {
    children: ReactNode;
}

export default async function ProtectedLayout({
    children,
}: ProtectedLayoutProps) {
    const user = await getActiveUser();

    if (!user) {
        redirect("/login");
    }

    return (
        <UserProvider
            user={{
                name: user.name,
            }}
        >
            {children}
        </UserProvider>
    );
}