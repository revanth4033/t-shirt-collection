import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Design not found",
  robots: { index: false, follow: false },
};

/**
 * Proxy rewrites unknown, draft and unpublished product URLs here.
 * notFound() runs at the top of the page, outside any Suspense boundary, so
 * the HTTP 404 status is kept every time this page is prerendered or
 * refreshed in the background (a notFound() inside Suspense can be stored as
 * a 200 once rendering has started).
 */
export default function MissingProductPage() {
  notFound();
}
