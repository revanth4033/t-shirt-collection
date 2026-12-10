"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { adminNav } from "@/config/admin";

/**
 * Admin section navigation. `layout="sidebar"` stacks vertically (desktop);
 * `layout="bar"` is a horizontally scrolling row (mobile). Sections not built
 * yet are shown but inactive.
 */
export function AdminNav({ layout }: { layout: "sidebar" | "bar" }) {
  const pathname = usePathname();
  const vertical = layout === "sidebar";

  return (
    <nav aria-label="Admin">
      <ul className={vertical ? "space-y-1" : "flex gap-1 overflow-x-auto"}>
        {adminNav.map(({ label, href, icon: Icon, available }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          const base = `flex shrink-0 items-center gap-3 px-3 text-sm ${vertical ? "h-10" : "h-10 whitespace-nowrap"}`;

          if (!available) {
            return (
              <li key={href}>
                <span aria-disabled="true" className={`${base} cursor-not-allowed text-ash/55`}>
                  <Icon aria-hidden size={17} strokeWidth={1.75} />
                  {label}
                  <span className="ml-auto border border-line px-1.5 text-[0.6875rem] leading-5 text-ash/70">
                    Soon
                  </span>
                </span>
              </li>
            );
          }

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`${base} transition-colors ${
                  active
                    ? `bg-forest/70 text-bone ${vertical ? "shadow-[inset_2px_0_0_var(--color-signal)]" : "shadow-[inset_0_-2px_0_var(--color-signal)]"}`
                    : "text-ash hover:bg-forest/40 hover:text-bone"
                }`}
              >
                <Icon aria-hidden size={17} strokeWidth={1.75} className={active ? "text-signal" : undefined} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
