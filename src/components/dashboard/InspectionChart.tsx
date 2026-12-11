"use client";

import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Tooltip,
} from "recharts";

import type { DashboardStats } from "@/lib/dashboard";

interface InspectionChartProps {
    stats: DashboardStats;
}

export default function InspectionChart({
    stats,
}: InspectionChartProps) {
    const inspectionData = [
        {
            name: "Bestanden",
            value: stats.passedInspections,
            color: "#16a34a",
        },
        {
            name: "Ausstehend",
            value: stats.pendingInspections,
            color: "#f59e0b",
        },
        {
            name: "Nicht bestanden",
            value: stats.failedInspections,
            color: "#dc2626",
        },
    ];

    const total = stats.totalInspections;
    const successRate = stats.successRate;

    const chartData = inspectionData.filter(
        (item) => item.value > 0
    );

    return (
        <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            {/* Heading */}
            <div>
                <h2 className="text-lg font-semibold text-gray-900">
                    Prüfstatus
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Verteilung der aktuellen Prüfergebnisse
                </p>
            </div>

            {/* Chart and legend */}
            <div className="mt-6 grid items-center gap-6 sm:grid-cols-2">
                <div className="relative h-64 min-w-0">
                    {total > 0 ? (
                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    innerRadius="60%"
                                    outerRadius="85%"
                                    paddingAngle={3}
                                    stroke="none"
                                >
                                    {chartData.map((item) => (
                                        <Cell
                                            key={item.name}
                                            fill={item.color}
                                        />
                                    ))}
                                </Pie>

                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex h-full items-center justify-center">
                            <div className="h-48 w-48 rounded-full border-[28px] border-gray-100" />
                        </div>
                    )}

                    {/* Total inside chart */}
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-bold text-gray-900">
                            {total}
                        </span>

                        <span className="text-xs text-gray-500">
                            Prüfungen insgesamt
                        </span>
                    </div>
                </div>

                {/* Legend */}
                <div className="space-y-5">
                    {inspectionData.map((item) => {
                        const percentage =
                            total > 0
                                ? (item.value / total) * 100
                                : 0;

                        return (
                            <div
                                key={item.name}
                                className="flex items-center justify-between gap-3"
                            >
                                <div className="flex items-center gap-3">
                                    <span
                                        className="h-3 w-3 shrink-0 rounded-full"
                                        style={{
                                            backgroundColor: item.color,
                                        }}
                                    />

                                    <div>
                                        <p className="text-sm font-medium text-gray-700">
                                            {item.name}
                                        </p>

                                        <p className="text-xs text-gray-500">
                                            {percentage.toLocaleString(
                                                "de-DE",
                                                {
                                                    maximumFractionDigits: 2,
                                                }
                                            )}
                                            %
                                        </p>
                                    </div>
                                </div>

                                <span className="text-lg font-semibold text-gray-900">
                                    {item.value}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Empty state */}
            {total === 0 && (
                <p className="mt-4 text-center text-sm text-gray-500">
                    Es sind noch keine Prüfungen vorhanden.
                </p>
            )}

            {/* Success rate */}
            <div className="mt-6 border-t border-gray-200 pt-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-gray-600">
                        Anteil bestandener Prüfungen
                    </span>

                    <span className="text-sm font-bold text-green-600">
                        {successRate.toLocaleString("de-DE", {
                            maximumFractionDigits: 1,
                        })}
                        %
                    </span>
                </div>

                <div
                    role="progressbar"
                    aria-label="Anteil bestandener Prüfungen"
                    aria-valuenow={successRate}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-2.5 overflow-hidden rounded-full bg-gray-100"
                >
                    <div
                        className="h-full rounded-full bg-green-600 transition-all"
                        style={{
                            width: `${successRate}%`,
                        }}
                    />
                </div>
            </div>
        </section>
    );
}