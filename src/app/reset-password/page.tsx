"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/logo";
import { updatePassword, type ResetPasswordState } from "./actions";

const initialState: ResetPasswordState = null;

export default function ResetPasswordPage() {
  const [state, formAction, pending] = useActionState(
    updatePassword,
    initialState
  );

  return (
    <main className="bg-glow flex min-h-screen items-center justify-center bg-neutral-950 px-4 py-12 text-neutral-100">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>

        <div className="card rounded-2xl p-8">
          <h1 className="text-xl font-semibold">Imposta una nuova password</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Scegli una nuova password per il tuo account.
          </p>

          <form action={formAction} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="password"
                className="block text-sm text-neutral-300"
              >
                Nuova password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                minLength={6}
                required
                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none transition focus:border-accent-400"
              />
            </div>

            {state?.error && (
              <p className="text-sm text-red-400" aria-live="polite">
                {state.error}
              </p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="btn-primary flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-white disabled:opacity-50"
            >
              {pending ? "Salvataggio..." : "Salva nuova password"}
              {!pending && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
