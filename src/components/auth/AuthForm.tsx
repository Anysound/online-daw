"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { AuthFormState } from "@/app/auth/actions";

type Field = "email" | "password" | "confirm";

interface AuthFormProps {
  action: (state: AuthFormState, formData: FormData) => Promise<AuthFormState>;
  fields: Field[];
  submitLabel: string;
  next?: string;
  passwordAutoComplete?: "current-password" | "new-password";
  passwordHint?: string;
}

const LABELS: Record<Field, string> = {
  email: "Email",
  password: "Пароль",
  confirm: "Повторите пароль",
};

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full h-11 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-zinc-700 disabled:text-zinc-500 text-black font-semibold text-sm transition-colors"
    >
      {pending ? "Подождите…" : label}
    </button>
  );
}

export function AuthForm({
  action,
  fields,
  submitLabel,
  next,
  passwordAutoComplete = "current-password",
  passwordHint,
}: AuthFormProps) {
  const [state, formAction] = useActionState<AuthFormState, FormData>(action, {});

  return (
    <form action={formAction} className="space-y-4">
      {next ? <input type="hidden" name="next" value={next} /> : null}

      {fields.map((field) => (
        <div key={field} className="space-y-1.5">
          <label
            htmlFor={field}
            className="block text-xs uppercase tracking-wider text-zinc-500"
          >
            {LABELS[field]}
          </label>
          <input
            id={field}
            name={field}
            type={field === "email" ? "email" : "password"}
            required
            autoComplete={
              field === "email" ? "email" : passwordAutoComplete
            }
            minLength={field === "email" ? undefined : 8}
            className="w-full h-11 px-3 rounded-lg bg-black/50 border border-zinc-700 text-zinc-100 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
          />
          {field === "password" && passwordHint ? (
            <p className="text-[11px] text-zinc-600">{passwordHint}</p>
          ) : null}
        </div>
      ))}

      {state.error ? (
        <p
          role="alert"
          className="text-sm text-red-400 bg-red-950/40 border border-red-900/60 rounded-lg px-3 py-2"
        >
          {state.error}
        </p>
      ) : null}

      {state.message ? (
        <p
          role="status"
          className="text-sm text-emerald-300 bg-emerald-950/40 border border-emerald-900/60 rounded-lg px-3 py-2"
        >
          {state.message}
        </p>
      ) : null}

      <SubmitButton label={submitLabel} />
    </form>
  );
}
