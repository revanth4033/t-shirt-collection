import type { MetadataRoute } from "next";

import { siteUrl } from "@/config/site";

/** Public pages are indexable; the admin area (Phase 03) is not. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
