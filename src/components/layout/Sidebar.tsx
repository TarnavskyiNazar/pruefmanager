"use client";

import { useRef, useState } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { signOut } from "next-auth/react";

import {
    LayoutDashboard,
    Building2,
    Monitor,
    ClipboardCheck,
    CalendarDays,
    FileText,
    Settings,
    LogOut,
    ShieldCheck,
    X,
    LoaderCircle,
} from "lucide-react";

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

const navigationItems = [
    {
        label: "Übersicht",
        icon: LayoutDashboard,
        href: "/",
        enabled: true,
    },
    {
        label: "Kunden",
        icon: Building2,
        href: "/kunden",
        enabled: true,
    },
    {
        label: "Geräte",
        icon: Monitor,
        href: "/geraete",
        enabled: true,
    },
    {
        label: "Prüfungen",
        icon: ClipboardCheck,
        href: "/pruefungen",
        enabled: true,
    },
    {
        label: "Termine",
        icon: CalendarDays,
        href: "/termine",
        enabled: false,
    },
    {
        label: "Berichte",
        icon: FileText,
        href: "/berichte",
        enabled: false,
    },
];

export default function Sidebar({
    isOpen,
    onClose,
}: SidebarProps) {
    const pathname = usePathname();

    const [isSigningOut, setIsSigningOut] = useState(false);
    const [logoutError, setLogoutError] = useState("");

    const signingOutRef = useRef(false);

    async function handleLogout() {
        if (signingOutRef.current) {
            return;
        }

        signingOutRef.current = true;

        setIsSigningOut(true);
        setLogoutError("");

        try {
            await signOut({
                redirect: true,
                redirectTo: "/login",
            });
        } catch (error) {
            console.error("Logout failed:", error);

            setLogoutError(
                "Die Abmeldung ist fehlgeschlagen. Bitte versuchen Sie es erneut."
            );

            signingOutRef.current = false;
            setIsSigningOut(false);
        }
    }

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <button
                    type="button"
                    aria-label="Menü schließen"
                    onClick={onClose}
                    className="fixed inset-0 z-40 bg-black/50 lg:hidden"
                />
            )}

            {/* Sidebar */}
            <aside
                id="main-sidebar"
                onKeyDown={(event) => {
                    if (event.key === "Escape") {
                        onClose();
                    }
                }}
                className={`fixed inset-y-0 left-0 z-50 w-64 max-w-[85vw] shrink-0 flex-col overflow-y-auto bg-gray-900 text-white lg:sticky lg:top-0 lg:z-auto lg:flex lg:h-screen ${isOpen ? "flex" : "hidden"
                    }`}
            >
                {/* Logo */}
                <div className="flex items-center gap-3 border-b border-gray-800 px-5 py-6">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-600">
                        <ShieldCheck size={26} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-lg font-bold">
                            PrüfManager
                        </p>

                        <p className="text-xs text-gray-400">
                            Digital Inspection
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Menü schließen"
                        className="rounded-lg p-1 text-gray-400 hover:bg-gray-800 hover:text-white lg:hidden"
                    >
                        <X size={22} />
                    </button>
                </div>

                {/* Navigation */}
                <nav
                    aria-label="Hauptnavigation"
                    className="flex-1 px-4 py-6"
                >
                    <p className="mb-4 px-3 text-xs font-semibold tracking-wider text-gray-500">
                        HAUPTMENÜ
                    </p>

                    <div className="space-y-2">
                        {navigationItems.map((item) => {
                            const Icon = item.icon;

                            const isActive =
                                item.href === "/"
                                    ? pathname === "/"
                                    : pathname === item.href ||
                                    pathname.startsWith(
                                        `${item.href}/`
                                    );

                            const baseClassName =
                                "flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors";

                            if (!item.enabled) {
                                return (
                                    <button
                                        key={item.label}
                                        type="button"
                                        disabled
                                        className={`${baseClassName} cursor-not-allowed text-gray-400`}
                                    >
                                        <Icon size={20} />
                                        <span>{item.label}</span>
                                    </button>
                                );
                            }

                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    onClick={onClose}
                                    aria-current={
                                        isActive ? "page" : undefined
                                    }
                                    className={`${baseClassName} ${isActive
                                            ? "bg-orange-600 text-white"
                                            : "text-gray-400 hover:bg-gray-800 hover:text-white"
                                        }`}
                                >
                                    <Icon size={20} />

                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </div>

                    {/* Additional navigation */}
                    <div className="mt-8 space-y-2 border-t border-gray-800 pt-6">

                        <button
                            type="button"
                            disabled
                            className="flex w-full cursor-not-allowed items-center gap-3 rounded-lg px-4 py-3 text-sm text-gray-400"
                        >
                            <Settings size={20} />
                            <span>Einstellungen</span>
                        </button>

                        {/* Logout */}
                        <button
                            type="button"
                            onClick={handleLogout}
                            disabled={isSigningOut}
                            aria-busy={isSigningOut}
                            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-400 transition-colors hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSigningOut ? (
                                <LoaderCircle
                                    size={20}
                                    className="animate-spin"
                                />
                            ) : (
                                <LogOut size={20} />
                            )}

                            <span>
                                {isSigningOut
                                    ? "Abmeldung läuft..."
                                    : "Abmelden"}
                            </span>
                        </button>

                        {/* Logout error */}
                        {logoutError && (
                            <p
                                role="alert"
                                className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400"
                            >
                                {logoutError}
                            </p>
                        )}
                    </div>
                </nav>

                {/* Footer */}
                <div className="border-t border-gray-800 px-6 py-4">
                    <p className="text-xs text-gray-500">
                        PrüfManager v1.0
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                        Portfolio-Projekt
                    </p>
                </div>
            </aside>
        </>
    );
}