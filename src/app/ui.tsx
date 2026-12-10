"use client";

import { useActionState, startTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { FormState } from "./actions";
import { t, type Key } from "@/lib/i18n";
import type { Lang } from "@/lib/engine";

/** A form bound to a server action that shows the action's error or success message. */
export function ActionForm({ action, lang, children, className }: {
  action: (s: FormState, f: FormData) => Promise<FormState>; lang: Lang; children: ReactNode; className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    // onSubmit instead of action={...}: React resets action forms after submit, which would wipe input on an error.
    <form className={className} aria-busy={pending} onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      startTransition(() => formAction(data));
    }}>
      <fieldset disabled={pending}>{children}</fieldset>
      {state?.error && <p role="alert" className="error">{t(lang, state.error as Key)} {state.detail}</p>}
      {state?.ok && <p role="status" className="ok">{t(lang, state.ok as Key)}</p>}
    </form>
  );
}

export function LangToggle({ lang }: { lang: Lang }) {
  const router = useRouter();
  const other = lang === "tr" ? "en" : "tr";
  return (
    <button type="button" className="link" onClick={() => {
      document.cookie = `lang=${other}; path=/; max-age=31536000; samesite=lax`;
      router.refresh();
    }}>{other.toUpperCase()}</button>
  );
}
