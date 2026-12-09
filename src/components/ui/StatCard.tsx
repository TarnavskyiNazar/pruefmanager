
import type { LucideIcon } from "lucide-react";

type StatCardColor = "blue" | "green" | "orange" | "red";

interface StatCardProps {
    title: string;
    value: number;
    description: string;
    icon: LucideIcon;
    color: StatCardColor;
}

const colorStyles: Record<StatCardColor, string> = {
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    orange: "bg-orange-100 text-orange-600",
    red: "bg-red-100 text-red-600",
};

export default function StatCard({
    title,
    value,
    description,
    icon: Icon,
    color,
}: StatCardProps) {
    return (
        <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-medium text-gray-500">
                    {title}
                </h3>

                <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${colorStyles[color]}`}
                >
                    <Icon size={23} aria-hidden="true" />
                </div>
            </div>

            <p className="mt-4 text-3xl font-bold text-gray-900">
                {value.toLocaleString("de-DE")}
            </p>

            <p className="mt-2 text-sm text-gray-500">
                {description}
            </p>
        </article>
    );
}
