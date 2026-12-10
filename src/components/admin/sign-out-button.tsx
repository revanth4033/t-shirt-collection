import { LogOut } from "lucide-react";

interface SignOutButtonProps {
  variant?: "primary" | "quiet";
  className?: string;
}

/**
 * A native form POST to /admin/logout. It works without JavaScript and ends in
 * a full page load, so no admin screen stays cached in the browser.
 */
export function SignOutButton({ variant = "quiet", className = "" }: SignOutButtonProps) {
  const styles =
    variant === "primary"
      ? "h-12 w-full justify-center bg-signal px-5 font-condensed text-xl tracking-[0.04em] text-void hover:bg-bone"
      : "h-10 gap-2 px-3 text-sm whitespace-nowrap text-ash hover:bg-forest/50 hover:text-bone";

  return (
    <form action="/admin/logout" method="post" className={className}>
      <button type="submit" className={`inline-flex w-full items-center gap-2 transition-colors ${styles}`}>
        <LogOut aria-hidden size={16} strokeWidth={1.75} />
        Sign out
      </button>
    </form>
  );
}
