"use client";

import { useEffect, useState } from "react";
import {
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import DashboardLayout from "@/components/layout/DashboardLayout";
import StatsOverview from "@/components/dashboard/StatsOverview";
import InspectionChart from "@/components/dashboard/InspectionChart";
import UpcomingInspections from "@/components/dashboard/UpcomingInspections";
import RecentInspections from "@/components/dashboard/RecentInspections";

import { getCustomers } from "@/lib/customers-api";
import { getDevices } from "@/lib/devices-api";
import { getInspections } from "@/lib/inspections-api";

import { ApiError } from "@/lib/api";

import {
  buildDashboardData,
  type DashboardData,
} from "@/lib/dashboard";

export default function Home() {
  const [dashboardData, setDashboardData] =
    useState<DashboardData | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Load dashboard data
  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      try {
        const [customers, devices, inspections] =
          await Promise.all([
            getCustomers(controller.signal),
            getDevices(controller.signal),
            getInspections(controller.signal),
          ]);

        if (controller.signal.aborted) return;

        const data = buildDashboardData(
          customers,
          devices,
          inspections
        );

        setDashboardData(data);
        setError("");
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error instanceof ApiError
            ? error.message
            : "Die Dashboard-Daten konnten nicht geladen werden."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => controller.abort();
  }, [reloadKey]);

  // Reload dashboard
  function handleReload() {
    if (isLoading) return;

    setError("");
    setIsLoading(true);
    setReloadKey((previous) => previous + 1);
  }

  return (
    <DashboardLayout
      title="Übersicht"
      subtitle="Verwalten Sie Ihre Prüfungen"
    >
      <div className="space-y-6">
        {/* Page heading */}
        <section className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Willkommen im PrüfManager
            </h1>

            <p className="mt-2 text-sm text-gray-500 sm:text-base">
              Hier finden Sie alle wichtigen Informationen
              zu Ihren Kunden, Geräten und Prüfungen
              auf einen Blick.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReload}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={isLoading ? "animate-spin" : ""}
            />

            Aktualisieren
          </button>
        </section>

        {/* Error state */}
        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
          >
            <div className="flex min-w-0 items-start gap-3">
              <AlertCircle
                size={20}
                className="shrink-0 text-red-600"
              />

              <div>
                <p className="text-sm font-medium text-red-700">
                  {error}
                </p>

                {dashboardData && (
                  <p className="mt-1 text-xs text-red-600">
                    Es werden die zuletzt geladenen
                    Daten angezeigt.
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleReload}
              disabled={isLoading}
              className="flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Erneut laden
            </button>
          </div>
        )}

        {/* Loading state */}
        {isLoading ? (
          <div
            role="status"
            className="flex min-h-80 flex-col items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white shadow-sm"
          >
            <LoaderCircle
              size={36}
              className="animate-spin text-orange-600"
            />

            <p className="text-sm font-medium text-gray-700">
              Dashboard wird geladen...
            </p>

            <p className="text-xs text-gray-500">
              Kunden, Geräte und Prüfungen werden abgerufen.
            </p>
          </div>
        ) : dashboardData ? (
          <>
            {/* Statistics */}
            <StatsOverview
              stats={dashboardData.stats}
            />

            {/* Chart and upcoming inspections */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <InspectionChart
                stats={dashboardData.stats}
              />

              <UpcomingInspections
                inspections={
                  dashboardData.upcomingInspections
                }
              />
            </div>

            {/* Recent inspections */}
            <RecentInspections
              inspections={
                dashboardData.recentInspections
              }
            />
          </>
        ) : null}
      </div>
    </DashboardLayout>
  );
}