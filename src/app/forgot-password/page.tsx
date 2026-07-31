"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { Logo } from "@/components/logo";
import { requestPasswordReset, type ForgotPasswordState } from "./actions";

const initialState: ForgotPasswordState = { status: "idle" };

export default function ForgotPasswordPage() {
  const [state, formAction, pending] = useActionState(
    requestPasswordReset,
    initialState
  );

  return (
    <main className="bg-glow flex min-h-screen items-center justify-center bg-neutral-950 px-4 py-12 text-neutral-100">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>

        <div className="card rounded-2xl p-8">
          {state.status === "success" ? (
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-500/10">
                <Mail className="h-5 w-5 text-accent-300" />
              </div>
              <h1 className="mt-4 text-lg font-semibold">Controlla la tua email</h1>
              <p className="mt-2 text-sm text-neutral-400">
                Se esiste un account con questo indirizzo, riceverai un link
                per reimpostare la password.
              </p>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-semibold">Password dimenticata</h1>
              <p className="mt-1 text-sm text-neutral-400">
                Inserisci la tua email, ti invieremo un link per reimpostarla.
              </p>

              <form action={formAction} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm text-neutral-300"
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none transition focus:border-accent-400"
                  />
                </div>

                {state.status === "error" && (
                  <p className="text-sm text-red-400" aria-live="polite">
                    {state.message}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={pending}
                  className="btn-primary flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                >
                  {pending ? "Invio..." : "Invia link di reset"}
                  {!pending && <ArrowRight className="h-4 w-4" />}
                </button>
              </form>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-sm text-neutral-400">
          <Link href="/login" className="text-white underline underline-offset-4">
            Torna al login
          </Link>
        </p>
      </div>
    </main>
  );
}
