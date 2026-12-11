import { AlertCircle, CheckCircle2, Info } from "lucide-react";

/** Shared admin building blocks. Server-safe: no hooks. */

export const inputClass =
  "block w-full border border-line-strong bg-void px-3.5 py-2.5 text-[0.9375rem] text-bone placeholder:text-ash/50 transition-colors focus:border-signal focus:outline-none disabled:opacity-60 aria-invalid:border-danger";

export const buttonClass = {
  primary:
    "inline-flex h-10 items-center justify-center gap-2 bg-signal px-4 text-sm font-semibold text-void transition-colors hover:bg-bone disabled:cursor-not-allowed disabled:opacity-60",
  secondary:
    "inline-flex h-10 items-center justify-center gap-2 border border-line-strong px-4 text-sm font-medium text-bone transition-colors hover:border-bone disabled:cursor-not-allowed disabled:opacity-60",
  ghost:
    "inline-flex h-9 items-center justify-center gap-1.5 px-2.5 text-sm text-ash transition-colors hover:bg-forest/50 hover:text-bone disabled:cursor-not-allowed disabled:opacity-50",
  danger:
    "inline-flex h-10 items-center justify-center gap-2 bg-danger px-4 text-sm font-semibold text-void transition-colors hover:bg-danger-soft disabled:cursor-not-allowed disabled:opacity-60",
};

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-condensed text-display-md text-bone">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-ash">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export function Panel({
  title,
  description,
  children,
  footer,
  id,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  id?: string;
}) {
  return (
    <section aria-labelledby={id ? `${id}-title` : undefined} id={id} className="border border-line bg-coal/60">
      <div className="border-b border-line px-5 py-4 sm:px-6">
        <h2 id={id ? `${id}-title` : undefined} className="text-base font-semibold text-bone">
          {title}
        </h2>
        {description ? <p className="mt-1 text-sm text-ash">{description}</p> : null}
      </div>
      <div className="space-y-5 px-5 py-5 sm:px-6">{children}</div>
      {footer ? <div className="flex flex-wrap items-center gap-3 border-t border-line px-5 py-4 sm:px-6">{footer}</div> : null}
    </section>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  className = "",
}: {
  label: string;
  htmlFor?: string;
  hint?: React.ReactNode;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-bone">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={htmlFor ? `${htmlFor}-error` : undefined} className="mt-1.5 text-sm text-danger-soft">
          {error}
        </p>
      ) : hint ? (
        <p id={htmlFor ? `${htmlFor}-hint` : undefined} className="mt-1.5 text-xs text-ash">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** aria props linking an input to its error or hint text. */
export function describedBy(id: string, error?: string, hasHint?: boolean) {
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : hasHint ? `${id}-hint` : undefined,
  } as const;
}

export function Notice({ tone, children }: { tone: "success" | "error" | "info"; children: React.ReactNode }) {
  const styles = {
    success: "border-moss bg-forest/50",
    error: "border-danger bg-danger/10",
    info: "border-line-strong bg-coal",
  }[tone];
  const Icon = tone === "success" ? CheckCircle2 : tone === "error" ? AlertCircle : Info;
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex gap-3 border-l-2 px-4 py-3 text-sm text-bone ${styles}`}>
      <Icon aria-hidden size={17} className={`mt-0.5 shrink-0 ${tone === "success" ? "text-signal" : tone === "error" ? "text-danger-soft" : "text-ash"}`} />
      <div>{children}</div>
    </div>
  );
}

/**
 * On/off switch (a native checkbox with role="switch"). Same look as the
 * Hero Experience editor's switches. Use it inside a Client Component.
 */
export function Toggle({
  label,
  checked,
  onChange,
  description,
  name,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  description?: string;
  name?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" role="switch" name={name} className="peer sr-only" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span
        aria-hidden
        className="relative mt-0.5 h-5 w-9 shrink-0 border border-line-strong bg-void transition-colors peer-checked:border-signal peer-checked:bg-signal peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-signal after:absolute after:top-0.5 after:left-0.5 after:size-3.5 after:bg-ash after:transition-transform peer-checked:after:translate-x-4 peer-checked:after:bg-void"
      />
      <span>
        <span className="text-sm font-medium text-bone">{label}</span>
        {description ? <span className="mt-0.5 block text-xs text-ash">{description}</span> : null}
      </span>
    </label>
  );
}

export function StatusBadge({ published }: { published: boolean }) {
  return published ? (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-bone">
      <span aria-hidden className="size-1.5 rounded-full bg-signal" />
      Published
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ash">
      <span aria-hidden className="size-1.5 rounded-full border border-ash" />
      Draft
    </span>
  );
}

export function LoadError({ message }: { message: string }) {
  return (
    <Notice tone="error">
      <p className="font-medium">Couldn&apos;t load this page.</p>
      <p className="mt-1 text-ash">{message}</p>
    </Notice>
  );
}
