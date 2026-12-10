/** Static, code-level site configuration (not editable through the CMS). */

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export interface NavLink {
  label: string;
  href: string;
}

/** Primary navigation. */
export const primaryNav: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Collection", href: "/collection" },
  { label: "About", href: "/#about" },
];

export const exploreCta: NavLink = { label: "Explore collection", href: "/collection" };
