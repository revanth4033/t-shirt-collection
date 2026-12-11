import type { LucideIcon } from "lucide-react";
import { Clapperboard, LayoutDashboard, PanelsTopLeft, Settings, Shirt } from "lucide-react";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** False hides the link behind an inactive "Soon" label. */
  available: boolean;
  description: string;
}

export const adminNav: AdminNavItem[] = [
  {
    label: "Overview",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
    available: true,
    description: "Your admin home.",
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: Shirt,
    available: true,
    description: "Add, edit, publish and remove designs, with front, back and artwork images.",
  },
  {
    label: "Homepage Content",
    href: "/admin/content",
    icon: PanelsTopLeft,
    available: true,
    description: "Edit the hero, announcement, featured designs, about section, ordering steps, collection page and footer.",
  },
  {
    label: "Hero Experience",
    href: "/admin/hero",
    icon: Clapperboard,
    available: true,
    description: "Choose the homepage hero and set the Doomsday hero's video, logo, countdown and disclaimer.",
  },
  {
    label: "Website Settings",
    href: "/admin/settings",
    icon: Settings,
    available: true,
    description: "Set the WhatsApp number, Instagram link, default price, sizes and colour.",
  },
];
