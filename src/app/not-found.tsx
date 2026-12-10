import type { Metadata } from "next";
import Link from "next/link";

import { NotFoundMessage } from "@/components/ui/not-found-message";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

/** Fallback for any unmatched URL. */
export default function NotFound() {
  return (
    <main className="container-site flex min-h-svh flex-col justify-between py-8">
      <Link href="/" className="font-condensed text-2xl text-bone hover:text-signal">
        The Doomsday Drop
      </Link>
      <NotFoundMessage
        title="This page hasn't dropped yet"
        description="The link may be wrong, or the page no longer exists. The collection has every design."
        action={{ label: "Browse the collection", href: "/collection" }}
      />
      <span aria-hidden />
    </main>
  );
}
