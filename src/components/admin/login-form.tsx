"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";

import { signIn, type SignInState } from "@/app/admin/actions";

const initialState: SignInState = {};

const inputClass =
  "block h-12 w-full border bg-void px-4 text-base text-bone placeholder:text-ash/60 transition-colors focus:border-signal focus:outline-none aria-invalid:border-danger";

export function LoginForm({ notice }: { notice?: string }) {
  const [state, formAction, pending] = useActionState(signIn, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const { fieldErrors } = state;

  return (
    <form action={formAction} noValidate className="space-y-6">
      {notice && !state.error ? (
        <p role="status" className="border-l-2 border-moss bg-forest/40 px-4 py-3 text-sm text-bone">
          {notice}
        </p>
      ) : null}
      {state.error ? (
        <p role="alert" className="border-l-2 border-danger bg-danger/10 px-4 py-3 text-sm text-bone">
          {state.error}
        </p>
      ) : null}

      <div>
        <label htmlFor="email" className="text-sm font-medium text-bone">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          defaultValue={state.email}
          aria-invalid={fieldErrors?.email ? true : undefined}
          aria-describedby={fieldErrors?.email ? "email-error" : undefined}
          className={`${inputClass} mt-2 border-line-strong`}
        />
        {fieldErrors?.email ? (
          <p id="email-error" className="mt-2 text-sm text-danger-soft">
            {fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="password" className="text-sm font-medium text-bone">
          Password
        </label>
        <div className="relative mt-2">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            aria-invalid={fieldErrors?.password ? true : undefined}
            aria-describedby={fieldErrors?.password ? "password-error" : undefined}
            className={`${inputClass} border-line-strong pr-14`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((shown) => !shown)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            aria-controls="password"
            className="absolute inset-y-0 right-0 inline-flex w-12 items-center justify-center text-ash transition-colors hover:text-bone"
          >
            {showPassword ? <EyeOff aria-hidden size={18} /> : <Eye aria-hidden size={18} />}
          </button>
        </div>
        {fieldErrors?.password ? (
          <p id="password-error" className="mt-2 text-sm text-danger-soft">
            {fieldErrors.password}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 w-full items-center justify-center gap-2 bg-signal font-condensed text-xl tracking-[0.04em] text-void transition-colors hover:bg-bone disabled:cursor-wait disabled:opacity-80"
      >
        {pending ? (
          <>
            <Loader2 aria-hidden size={18} className="animate-spin" />
            Signing in
          </>
        ) : (
          "Sign in"
        )}
      </button>
    </form>
  );
}
