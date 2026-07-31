import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bell,
  CalendarClock,
  Check,
  Clock3,
  ListChecks,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { Logo } from "@/components/logo";

const features = [
  {
    icon: CalendarClock,
    title: "Calendario intelligente",
    description:
      "Gli slot disponibili si calcolano da soli in base ai tuoi orari e alle prenotazioni già confermate.",
  },
  {
    icon: Bell,
    title: "Zero doppie prenotazioni",
    description:
      "Ogni prenotazione viene verificata in tempo reale: due clienti non potranno mai prendere lo stesso orario.",
  },
  {
    icon: BarChart3,
    title: "Statistiche chiare",
    description:
      "Prenotazioni della settimana, ricavo stimato e servizio più richiesto, sempre sotto controllo.",
  },
];

const steps = [
  {
    icon: UserPlus,
    title: "Crea la tua attività",
    description: "Registrati e imposta nome, orari e servizi in pochi minuti.",
  },
  {
    icon: ListChecks,
    title: "Condividi il link",
    description:
      "I tuoi clienti prenotano da soli sulla tua pagina pubblica, senza bisogno di account.",
  },
  {
    icon: Clock3,
    title: "Gestisci da un'unica dashboard",
    description:
      "Vedi le prenotazioni in arrivo, annulla se serve, tieni d'occhio i numeri.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Logo />
        <nav className="flex items-center gap-2">
          <Link
            href="/login"
            className="rounded-lg px-3 py-2 text-sm text-neutral-300 transition hover:text-white"
          >
            Accedi
          </Link>
          <Link
            href="/signup"
            className="btn-primary rounded-lg px-4 py-2 text-sm font-medium text-white"
          >
            Inizia gratis
          </Link>
        </nav>
      </header>

      <section className="bg-glow px-6 pb-24 pt-16 text-center sm:pt-24">
        <div className="mx-auto max-w-2xl">
          <span className="card mx-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs text-neutral-300">
            <Sparkles className="h-3.5 w-3.5 text-accent-300" />
            Gestionale prenotazioni per piccole attività
          </span>

          <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-6xl">
            Le prenotazioni si gestiscono{" "}
            <span className="text-gradient">da sole</span>
          </h1>

          <p className="mx-auto mt-5 max-w-lg text-base text-neutral-400 sm:text-lg">
            Servizi, calendario e clienti in un&apos;unica dashboard. I tuoi
            clienti prenotano online, tu ricevi solo la notifica.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="btn-primary group flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-medium text-white"
            >
              Inizia gratis
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/login"
              className="card flex items-center gap-2 rounded-lg px-6 py-3 text-sm text-neutral-200 transition hover:border-white/20"
            >
              Ho già un account
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-neutral-500">
            {["Setup in 5 minuti", "Nessuna carta richiesta", "Pagina di prenotazione inclusa"].map(
              (item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-accent-400" />
                  {item}
                </li>
              )
            )}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-4 sm:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="card rounded-2xl p-6 transition hover:border-white/20"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-500/10">
                <Icon className="h-5 w-5 text-accent-300" strokeWidth={2} />
              </div>
              <h3 className="mt-4 text-sm font-medium text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-28">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-widest text-accent-400">
            Come funziona
          </p>
          <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">
            Dall&apos;idea alla prima prenotazione
          </h2>
        </div>

        <div className="mt-12 grid gap-8 sm:grid-cols-3">
          {steps.map(({ icon: Icon, title, description }, i) => (
            <div key={title} className="relative text-center sm:text-left">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 sm:mx-0">
                <Icon className="h-5 w-5 text-accent-300" strokeWidth={2} />
              </div>
              <p className="mt-4 text-xs font-medium text-neutral-500">
                Passo {i + 1}
              </p>
              <h3 className="mt-1 text-base font-medium text-white">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-glow px-6 pb-28 pt-8 text-center sm:pt-12">
        <div className="card relative mx-auto max-w-2xl overflow-hidden rounded-3xl border-accent-500/20 p-10 shadow-[0_0_60px_-15px_var(--color-accent-500)] sm:p-14">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-500/10">
            <Sparkles className="h-5 w-5 text-accent-300" strokeWidth={2} />
          </div>
          <h2 className="mt-5 text-2xl font-semibold sm:text-3xl">
            Pronto a ricevere la prima prenotazione online?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-neutral-400">
            Crea la tua attività ora, è gratuito e richiede pochi minuti.
          </p>
          <Link
            href="/signup"
            className="btn-primary mt-7 inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-medium text-white"
          >
            Inizia gratis
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/10 px-6 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-xs text-neutral-500 sm:flex-row">
          <Logo />
          <p>
            Progetto demo, realizzato da{" "}
            <a
              href="https://merca-dev.netlify.app"
              target="_blank"
              rel="noopener noreferrer"
              className="text-neutral-300 underline underline-offset-4 transition hover:text-white"
            >
              Merca
            </a>
          </p>
        </div>
      </footer>
    </main>
  );
}
