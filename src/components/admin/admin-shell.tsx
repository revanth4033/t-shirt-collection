import Link from "next/link";
import { ExternalLink } from "lucide-react";

import { AdminNav } from "./admin-nav";
import { SignOutButton } from "./sign-out-button";

function Brand() {
  return (
    <Link href="/admin/dashboard" className="flex items-center gap-2.5">
      <span className="font-condensed text-xl leading-none whitespace-nowrap text-bone">The Doomsday Drop</span>
      <span className="border border-line-strong px-1.5 text-[0.6875rem] leading-5 text-ash">Admin</span>
    </Link>
  );
}

function ViewSiteLink({ className = "" }: { className?: string }) {
  return (
    <a
      href="/"
      target="_blank"
      rel="noopener noreferrer"
      className={`items-center gap-2 text-sm text-ash transition-colors hover:text-bone ${className || "inline-flex"}`}
    >
      View website
      <ExternalLink aria-hidden size={14} strokeWidth={1.75} />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

/** Admin frame: sidebar on desktop, top bar plus scrolling nav on smaller screens. */
export function AdminShell({ email, children }: { email: string; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-coal lg:flex">
        <div className="flex h-16 items-center border-b border-line px-5">
          <Brand />
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-5">
          <p className="px-3 pb-2 text-xs text-ash">Manage</p>
          <AdminNav layout="sidebar" />
        </div>
        <div className="border-t border-line p-3">
          <div className="px-3 py-2">
            <p className="text-xs text-ash">Signed in as</p>
            <p className="mt-0.5 truncate text-sm text-bone" title={email}>
              {email}
            </p>
          </div>
          <SignOutButton className="mt-1" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-10 border-b border-line bg-void/95">
          <div className="flex h-16 items-center justify-between gap-4 px-5 lg:px-10">
            <div className="lg:hidden">
              <Brand />
            </div>
            <ViewSiteLink className="hidden lg:inline-flex" />
            <div className="flex items-center gap-4">
              <span className="hidden max-w-56 truncate text-sm text-ash sm:block lg:hidden" title={email}>
                {email}
              </span>
              <span className="hidden text-sm text-ash lg:block">Admin</span>
              <div className="lg:hidden">
                <SignOutButton />
              </div>
            </div>
          </div>
          <div className="border-t border-line px-3 py-1.5 lg:hidden">
            <AdminNav layout="bar" />
          </div>
        </header>

        <main id="admin-main" className="flex-1 px-5 py-8 sm:py-10 lg:px-10 lg:py-12">
          {children}
        </main>
      </div>
    </div>
  );
}

/** Static placeholder while access is verified, matching the frame's layout. */
export function AdminShellPlaceholder() {
  return (
    <div aria-busy="true" aria-label="Checking access" className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <div className="hidden border-r border-line bg-coal lg:block" />
      <div>
        <div className="h-16 border-b border-line" />
        <div className="space-y-4 px-5 py-10 lg:px-10">
          <div className="h-12 w-64 bg-coal" />
          <div className="h-32 max-w-3xl bg-coal" />
        </div>
      </div>
    </div>
  );
}
