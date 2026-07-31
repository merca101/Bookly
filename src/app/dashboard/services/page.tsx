import { redirect } from "next/navigation";
import { Plus, Tag } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { createService, deleteService, updateService } from "./actions";
import { ServiceRow } from "./service-row";

export default async function ServicesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: services } = await supabase
    .from("services")
    .select("*")
    .eq("business_id", user.id)
    .order("created_at", { ascending: true });

  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-semibold">Servizi</h1>
      <p className="mt-1 text-sm text-neutral-400">
        Definisci i servizi che i clienti possono prenotare.
      </p>

      <form
        action={createService}
        className="card mt-6 grid grid-cols-1 gap-3 rounded-2xl p-5 sm:grid-cols-[2fr_1fr_1fr_auto]"
      >
        <input
          name="name"
          placeholder="Nome servizio"
          required
          className="min-w-0 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none transition focus:border-accent-400"
        />
        <input
          name="durationMinutes"
          type="number"
          min={5}
          step={5}
          placeholder="Durata (min)"
          required
          className="min-w-0 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none transition focus:border-accent-400"
        />
        <input
          name="price"
          type="number"
          min={0}
          step={0.5}
          placeholder="Prezzo (€)"
          required
          className="min-w-0 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none transition focus:border-accent-400"
        />
        <button
          type="submit"
          className="btn-primary flex shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white"
        >
          <Plus className="h-4 w-4" />
          Aggiungi
        </button>
      </form>

      <div className="mt-6 space-y-3">
        {(services ?? []).length === 0 && (
          <div className="card flex flex-col items-center gap-3 rounded-2xl p-10 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-500/10">
              <Tag className="h-5 w-5 text-accent-300" />
            </div>
            <p className="text-sm text-neutral-500">
              Nessun servizio ancora. Aggiungine uno sopra.
            </p>
          </div>
        )}
        {(services ?? []).map((service) => (
          <ServiceRow
            key={service.id}
            service={service}
            updateAction={updateService}
            deleteAction={deleteService}
          />
        ))}
      </div>
    </div>
  );
}
