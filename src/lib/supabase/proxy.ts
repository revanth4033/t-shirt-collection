import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { getSupabaseConfig, supabaseCookieOptions } from "./config";

/** Pages under /admin that signed-out visitors may open. */
const PUBLIC_ADMIN_PATHS = new Set(["/admin", "/admin/logout"]);

/**
 * Runs in the Proxy for /admin routes:
 * 1. Refreshes the Supabase session and writes renewed cookies to the response.
 * 2. Sends signed-out visitors from protected admin pages to the login page.
 * 3. Marks every admin response as private and uncacheable.
 *
 * This is the first gate only. Every protected page and action verifies the
 * user and their admin profile again on the server.
 */
export async function updateAdminSession(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isPublicAdminPath = PUBLIC_ADMIN_PATHS.has(path);
  const config = getSupabaseConfig();

  // Without configuration nobody can be verified: only the login page (which
  // explains the problem) is reachable.
  if (!config) {
    return isPublicAdminPath ? noStore(NextResponse.next({ request })) : redirectToLogin(request);
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(config.url, config.publishableKey, {
    cookieOptions: supabaseCookieOptions,
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // Nothing may run between creating the client and getClaims(): it is what
  // refreshes an expiring session.
  let signedIn = false;
  try {
    const { data } = await supabase.auth.getClaims();
    signedIn = Boolean(data?.claims?.sub);
  } catch {
    // Auth service unreachable: treat as signed out. Pages show their own error state.
    signedIn = false;
  }

  if (!signedIn && !isPublicAdminPath) {
    const redirect = redirectToLogin(request);
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  }

  return noStore(response);
}

function redirectToLogin(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = "/admin";
  url.search = "";
  return noStore(NextResponse.redirect(url));
}

/** Admin pages must never be stored by browsers, proxies or the back/forward cache. */
function noStore(response: NextResponse) {
  response.headers.set("Cache-Control", "private, no-cache, no-store, max-age=0, must-revalidate");
  return response;
}
