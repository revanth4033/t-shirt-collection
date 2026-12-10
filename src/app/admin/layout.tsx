import type { Metadata } from "next";

/** The admin area: never indexed, no public header or footer. */
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-void text-bone">{children}</div>;
}
