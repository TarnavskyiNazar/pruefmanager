"use client";

import { useState, type ReactNode } from "react";

import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";

import { useCurrentUser } from "@/context/UserContext";

interface DashboardLayoutProps {
    children: ReactNode;
    title?: string;
    subtitle?: string;
}

export default function DashboardLayout({
    children,
    title,
    subtitle,
}: DashboardLayoutProps) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const user = useCurrentUser();

    return (
        <div className="flex min-h-screen bg-gray-100">
            <Sidebar
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            <div className="flex min-w-0 flex-1 flex-col">
                <Header
                    title={title}
                    subtitle={subtitle}
                    userName={user.name}
                    isMenuOpen={isSidebarOpen}
                    onMenuClick={() => setIsSidebarOpen(true)}
                />

                <main className="flex-1 p-4 sm:p-6 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}