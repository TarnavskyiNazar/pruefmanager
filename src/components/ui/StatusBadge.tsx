
import {
    CircleCheck,
    Clock,
    CircleAlert,
} from "lucide-react";

import type { InspectionStatus } from "@/types/inspection";

interface StatusBadgeProps {
    status: InspectionStatus;
}

const statusConfig = {
    Bestanden: {
        className: "bg-green-100 text-green-700",
        icon: CircleCheck,
    },
    Ausstehend: {
        className: "bg-orange-100 text-orange-700",
        icon: Clock,
    },
    "Nicht bestanden": {
        className: "bg-red-100 text-red-700",
        icon: CircleAlert,
    },
};

export default function StatusBadge({
    status,
}: StatusBadgeProps) {
    const config = statusConfig[status];
    const Icon = config.icon;

    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${config.className}`}
        >
            <Icon size={14} aria-hidden="true" />
            {status}
        </span>
    );
}
