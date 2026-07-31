import { redirect } from "next/navigation";
import { CalendarX2, Mail, Phone, User, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatPrice, formatTime } from "@/lib/utils";
import { cancelBooking } from "./actions";

export default async function BookingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: bookings } = await supabase
    .from("bookings")
    .select("*, services(name, price_cents), staff(name)")
    .eq("business_id", user.id)
    .eq("status", "confirmed")
    .gte("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true });

  const grouped = new Map<string, typeof bookings>();
  for (const booking of bookings ?? []) {
    const key = formatDate(booking.starts_at);
    grouped.set(key, [...(grouped.get(key) ?? []), booking]);
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-semibold">Prenotazioni</h1>
      <p className="mt-1 text-sm text-neutral-400">
        Le prossime prenotazioni confermate dai clienti.
      </p>

      {(bookings ?? []).length === 0 && (
        <div className="card mt-6 flex flex-col items-center gap-3 rounded-2xl p-10 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-500/10">
            <CalendarX2 className="h-5 w-5 text-accent-300" />
          </div>
          <p className="text-sm text-neutral-500">
            Nessuna prenotazione in programma.
          </p>
        </div>
      )}

      <div className="mt-6 space-y-6">
        {Array.from(grouped.entries()).map(([day, dayBookings]) => (
          <div key={day}>
            <h2 className="text-xs font-medium uppercase tracking-wide text-neutral-500">
              {day}
            </h2>
            <div className="mt-2 space-y-3">
              {dayBookings!.map((booking) => (
                <div
                  key={booking.id}
                  className="card flex items-start justify-between gap-4 rounded-2xl p-5 transition hover:border-white/20"
                >
                  <div className="flex gap-4">
                    <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-accent-500/10 text-xs font-medium text-accent-300">
                      {formatTime(booking.starts_at)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">
                        {booking.services?.name ?? "Servizio"}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-neutral-400">
                        <User className="h-3.5 w-3.5" />
                        {booking.customer_name}
                      </p>
                      {booking.staff && (
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-neutral-500">
                          <Users className="h-3.5 w-3.5" />
                          {booking.staff.name}
                        </p>
                      )}
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-neutral-500">
                        <Mail className="h-3.5 w-3.5" />
                        {booking.customer_email}
                      </p>
                      {booking.customer_phone && (
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-neutral-500">
                          <Phone className="h-3.5 w-3.5" />
                          {booking.customer_phone}
                        </p>
                      )}
                      {booking.services && (
                        <p className="mt-1.5 text-xs font-medium text-accent-300">
                          {formatPrice(booking.services.price_cents)}
                        </p>
                      )}
                    </div>
                  </div>
                  <form action={cancelBooking}>
                    <input type="hidden" name="id" value={booking.id} />
                    <button
                      type="submit"
                      className="shrink-0 rounded-lg border border-red-900/50 px-3 py-1.5 text-xs text-red-400 transition hover:border-red-800 hover:bg-red-950/50"
                    >
                      Annulla
                    </button>
                  </form>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
