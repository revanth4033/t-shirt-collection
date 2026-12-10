import { NextResponse, type NextRequest } from "next/server";

import { getSupabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Sign out. A plain form POST (not a client-side call) so the browser does a
 * full page load afterwards: no admin screens survive in the client router
 * cache, and the 303 replaces the POST in history.
 */
export async function POST(request: NextRequest) {
  // Only accept sign-out requests from this site's own pages.
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) {
    return new NextResponse(null, { status: 403 });
  }

  let failed = false;
  if (getSupabaseConfig()) {
    try {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.signOut();
      if (error) {
        failed = true;
        // Revoking server-side failed; still clear this browser's session.
        await supabase.auth.signOut({ scope: "local" });
      }
    } catch {
      failed = true;
    }
  }

  const target = new URL("/admin", request.url);
  target.searchParams.set("signed-out", failed ? "local" : "1");
  const response = NextResponse.redirect(target, 303);

  // Belt and braces: delete any Supabase auth cookie left on this browser
  // (delete() sends an already-expired cookie, so the browser removes it).
  request.cookies
    .getAll()
    .filter((cookie) => cookie.name.startsWith("sb-"))
    .forEach((cookie) => response.cookies.delete({ name: cookie.name, path: "/" }));
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
