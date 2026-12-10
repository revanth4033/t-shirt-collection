import type { Metadata } from "next";
import { Suspense } from "react";

import { DashboardOverview } from "@/components/admin/dashboard-overview";
import { LoadError } from "@/components/admin/ui";
import { attempt } from "@/lib/admin/db";
import { getDashboardStats } from "@/lib/admin/products";
import { getSiteSettingsForAdmin } from "@/lib/admin/settings";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = { title: "Overview" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardPlaceholder />}>
      <Overview />
    </Suspense>
  );
}

async function Overview() {
  const admin = await requireAdmin();
  const loaded = await attempt(
    () => Promise.all([getDashboardStats(), getSiteSettingsForAdmin()]),
    "Couldn't load the dashboard.",
  );
  if (!loaded.ok) {
    return (
      <div className="max-w-3xl space-y-6">
        <h1 className="font-condensed text-display-md text-bone">Overview</h1>
        <LoadError message={loaded.error} />
      </div>
    );
  }
  const [stats, { settings }] = loaded.data;
  return <DashboardOverview admin={admin} stats={stats} defaultPrice={settings.defaultPrice} />;
}

function DashboardPlaceholder() {
  return (
    <div aria-busy="true" aria-label="Loading dashboard" className="max-w-6xl space-y-10">
      <div className="h-16 w-64 bg-coal" />
      <div className="h-28 border border-line bg-coal/60" />
      <div className="h-72 border border-line bg-coal/60" />
    </div>
  );
}
