import type { Metadata } from "next";
import { Suspense } from "react";

import { SettingsForm } from "@/components/admin/settings-form";
import { LoadError, Notice, PageHeader } from "@/components/admin/ui";
import { attempt } from "@/lib/admin/db";
import { getSiteSettingsForAdmin } from "@/lib/admin/settings";

export const metadata: Metadata = { title: "Website settings" };

export default function SettingsPage() {
  return (
    <div className="max-w-4xl space-y-8">
      <PageHeader
        title="Website settings"
        description="Contact details, product defaults and site information, managed in one place."
      />
      <Suspense
        fallback={
          <div aria-busy="true" aria-label="Loading settings" className="h-[32rem] border border-line bg-coal/60" />
        }
      >
        <Settings />
      </Suspense>
    </div>
  );
}

async function Settings() {
  const loaded = await attempt(getSiteSettingsForAdmin, "Couldn't load settings.");
  if (!loaded.ok) return <LoadError message={loaded.error} />;
  const { settings, saved } = loaded.data;
  return (
    <div className="space-y-6">
      {saved ? null : (
        <Notice tone="info">
          Showing the website&apos;s original settings. Saving a section stores it in the CMS.
        </Notice>
      )}
      <SettingsForm settings={settings} />
    </div>
  );
}
