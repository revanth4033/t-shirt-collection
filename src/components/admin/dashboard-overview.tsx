import Image from "next/image";
import Link from "next/link";
import { ExternalLink, PanelsTopLeft, Plus, Settings, Shirt } from "lucide-react";

import type { DashboardStats } from "@/lib/admin/products";
import type { AdminUser } from "@/lib/auth/admin";
import { formatPrice } from "@/lib/format";
import { imageUrl } from "@/lib/storage/images";

import { buttonClass, StatusBadge } from "./ui";

const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

const QUICK_ACTIONS = [
  { href: "/admin/products/new", label: "Add new product", icon: Plus },
  { href: "/admin/products", label: "Manage products", icon: Shirt },
  { href: "/admin/content", label: "Edit homepage content", icon: PanelsTopLeft },
  { href: "/admin/settings", label: "Website settings", icon: Settings },
];

/** Overview for a verified administrator. All figures come from the database. */
export function DashboardOverview({ admin, stats, defaultPrice }: { admin: AdminUser; stats: DashboardStats; defaultPrice: number }) {
  const figures = [
    { label: "Total products", value: stats.total, href: "/admin/products" },
    { label: "Published", value: stats.published, href: "/admin/products?status=published" },
    { label: "Drafts", value: stats.drafts, href: "/admin/products?status=draft" },
    { label: "Featured", value: stats.featured, href: "/admin/products?status=featured" },
    { label: "Default price", value: formatPrice(defaultPrice), href: "/admin/settings" },
  ];

  return (
    <div className="max-w-6xl space-y-10">
      <header>
        <h1 className="font-condensed text-display-md text-bone">Overview</h1>
        <p className="mt-2 text-ash">
          Signed in as <span className="text-bone">{admin.email}</span>
        </p>
      </header>

      <dl className="grid grid-cols-2 border border-line sm:grid-cols-3 lg:grid-cols-5">
        {figures.map((figure) => (
          <div key={figure.label} className="border-line not-last:border-b sm:border-r lg:border-b-0">
            <Link href={figure.href} className="block px-5 py-5 transition-colors hover:bg-forest/30">
              <dt className="text-sm text-ash">{figure.label}</dt>
              <dd className="mt-1 font-condensed text-4xl text-bone tabular-nums">{figure.value}</dd>
            </Link>
          </div>
        ))}
      </dl>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section aria-labelledby="recent-title">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="recent-title" className="text-lg font-semibold text-bone">
              Recently updated
            </h2>
            <Link href="/admin/products" className="text-sm text-ash hover:text-bone">
              All products
            </Link>
          </div>
          {stats.recent.length ? (
            <ul className="mt-4 divide-y divide-line border border-line">
              {stats.recent.map((product) => (
                <li key={product.id}>
                  <Link href={`/admin/products/${product.id}/edit`} className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-forest/30">
                    <span className="relative h-12 w-10 shrink-0 overflow-hidden border border-line bg-void">
                      {product.frontImage ? <Image src={imageUrl(product.frontImage)} alt="" fill sizes="40px" className="object-contain" /> : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-bone">{product.name}</span>
                      <span className="block text-xs text-ash">{product.productCode}</span>
                    </span>
                    <span className="hidden text-sm text-bone tabular-nums sm:block">{formatPrice(product.price, product.currency)}</span>
                    <span className="hidden w-24 sm:block">
                      <StatusBadge published={product.isPublished} />
                    </span>
                    <span className="hidden w-32 text-right text-xs text-ash md:block">{dateFormat.format(new Date(product.updatedAt))}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4 border border-line px-6 py-10 text-center">
              <p className="font-medium text-bone">No products yet</p>
              <Link href="/admin/products/new" className={`${buttonClass.primary} mt-4`}>
                <Plus aria-hidden size={16} /> Add the first product
              </Link>
            </div>
          )}
        </section>

        <section aria-labelledby="actions-title">
          <h2 id="actions-title" className="text-lg font-semibold text-bone">
            Quick actions
          </h2>
          <ul className="mt-4 divide-y divide-line border border-line">
            {QUICK_ACTIONS.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link href={href} className="flex items-center gap-3 px-4 py-3 text-sm text-bone transition-colors hover:bg-forest/30">
                  <Icon aria-hidden size={16} strokeWidth={1.75} className="text-moss" />
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-4 py-3 text-sm text-bone transition-colors hover:bg-forest/30">
                <ExternalLink aria-hidden size={16} strokeWidth={1.75} className="text-moss" />
                View public website
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
