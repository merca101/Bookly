import { redirect } from "next/navigation";
import { CalendarDays, Euro, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/utils";

const dayFormatter = new Intl.DateTimeFormat("it-IT", { weekday: "short" });

export default async function DashboardOverviewPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const now = new Date();
  const weekEnd = new Date(now);
  weekEnd.setDate(now.getDate() + 7);
  const monthEnd = new Date(now);
  monthEnd.setDate(now.getDate() + 30);

  const { data: upcoming } = await supabase
    .from("bookings")
    .select("id, starts_at, service_id, services(name, price_cents)")
    .eq("business_id", user.id)
    .eq("status", "confirmed")
    .gte("starts_at", now.toISOString())
    .lte("starts_at", monthEnd.toISOString())
    .order("starts_at", { ascending: true });

  const bookings = upcoming ?? [];
  const thisWeek = bookings.filter((b) => new Date(b.starts_at) < weekEnd);
  const estimatedRevenue = bookings.reduce(
    (sum, b) => sum + (b.services?.price_cents ?? 0),
    0
  );

  const serviceCounts = new Map<string, number>();
  for (const b of bookings) {
    const name = b.services?.name ?? "Servizio";
    serviceCounts.set(name, (serviceCounts.get(name) ?? 0) + 1);
  }
  const topService = [...serviceCounts.entries()].sort(
    (a, b) => b[1] - a[1]
  )[0];

  const next7Days = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now);
    day.setDate(now.getDate() + i);
    day.setHours(0, 0, 0, 0);
    const count = bookings.filter((b) => {
      const d = new Date(b.starts_at);
      return d.toDateString() === day.toDateString();
    }).length;
    return { day, count };
  });
  const maxCount = Math.max(1, ...next7Days.map((d) => d.count));

  return (
    <div className="max-w-3xl">
      <h1 className="text-xl font-semibold">Panoramica</h1>
      <p className="mt-1 text-sm text-neutral-400">
        Uno sguardo veloce alla tua attività.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={CalendarDays}
          label="Prenotazioni (7 giorni)"
          value={String(thisWeek.length)}
        />
        <StatCard
          icon={Euro}
          label="Ricavo stimato (30 giorni)"
          value={formatPrice(estimatedRevenue)}
        />
        <StatCard
          icon={Sparkles}
          label="Servizio più prenotato"
          value={topService ? topService[0] : "—"}
        />
      </div>

      <div className="card mt-6 rounded-2xl p-6">
        <h2 className="text-sm font-medium text-neutral-300">
          Prenotazioni prossimi 7 giorni
        </h2>
        <div className="mt-6 flex items-end gap-3">
          {next7Days.map(({ day, count }) => (
            <div
              key={day.toISOString()}
              className="flex flex-1 flex-col items-center gap-2"
            >
              <div className="flex h-28 w-full items-end">
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-accent-600 to-accent2-400 transition-all"
                  style={{
                    height: `${(count / maxCount) * 100}%`,
                    minHeight: count > 0 ? 6 : 0,
                  }}
                />
              </div>
              <span className="text-xs capitalize text-neutral-500">
                {dayFormatter.format(day)}
              </span>
              <span className="text-xs font-medium text-neutral-300">
                {count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="card rounded-2xl p-5">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-500/10">
        <Icon className="h-4 w-4 text-accent-300" strokeWidth={2} />
      </div>
      <p className="mt-3 text-xs text-neutral-500">{label}</p>
      <p className="mt-1 truncate text-lg font-semibold text-white">
        {value}
      </p>
    </div>
  );
}
