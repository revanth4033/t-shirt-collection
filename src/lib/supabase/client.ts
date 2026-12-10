import { createBrowserClient } from "@supabase/ssr";

import { requireSupabaseConfig, supabaseCookieOptions } from "./config";

/**
 * Supabase client for Client Components. The session lives in cookies shared
 * with the server, so server-side checks always see the same session.
 * Never use it to decide access: authorization happens on the server.
 */
export function createSupabaseBrowserClient() {
  const { url, publishableKey } = requireSupabaseConfig();
  return createBrowserClient(url, publishableKey, { cookieOptions: supabaseCookieOptions });
}
