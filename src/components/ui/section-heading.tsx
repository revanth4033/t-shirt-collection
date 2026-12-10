interface SectionHeadingProps {
  id?: string;
  title: string;
  description?: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
}

/** Condensed display heading with optional supporting copy. */
export function SectionHeading({
  id,
  title,
  description,
  as: Tag = "h2",
  className = "",
}: SectionHeadingProps) {
  return (
    <div className={className}>
      <Tag id={id} className="font-condensed text-display-lg text-bone">
        {title}
      </Tag>
      {description ? (
        <p className="mt-6 max-w-copy text-base text-ash md:text-lg">{description}</p>
      ) : null}
    </div>
  );
}
