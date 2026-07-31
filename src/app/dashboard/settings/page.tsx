import { redirect } from "next/navigation";
import { Save } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { updateBusinessSettings } from "../actions";
import { HoursEditor } from "./hours-editor";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: business } = await supabase
    .from("businesses")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!business) redirect("/dashboard");

  const { data: hours } = await supabase
    .from("business_hours")
    .select("*")
    .eq("business_id", user.id)
    .order("weekday", { ascending: true })
    .order("open_hour", { ascending: true });

  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-semibold">Impostazioni</h1>
      <p className="mt-1 text-sm text-neutral-400">
        Nome attività e orari di apertura usati per calcolare gli slot
        disponibili.
      </p>

      <form
        action={updateBusinessSettings}
        className="card mt-6 space-y-6 rounded-2xl p-6"
      >
        <div>
          <label className="block text-sm text-neutral-300">
            Nome attività
          </label>
          <input
            name="name"
            defaultValue={business.name}
            required
            className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none transition focus:border-accent-400"
          />
        </div>

        <div>
          <label className="block text-sm text-neutral-300">
            Telefono / WhatsApp
          </label>
          <input
            name="phone"
            type="tel"
            placeholder="Es. +39 333 1234567"
            defaultValue={business.phone ?? ""}
            required
            className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none transition focus:border-accent-400"
          />
          <p className="mt-1 text-xs text-neutral-500">
            Mostrato sulla pagina pubblica così i clienti possono chiamarti o
            scriverti su WhatsApp.
          </p>
        </div>

        <div>
          <label className="block text-sm text-neutral-300">
            Durata slot (minuti)
          </label>
          <input
            name="slotMinutes"
            type="number"
            min={5}
            step={5}
            defaultValue={business.slot_minutes}
            required
            className="mt-1 w-full max-w-[10rem] rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none transition focus:border-accent-400"
          />
        </div>

        <div>
          <p className="text-sm text-neutral-300">Orari di apertura</p>
          <div className="mt-2">
            <HoursEditor initialHours={hours ?? []} />
          </div>
        </div>

        <button
          type="submit"
          className="btn-primary flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"
        >
          <Save className="h-4 w-4" />
          Salva
        </button>

        <p className="border-t border-white/10 pt-4 text-xs text-neutral-500">
          Pagina pubblica:{" "}
          <span className="text-neutral-300">/b/{business.slug}</span>
        </p>
      </form>
    </div>
  );
}
