import Link from "next/link";

import { primaryNav } from "@/config/site";
import { getWhatsAppContactUrl } from "@/lib/whatsapp";
import type { SiteSettings } from "@/types/content";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const contactLinks = [
    { label: "Instagram", href: settings.instagramUrl },
    { label: "WhatsApp", href: getWhatsAppContactUrl(settings.whatsappNumber) },
  ];

  return (
    <footer className="border-t border-line">
      <div className="container-site grid gap-14 pt-20 pb-10 md:grid-cols-12 md:gap-8 md:pt-28">
        <div className="md:col-span-6 lg:col-span-5">
          <p className="font-condensed text-display-md text-bone">{settings.collectionName}</p>
          <p className="mt-5 max-w-sm text-ash">{settings.footerDescription}</p>
        </div>

        <nav aria-label="Footer" className="md:col-span-3 lg:col-start-8 lg:col-span-2">
          <h2 className="text-sm text-ash">Pages</h2>
          <ul className="mt-4 space-y-2">
            {primaryNav.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-bone transition-colors hover:text-signal">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3 lg:col-span-2">
          <h2 className="text-sm text-ash">Contact</h2>
          <ul className="mt-4 space-y-2">
            {contactLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-bone transition-colors hover:text-signal"
                >
                  {link.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <p className="border-t border-line pt-8 text-sm text-ash md:col-span-12">
          {settings.copyrightText}
        </p>
      </div>
    </footer>
  );
}
