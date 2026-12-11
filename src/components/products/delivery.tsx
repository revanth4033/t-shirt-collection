import type { DeliveryInfoSettings, DeliveryNoteSettings } from "@/types/content";

/**
 * Delivery details on product pages, from Website settings. Both are global
 * (the same on every product) and each can be switched off in the CMS.
 */

/** A quiet line under the price. Renders nothing when switched off or empty. */
export function DeliveryNote({ note }: { note: DeliveryNoteSettings }) {
  if (!note.visible || !note.text.trim()) return null;
  return <p className="mt-2 text-sm text-ash">{note.text}</p>;
}

/**
 * Highlighted box inside "How ordering works": a small label, a condensed
 * headline and two place / detail rows. The rows sit side by side once the
 * box is wide enough (container query), otherwise they stack.
 */
export function DeliveryInfoBox({ info }: { info: DeliveryInfoSettings }) {
  const rows = info.rows.filter((row) => row.label.trim() || row.description.trim());
  if (!info.visible || (!info.headline.trim() && rows.length === 0)) return null;

  return (
    <div className="@container mt-5 max-w-copy border border-moss/35 bg-forest/40 p-5 sm:p-6">
      {info.heading.trim() ? (
        <h3 className="flex items-center gap-2.5 text-xs font-semibold tracking-[0.2em] text-ash uppercase">
          <span aria-hidden className="size-1.5 shrink-0 bg-signal" />
          {info.heading}
        </h3>
      ) : null}
      {info.headline.trim() ? (
        <p className="mt-3 font-condensed text-display-sm text-bone">{info.headline}</p>
      ) : null}
      {rows.length ? (
        <dl className="mt-5 grid gap-4 border-t border-line pt-4 @xs:grid-cols-2 @xs:gap-6">
          {rows.map((row) => (
            <div key={`${row.label}|${row.description}`}>
              <dt className="text-sm font-medium text-bone">{row.label}</dt>
              <dd className="mt-0.5 text-sm text-ash">{row.description}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}
