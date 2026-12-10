"use server";

import { redirect } from "next/navigation";

import { checkAdminProfile, getAdminEmail, isServiceFailure } from "@/lib/auth/admin";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface SignInState {
  /** Form-level message. */
  error?: string;
  fieldErrors?: { email?: string; password?: string };
  /** Echoed back so the email field keeps its value after an error. */
  email?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** One message for wrong credentials AND valid non-admin accounts, so the form never reveals who is an admin. */
const REJECTED = "That email and password don't match an admin account.";
const UNAVAILABLE = "We couldn't reach the sign-in service. Check your connection and try again.";

export async function signIn(_previous: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const fieldErrors: SignInState["fieldErrors"] = {};
  if (!email) fieldErrors.email = "Enter your email address.";
  else if (!EMAIL_PATTERN.test(email) || email.length > 254) fieldErrors.email = "Enter a valid email address, like name@example.com.";
  if (!password) fieldErrors.password = "Enter your password.";
  else if (password.length > 256) fieldErrors.password = "That password is too long.";
  if (fieldErrors.email || fieldErrors.password) return { fieldErrors, email };

  const adminEmail = getAdminEmail();
  if (!getSupabaseConfig() || !adminEmail) {
    return { error: "Admin sign-in isn't configured on this server yet.", email };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error || !data.user) {
      if (error?.status === 429) {
        return { error: "Too many sign-in attempts. Wait a few minutes, then try again.", email };
      }
      if (error && isServiceFailure(error.status)) return { error: UNAVAILABLE, email };
      return { error: REJECTED, email };
    }

    const access = await checkAdminProfile(supabase, data.user, adminEmail);
    if (access.status !== "authorized") {
      // Valid account without admin rights: end its session immediately.
      await supabase.auth.signOut();
      return { error: access.status === "unavailable" ? UNAVAILABLE : REJECTED, email };
    }
  } catch {
    return { error: UNAVAILABLE, email };
  }

  redirect("/admin/dashboard");
}
