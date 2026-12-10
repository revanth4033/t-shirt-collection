import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getSiteSettings } from "@/lib/data/content";

/** Shell for the public site. The admin area (Phase 03) gets its own layout. */
export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:bg-signal focus:px-4 focus:py-2 focus:text-void"
      >
        Skip to content
      </a>
      <SiteHeader collectionName={settings.collectionName} />
      <main id="main">{children}</main>
      <SiteFooter settings={settings} />
      <div aria-hidden className="grain" />
    </>
  );
}
