"use client";

import dynamic from "next/dynamic";

const DashboardView = dynamic(
  () => import("@/components/dashboard/dashboard-view"),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-screen flex-col bg-background">
        <div className="h-16 border-b border-border bg-card" />
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
          <div className="h-10 w-56 animate-pulse rounded-lg bg-secondary" />
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-44 animate-pulse rounded-xl border border-border bg-card"
              />
            ))}
          </div>
        </div>
      </div>
    ),
  },
);

export function DashboardClientLoader() {
  return <DashboardView />;
}
