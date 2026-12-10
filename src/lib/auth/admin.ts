import "server-only";

import { io } from "next/cache";
import { redirect } from "next/navigation";
import { cache } from "react";

import type { SupabaseClient, User } from "@supabase/supabase-js";

import { getSupabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Admin authorization (Data Access Layer). Every admin page, layout and action
 * decides access through this module, on the server. A user is an admin only
 * when ALL of these hold:
 *   1. Supabase Auth confirms the session (getUser asks the Auth server, so a
 *      signed-out or revoked session is rejected even if its cookie survives).
 *   2. An admin_profiles row exists whose id is that user's id (RLS only lets a
 *      user read their own row; nobody can write one through the API).
 *   3. The profile email, the account email and the server-only ADMIN_EMAIL
 *      all match.
 */

export interface AdminUser {
  id: string;
  email: string;
  role: string;
}

export type AdminAccess =
  | { status: "authorized"; admin: AdminUser }
  /** Signed in, but not an administrator. */
  | { status: "forbidden" }
  | { status: "unauthenticated" }
  /** Missing environment variables. */
  | { status: "misconfigured" }
  /** Supabase could not be reached or returned an unexpected error. */
  | { status: "unavailable" };

export function getAdminEmail(): string | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return email ? email : null;
}

function sameEmail(a: string | null | undefined, b: string | null | undefined) {
  return Boolean(a && b && a.trim().toLowerCase() === b.trim().toLowerCase());
}

/** Resolves the current visitor's admin access. Deduplicated per request. */
export const getAdminAccess = cache(async (): Promise<AdminAccess> => {
  const adminEmail = getAdminEmail();
  if (!getSupabaseConfig() || !adminEmail) return { status: "misconfigured" };

  try {
    // Must come before creating the client: Supabase starts restoring the
    // session (and reads the clock for token expiry) as soon as it's created.
    // io() marks this as request-time work so Partial Prefetching never tries
    // to prerender the session check.
    await io();
    const supabase = await createSupabaseServerClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      // No session, expired session or revoked session all mean "sign in again".
      // Only a 5xx (or no status: network failure) means the service is down.
      if (userError && isServiceFailure(userError.status) && userError.name !== "AuthSessionMissingError") {
        return { status: "unavailable" };
      }
      return { status: "unauthenticated" };
    }

    return await checkAdminProfile(supabase, userData.user, adminEmail);
  } catch {
    return { status: "unavailable" };
  }
});

/** No status (network failure), 0, or 5xx: the service is down rather than the user being signed out. */
export function isServiceFailure(status: number | undefined) {
  return status === undefined || status === 0 || status >= 500;
}

/**
 * Checks a verified Supabase user against admin_profiles and ADMIN_EMAIL.
 * `supabase` must carry that user's session so RLS returns their own row.
 */
export async function checkAdminProfile(
  supabase: SupabaseClient,
  user: User,
  adminEmail: string,
): Promise<AdminAccess> {
  const { data: profile, error } = await supabase
    .from("admin_profiles")
    .select("id, email, role")
    .eq("id", user.id)
    .maybeSingle<AdminUser>();

  if (error) return { status: "unavailable" };

  const authorized =
    profile !== null &&
    profile.id === user.id &&
    profile.role === "admin" &&
    sameEmail(profile.email, user.email) &&
    sameEmail(user.email, adminEmail);

  if (!authorized) return { status: "forbidden" };
  return { status: "authorized", admin: { id: user.id, email: profile.email, role: profile.role } };
}

/**
 * For protected pages and actions: returns the admin, or redirects to the
 * login page (which explains forbidden/unavailable states without looping).
 */
export async function requireAdmin(): Promise<AdminUser> {
  const access = await getAdminAccess();
  if (access.status !== "authorized") redirect("/admin");
  return access.admin;
}
