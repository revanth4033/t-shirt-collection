import { Suspense } from "react";

import { AdminShell, AdminShellPlaceholder } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/auth/admin";

/**
 * Every route in this group requires a verified administrator. The Proxy has
 * already turned away signed-out visitors; this re-checks on the server (user,
 * admin profile and ADMIN_EMAIL). Pages check again, because layouts are not
 * re-rendered on every client navigation.
 */
export default function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AdminShellPlaceholder />}>
      <AuthorizedShell>{children}</AuthorizedShell>
    </Suspense>
  );
}

async function AuthorizedShell({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return <AdminShell email={admin.email}>{children}</AdminShell>;
}
