"use client";

import { useState, useTransition } from "react";

export interface SaveResult {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
  warning?: string;
}

/**
 * Runs a Server Action and keeps its result. Forms keep their own state, so
 * nothing is reset when validation fails.
 */
export function useSave<Input, Result extends SaveResult>(action: (input: Input) => Promise<Result>) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<Result | null>(null);
  const [edited, setEdited] = useState<Set<string>>(new Set());

  const save = (input: Input, onSuccess?: (result: Result) => void) =>
    startTransition(async () => {
      try {
        const outcome = await action(input);
        setEdited(new Set());
        setResult(outcome);
        if (outcome.ok) onSuccess?.(outcome);
      } catch {
        setResult({ ok: false, message: "Couldn't reach the server. Check your connection and try again." } as Result);
      }
    });

  const fieldErrors = result?.ok === false ? (result.fieldErrors ?? {}) : {};
  const errors = Object.fromEntries(Object.entries(fieldErrors).filter(([field]) => !edited.has(field)));
  /** Hides a field's error once the user changes that field. */
  const clearError = (field: string) => {
    if (fieldErrors[field] && !edited.has(field)) setEdited((set) => new Set(set).add(field));
  };

  return { pending, result, save, errors, clearError, reset: () => setResult(null) };
}

/** Name of the input, textarea or select that fired a form change event ("" if none). */
export function changedFieldName(event: React.FormEvent<HTMLFormElement>) {
  const target: EventTarget = event.target;
  return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement
    ? target.name
    : "";
}
