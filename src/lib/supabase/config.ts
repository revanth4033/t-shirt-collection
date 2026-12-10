/**
 * Supabase connection settings. Only public values live here: the project URL
 * and the publishable key are safe in the browser because every table is
 * protected by Row Level Security. No secret or service-role key is used.
 *
 * The NEXT_PUBLIC_ names must stay written out literally so Next.js can inline
 * them into browser bundles.
 */

/**
 * Auth cookie options shared by every Supabase client. In production the
 * cookies carry the Secure flag, so browsers only send them over HTTPS
 * (and http://localhost, which browsers treat as secure).
 */
export const supabaseCookieOptions = {
  secure: process.env.NODE_ENV === "production",
};

export interface SupabaseConfig {
  url: string;
  publishableKey: string;
}

export class SupabaseConfigError extends Error {
  constructor() {
    super(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.",
    );
    this.name = "SupabaseConfigError";
  }
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) return null;
  return { url, publishableKey };
}

export function requireSupabaseConfig(): SupabaseConfig {
  const config = getSupabaseConfig();
  if (!config) throw new SupabaseConfigError();
  return config;
}
