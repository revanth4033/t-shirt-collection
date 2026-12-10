import { ButtonLink } from "./button-link";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: { label: string; href: string };
}

/** Shown in place of a list with nothing in it: says what is missing and where to go next. */
export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="relative overflow-hidden border border-line px-6 py-20 md:px-14 md:py-28">
      <div
        aria-hidden
        className="absolute -top-1/2 -right-1/4 aspect-square w-[70%] rounded-full border border-moss/40 bg-[radial-gradient(circle,rgb(24_37_26/0.8),transparent_70%)]"
      />
      <div className="relative max-w-xl">
        <p className="font-condensed text-display-md text-bone">{title}</p>
        <p className="mt-5 max-w-copy text-ash">{description}</p>
        {action ? (
          <ButtonLink href={action.href} variant="outline" className="mt-10">
            {action.label}
          </ButtonLink>
        ) : null}
      </div>
    </div>
  );
}
