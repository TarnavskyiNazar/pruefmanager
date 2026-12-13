import {
    Bell,
    Search,
    ChevronDown,
    Menu,
} from "lucide-react";

interface HeaderProps {
    title?: string;
    subtitle?: string;
    userName: string;
    isMenuOpen: boolean;
    onMenuClick: () => void;
}

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);

    if (parts.length === 0) {
        return "?";
    }

    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }

    return (
        parts[0][0] +
        parts[parts.length - 1][0]
    ).toUpperCase();
}

export default function Header({
    title = "Übersicht",
    subtitle = "Verwalten Sie Ihre Prüfungen",
    userName,
    isMenuOpen,
    onMenuClick,
}: HeaderProps) {
    const displayName = userName.trim() || "Benutzer";
    const initials = getInitials(displayName);

    return (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-4 sm:gap-4 sm:px-6 lg:px-8">

            {/* Mobile menu and page title */}
            <div className="flex min-w-0 flex-1 items-center gap-3">

                <button
                    type="button"
                    onClick={onMenuClick}
                    aria-label="Menü öffnen"
                    aria-expanded={isMenuOpen}
                    aria-controls="main-sidebar"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-600 text-white transition-colors hover:bg-orange-700 lg:hidden"
                >
                    <Menu size={23} />
                </button>

                <div className="min-w-0">
                    <h2 className="text-lg font-bold text-gray-900 sm:text-2xl">
                        {title}
                    </h2>

                    <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                        {subtitle}
                    </p>
                </div>
            </div>

            {/* Header actions */}
            <div className="flex shrink-0 items-center gap-2 sm:gap-5">

                {/* Search */}
                <div className="relative hidden md:block">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                        type="search"
                        placeholder="Suchen..."
                        aria-label="Suchen"
                        disabled
                        className="w-56 rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm text-gray-700 outline-none disabled:cursor-not-allowed"
                    />
                </div>

                {/* Notifications */}
                <button
                    type="button"
                    aria-label="Benachrichtigungen"
                    disabled
                    className="relative rounded-lg p-1.5 text-gray-600 disabled:cursor-not-allowed sm:p-2"
                >
                    <Bell size={22} />
                </button>

                {/* User profile */}
                <div className="flex items-center gap-3 border-l border-gray-200 pl-2 sm:pl-4">

                    <div
                        title={displayName}
                        aria-label={displayName}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-sm font-semibold text-orange-700 sm:h-10 sm:w-10 sm:text-base"
                    >
                        {initials}
                    </div>

                    <div className="hidden min-w-0 max-w-40 sm:block">
                        <p
                            title={displayName}
                            className="truncate text-sm font-semibold text-gray-900"
                        >
                            {displayName}
                        </p>

                        <p className="text-xs text-gray-500">
                            Administrator
                        </p>
                    </div>

                    <ChevronDown
                        size={16}
                        className="hidden shrink-0 text-gray-400 sm:block"
                    />
                </div>
            </div>
        </header>
    );
}