import Link from "next/link";

type Variant = "primary" | "outline" | "text";
type Size = "md" | "lg";

interface ButtonLinkProps extends Omit<React.ComponentProps<typeof Link>, "className"> {
  variant?: Variant;
  size?: Size;
  className?: string;
}

const base =
  "group/button inline-flex items-center justify-center gap-3 font-condensed tracking-[0.04em] transition-colors duration-(--duration-fast) ease-out-soft";

const variants: Record<Variant, string> = {
  primary: "bg-signal text-void hover:bg-bone",
  outline: "border border-line-strong text-bone hover:border-signal hover:text-signal",
  text: "text-bone underline decoration-line-strong underline-offset-[0.35em] hover:text-signal hover:decoration-signal",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-lg",
  lg: "h-14 px-7 text-xl md:h-16 md:px-9 md:text-2xl",
};

/** A link styled as an action. Every action on the site navigates, so this is always a link. */
export function ButtonLink({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonLinkProps) {
  const sizing = variant === "text" ? "text-lg" : sizes[size];
  return <Link className={`${base} ${variants[variant]} ${sizing} ${className}`} {...props} />;
}
