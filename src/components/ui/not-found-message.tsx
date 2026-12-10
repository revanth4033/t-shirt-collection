import { ButtonLink } from "./button-link";

interface NotFoundMessageProps {
  title: string;
  description: string;
  action: { label: string; href: string };
}

/** Shared body for the site's 404 screens. */
export function NotFoundMessage({ title, description, action }: NotFoundMessageProps) {
  return (
    <div>
      <p className="text-sm text-ash">Error 404</p>
      <h1 className="mt-4 font-condensed text-display-lg text-bone">{title}</h1>
      <p className="mt-6 max-w-copy text-ash">{description}</p>
      <ButtonLink href={action.href} className="mt-10">
        {action.label}
      </ButtonLink>
    </div>
  );
}
