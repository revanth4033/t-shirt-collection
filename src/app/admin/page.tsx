import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { LoginForm } from "@/components/admin/login-form";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { getAdminAccess } from "@/lib/auth/admin";

export const metadata: Metadata = { title: "Sign in" };

/**
 * /admin: the sign-in screen. The access check reads the session cookie, so it
 * runs behind Suspense; everything else here is a static shell.
 */
export default function AdminLoginPage({ searchParams }: PageProps<"/admin">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col px-(--spacing-gutter) py-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="font-condensed text-2xl text-bone transition-colors hover:text-signal">
            The Doomsday Drop
          </Link>
          <span className="border border-line-strong px-2 py-0.5 text-xs text-ash">Admin</span>
        </div>

        <main className="my-auto w-full max-w-sm self-center py-16 lg:self-start lg:pl-[8%]">
          <h1 className="font-condensed text-display-md text-bone">Admin sign in</h1>
          <p className="mt-3 text-ash">Sign in to manage the drop&apos;s designs and website content.</p>
          <div className="mt-10">
            <Suspense fallback={<FormPlaceholder />}>
              <LoginGate searchParams={searchParams} />
            </Suspense>
          </div>
        </main>

        <Link href="/" className="text-sm text-ash transition-colors hover:text-bone">
          Back to the website
        </Link>
      </div>

      <AtmospherePanel />
    </div>
  );
}

async function LoginGate({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  const access = await getAdminAccess();
  if (access.status === "authorized") redirect("/admin/dashboard");

  if (access.status === "misconfigured") {
    return (
      <StatusMessage title="Sign-in isn't configured">
        This server is missing its Supabase or admin settings. Add them to the environment, then
        restart the app. The README lists what&apos;s required.
      </StatusMessage>
    );
  }

  if (access.status === "unavailable") {
    return (
      <StatusMessage title="Can't check your access right now">
        The sign-in service didn&apos;t respond. Check your connection, then{" "}
        <Link href="/admin" className="text-bone underline underline-offset-4 hover:text-signal">
          try again
        </Link>
        .
      </StatusMessage>
    );
  }

  if (access.status === "forbidden") {
    return (
      <div className="space-y-6">
        <StatusMessage title="This account doesn't have admin access">
          You&apos;re signed in, but this account isn&apos;t an administrator for this site. Sign out
          to use a different account.
        </StatusMessage>
        <SignOutButton variant="primary" />
      </div>
    );
  }

  const params = await searchParams;
  const signedOut = typeof params["signed-out"] === "string" ? params["signed-out"] : undefined;
  const notice =
    signedOut === "1"
      ? "You've signed out."
      : signedOut === "local"
        ? "You've signed out on this device. The sign-in service didn't confirm, so other devices may still be signed in."
        : undefined;

  return <LoginForm notice={notice} />;
}

function StatusMessage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div role="status" className="border-l-2 border-moss bg-forest/40 px-5 py-4">
      <p className="font-medium text-bone">{title}</p>
      <p className="mt-1 text-sm text-ash">{children}</p>
    </div>
  );
}

function FormPlaceholder() {
  return (
    <div aria-busy="true" aria-label="Loading sign-in form" className="space-y-6">
      <div className="h-[4.5rem] bg-coal" />
      <div className="h-[4.5rem] bg-coal" />
      <div className="h-12 bg-coal" />
    </div>
  );
}

/** A quieter echo of the public site's eclipse. Desktop only. */
function AtmospherePanel() {
  return (
    <div aria-hidden className="relative hidden overflow-hidden border-l border-line bg-coal lg:block">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_70%_45%,rgb(24_37_26/0.95),transparent_70%)]" />
      <div className="absolute top-1/2 -right-[18%] aspect-square w-[78%] -translate-y-1/2">
        <div className="eclipse-rim absolute inset-0 rounded-full opacity-80" />
        <div className="absolute inset-[3px] rounded-full bg-[radial-gradient(circle_at_34%_30%,#141a14,#050605_58%)]" />
      </div>
    </div>
  );
}
