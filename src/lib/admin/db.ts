import "server-only";

import { io } from "next/cache";

import { requireAdmin } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Supabase client for CMS reads and writes. Verifies admin access first (the
 * app-level check), then queries as the signed-in admin, so the database's
 * RLS policies (public.is_admin(), including the live-session check) apply too.
 */
export async function getAdminClient() {
  await requireAdmin();
  await io();
  return createSupabaseServerClient();
}

/** A data error the admin pages can show as-is. */
export class CmsDataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CmsDataError";
  }
}

interface PostgrestLikeError {
  code?: string;
  message?: string;
}

/** Turns a Supabase error into a message an administrator can act on. */
export function describeDbError(error: PostgrestLikeError): string {
  if (error.code === "PGRST205" || error.code === "42P01") {
    return "The CMS tables don't exist yet. Run the Phase 04 migration in the Supabase SQL Editor (see docs/cms-setup.md).";
  }
  if (error.code === "42501") {
    return "The database refused this request. Your session may have ended: sign out, sign in again and retry.";
  }
  return "The database couldn't complete this request. Try again in a moment.";
}

export type Loaded<T> = { ok: true; data: T } | { ok: false; error: string };

/**
 * Runs a CMS data load and returns the data or a displayable error, so pages
 * can render outside try/catch. Next.js redirects (e.g. a session that ended)
 * are re-thrown, not swallowed.
 */
export async function attempt<T>(task: () => Promise<T>, fallback: string): Promise<Loaded<T>> {
  const { unstable_rethrow } = await import("next/navigation");
  try {
    return { ok: true, data: await task() };
  } catch (error) {
    unstable_rethrow(error);
    return { ok: false, error: error instanceof CmsDataError ? error.message : fallback };
  }
}
