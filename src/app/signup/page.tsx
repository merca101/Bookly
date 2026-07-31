"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/logo";
import { signup, type SignupState } from "./actions";

const initialState: SignupState = null;

export default function SignupPage() {
  const [state, formAction, pending] = useActionState(signup, initialState);

  return (
    <main className="bg-glow flex min-h-screen items-center justify-center bg-neutral-950 px-4 py-12 text-neutral-100">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>

        <div className="card rounded-2xl p-8">
          <h1 className="text-xl font-semibold">Crea il tuo account</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Inizia a ricevere prenotazioni online in pochi minuti.
          </p>

          <form action={formAction} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="businessName"
                className="block text-sm text-neutral-300"
              >
                Nome attività
              </label>
              <input
                id="businessName"
                name="businessName"
                type="text"
                placeholder="Es. Barbiere Luca"
                required
                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none transition focus:border-accent-400"
              />
            </div>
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
            <div>
              <label
                htmlFor="password"
                className="block text-sm text-neutral-300"
              >
                Password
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
              {pending ? "Creazione account..." : "Crea account"}
              {!pending && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-neutral-400">
          Hai già un account?{" "}
          <Link href="/login" className="text-white underline underline-offset-4">
            Accedi
          </Link>
        </p>
      </div>
    </main>
  );
}
