"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

import { exploreCta, primaryNav, type NavLink } from "@/config/site";
import { duration, ease } from "@/lib/motion";

function isActive(pathname: string | null, link: NavLink) {
  if (pathname === null || link.href.includes("#")) return false;
  if (link.href === "/") return pathname === "/";
  return pathname.startsWith(link.href);
}

/*
 * The current URL is only read inside these small leaf components, each
 * wrapped in <Suspense> with an identical fallback (no active state). Reading
 * it higher up would stop product pages that render at request time (products
 * published after the build, or pages refreshed after a CMS change) from
 * prerendering, and they'd fail. The visible result is unchanged.
 */
function DesktopLinks({ pathname }: { pathname: string | null }) {
  return (
    <ul className="flex items-center gap-8">
      {primaryNav.map((link) => {
        const active = isActive(pathname, link);
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`relative py-2 text-sm font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-signal after:transition-transform after:duration-(--duration-base) after:ease-cinematic hover:text-bone ${
                active ? "text-bone after:scale-x-100" : "text-ash after:scale-x-0 hover:after:scale-x-100"
              }`}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ActiveDesktopLinks() {
  return <DesktopLinks pathname={usePathname()} />;
}

function MobileLinks({ pathname, onNavigate }: { pathname: string | null; onNavigate: () => void }) {
  return (
    <ul className="flex flex-col">
      {primaryNav.map((link, index) => (
        <motion.li
          key={link.href}
          className="border-b border-line"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration.base, ease: ease.cinematic, delay: 0.04 * index }}
        >
          <Link
            href={link.href}
            aria-current={isActive(pathname, link) ? "page" : undefined}
            className="block py-4 font-condensed text-6xl text-bone aria-[current=page]:text-signal"
            onClick={onNavigate}
          >
            {link.label}
          </Link>
        </motion.li>
      ))}
    </ul>
  );
}

function ActiveMobileLinks({ onNavigate }: { onNavigate: () => void }) {
  return <MobileLinks pathname={usePathname()} onNavigate={onNavigate} />;
}

export function SiteHeader({ collectionName }: { collectionName: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setMenuOpen(false);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const solid = scrolled || menuOpen;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-(--duration-base) ease-out-soft ${
        solid ? "border-b border-line bg-void/95" : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="container-site flex h-(--spacing-header) items-center justify-between gap-6">
        <Link
          href="/"
          className="font-condensed text-2xl leading-none text-bone transition-colors hover:text-signal"
          onClick={() => setMenuOpen(false)}
        >
          {collectionName}
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-10 md:flex">
          <Suspense fallback={<DesktopLinks pathname={null} />}>
            <ActiveDesktopLinks />
          </Suspense>
          <Link
            href={exploreCta.href}
            className="inline-flex h-10 items-center border border-line-strong px-4 font-condensed text-lg tracking-[0.04em] text-bone transition-colors hover:border-signal hover:bg-signal hover:text-void"
          >
            {exploreCta.label}
          </Link>
        </nav>

        <button
          type="button"
          className="-mr-2 inline-flex size-11 items-center justify-center text-bone md:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X aria-hidden size={24} strokeWidth={1.5} /> : <Menu aria-hidden size={24} strokeWidth={1.5} />}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen ? (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            className="fixed inset-x-0 top-(--spacing-header) bottom-0 flex flex-col justify-between overflow-y-auto bg-void px-(--spacing-gutter) pt-10 pb-10 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: duration.fast }}
          >
            <Suspense fallback={<MobileLinks pathname={null} onNavigate={() => setMenuOpen(false)} />}>
              <ActiveMobileLinks onNavigate={() => setMenuOpen(false)} />
            </Suspense>
            <Link
              href={exploreCta.href}
              className="mt-10 inline-flex h-14 items-center justify-center bg-signal font-condensed text-2xl tracking-[0.04em] text-void"
              onClick={() => setMenuOpen(false)}
            >
              {exploreCta.label}
            </Link>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
