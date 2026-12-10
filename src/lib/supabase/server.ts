import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { requireSupabaseConfig, supabaseCookieOptions } from "./config";

/**
 * Supabase client for Server Components, Server Actions and Route Handlers,
 * bound to the current request's cookies. Create a new one per request;
 * never store it in a module-level variable.
 */
export async function createSupabaseServerClient() {
  const { url, publishableKey } = requireSupabaseConfig();
  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    cookieOptions: supabaseCookieOptions,
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot write cookies. Safe to ignore: the Proxy
          // refreshes the session on every admin request.
        }
      },
    },
  });
}
