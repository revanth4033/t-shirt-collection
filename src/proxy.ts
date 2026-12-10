import type { NextRequest } from "next/server";

import { guardProductRoute } from "@/lib/product-guard";
import { updateAdminSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/products/")) return guardProductRoute(request);
  return updateAdminSession(request);
}

/**
 * - /admin: session refresh and sign-in redirect.
 * - /products/<slug>: real 404s for unknown, draft and unpublished products.
 * Every other public page stays static and never runs Proxy.
 */
export const config = {
  matcher: ["/admin", "/admin/:path*", "/products/:slug"],
};
