import type { Metadata } from "next";
import { Suspense } from "react";

import { HeroEditor } from "@/components/admin/hero-editor";
import { LoadError, PageHeader } from "@/components/admin/ui";
import { attempt } from "@/lib/admin/db";
import { getHeroForAdmin } from "@/lib/admin/settings";

export const metadata: Metadata = { title: "Hero experience" };

export default function HeroExperiencePage() {
  return (
    <div className="max-w-5xl space-y-8">
      <PageHeader
        title="Hero experience"
        description="Choose the homepage hero and manage the Doomsday hero's footage, logo, words and countdown. Preview your changes, then save to publish."
      />
      <Suspense fallback={<div aria-busy="true" aria-label="Loading hero settings" className="h-[40rem] border border-line bg-coal/60" />}>
        <Editor />
      </Suspense>
    </div>
  );
}

async function Editor() {
  const loaded = await attempt(getHeroForAdmin, "Couldn't load the hero settings.");
  if (!loaded.ok) return <LoadError message={loaded.error} />;
  return <HeroEditor saved={loaded.data.experience} stored={loaded.data.saved} />;
}
