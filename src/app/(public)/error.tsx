"use client";

/**
 * Shown if a public page can't load its data (for example Supabase is briefly
 * unreachable). Keeps the site header and footer, and offers a retry.
 */
export default function PublicError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="container-site flex min-h-[80svh] items-center pt-(--spacing-header) pb-section">
      <div>
        <p className="text-sm text-ash">Temporarily unavailable</p>
        <h1 className="mt-4 font-condensed text-display-lg text-bone">The designs didn&apos;t load</h1>
        <p className="mt-6 max-w-copy text-ash">
          We couldn&apos;t reach the collection just now. Try again in a moment.
        </p>
        <button
          type="button"
          onClick={() => retry()}
          className="mt-10 inline-flex h-11 items-center justify-center bg-signal px-5 font-condensed text-lg tracking-[0.04em] text-void transition-colors hover:bg-bone"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
